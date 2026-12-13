/**
 * Lexicon index: mirrors `Known` and `Names` in the skill's scripts/validate_course.py. Units are added in course
 * order and the first unit to teach a form owns it, so "taught up to unit U" is "owner order <= order of U".
 * Also answers the checker's "is another word" questions over every unit (ARC-25, ARC-26, VOC-13).
 */
import type { Course, Form, FormTag, Lexeme, Unit, UnitId } from './types';
import { chunkSegments, fold, nfc, tokens } from './text';

interface Owner {
  id: string;
  order: number;
}

export interface ChunkSeq {
  id: string;
  order: number;
  seq: string[];
  /**
   * Course order from which a chunk starting with ¿ shares this sequence: from then on a multi-token run
   * matches only inside a question (the validator's `qchunks`). Infinity when no such chunk exists.
   */
  questionFrom: number;
}

export interface FormTags {
  t?: FormTag;
  p?: string;
}

const isCapitalised = (w: string): boolean => w[0] !== undefined && w[0] !== w[0].toLowerCase();

/**
 * Proper names: single tokens anywhere, multiword names only as the whole sequence. A label with no capitalised
 * word ("el señor", "la señora": walk-on extras) is not a proper name (skill feedback 106, as the validator).
 */
export class Names {
  readonly singles = new Set<string>();
  readonly seqs: string[][] = [];

  add(name: string, firstNameToo = false): void {
    const words = nfc(name).match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) ?? [];
    const toks = words.map((w) => w.toLowerCase());
    if (!words.some(isCapitalised)) return;
    if (toks.length === 1) {
      this.singles.add(toks[0] as string);
      return;
    }
    this.addSeq(toks);
    const capped = words.filter(isCapitalised).map((w) => w.toLowerCase());
    if (capped.length > 1) this.addSeq(capped);
    else if (capped.length === 1) this.singles.add(capped[0] as string);
    if (firstNameToo && capped.length) this.singles.add(capped[capped.length - 1] as string);
  }

  private addSeq(seq: string[]): void {
    const key = seq.join(' ');
    if (!this.seqs.some((s) => s.join(' ') === key)) this.seqs.push(seq);
  }

  has(token: string): boolean {
    return this.singles.has(token);
  }

  static fromCourse(course: Course): Names {
    const n = new Names();
    for (const c of course.cast) n.add(c.name, true);
    for (const p of course.proper_nouns) n.add(p);
    for (const s of course.settings) n.add(s.name_es);
    return n;
  }
}

const formText = (f: Form): string => (typeof f === 'string' ? f : f.f);

export class LexiconIndex {
  private readonly forms = new Map<string, Owner>();
  private readonly listedBy = new Map<string, Set<string>>();
  private readonly tags = new Map<string, FormTags>();
  private readonly byFold = new Map<string, Set<string>>();
  private readonly chunkKeys = new Map<string, ChunkSeq>();
  /** Chunk sequences by first token, longest first, then in insertion order (the validator's sort). */
  private readonly chunksByFirst = new Map<string, ChunkSeq[]>();
  private readonly lexemes = new Map<string, { lexeme: Lexeme; unit: UnitId; order: number }>();
  private readonly orderOf = new Map<UnitId, number>();
  readonly names: Names;

  constructor(course: Course) {
    course.stages.flatMap((s) => s.units).forEach((u, i) => this.orderOf.set(u, i));
    this.names = Names.fromCourse(course);
  }

  /** Course position of a unit; Infinity for an id not in the course. */
  order(unit: UnitId): number {
    return this.orderOf.get(unit) ?? Number.POSITIVE_INFINITY;
  }

  /** Add one unit's lexicon and form updates. Call in course order. */
  addUnit(unit: Unit): void {
    const order = this.order(unit.id);
    const before = new Set(this.lexemes.keys());
    for (const lx of unit.lexicon) this.addLexeme(lx, unit.id, order);
    const own = new Set(unit.lexicon.map((l) => l.id));
    for (const fu of unit.form_updates ?? []) {
      if (!before.has(fu.id) || own.has(fu.id)) continue; // the validator reports these (VOC-03)
      this.addForms(fu.id, fu.forms, order);
    }
  }

  private addLexeme(lx: Lexeme, unit: UnitId, order: number): void {
    this.lexemes.set(lx.id, { lexeme: lx, unit, order });
    if (lx.kind === 'chunk') {
      const question = lx.es.trim().startsWith('¿');
      for (const seq of chunkSegments(lx.es)) {
        const key = seq.join(' ');
        const known = this.chunkKeys.get(key);
        if (known) {
          if (question) known.questionFrom = Math.min(known.questionFrom, order);
          continue;
        }
        const entry: ChunkSeq = { id: lx.id, order, seq, questionFrom: question ? order : Number.POSITIVE_INFINITY };
        this.chunkKeys.set(key, entry);
        const list = this.chunksByFirst.get(seq[0] as string) ?? [];
        list.push(entry);
        list.sort((a, b) => b.seq.length - a.seq.length);
        this.chunksByFirst.set(seq[0] as string, list);
      }
      return;
    }
    if (lx.article) this.addToken(lx.article, lx.id, order);
    if (lx.feminine) {
      this.addToken('la', lx.id, order);
      for (const t of tokens(lx.feminine)) this.addToken(t, lx.id, order);
    }
    this.addForms(lx.id, [...(lx.forms?.length ? lx.forms : [lx.es]), lx.es], order);
  }

  private addForms(id: string, forms: Form[], order: number): void {
    for (const f of forms) {
      for (const t of tokens(formText(f))) this.addToken(t, id, order);
      if (typeof f !== 'string' && (f.t || f.p)) {
        const tags: FormTags = {};
        if (f.t) tags.t = f.t;
        if (f.p) tags.p = f.p;
        this.tags.set(nfc(f.f).toLowerCase(), tags);
      }
    }
  }

  private addToken(t: string, id: string, order: number): void {
    if (!this.forms.has(t)) this.forms.set(t, { id, order });
    const by = this.listedBy.get(t) ?? new Set<string>();
    by.add(id);
    this.listedBy.set(t, by);
    const f = fold(t);
    const set = this.byFold.get(f) ?? new Set<string>();
    set.add(t);
    this.byFold.set(f, set);
  }

  /** The lexeme that owns `token` when taught up to `unit` (inclusive); undefined otherwise. */
  ownerUpTo(token: string, unit: UnitId): string | undefined {
    const o = this.forms.get(token);
    return o && o.order <= this.order(unit) ? o.id : undefined;
  }

  /** The first lexeme that teaches `token`, in any unit. */
  owner(token: string): string | undefined {
    return this.forms.get(token)?.id;
  }

  /** True when `token` is a form of any lexeme in the course (checker "is another word" tests). */
  isForm(token: string): boolean {
    return this.forms.has(token);
  }

  /** Every lexeme id that lists `token` as a form. */
  lexemesOf(token: string): string[] {
    return [...(this.listedBy.get(token) ?? [])];
  }

  /** Distinct forms whose accent fold is `folded` (accent-critical collisions, ARC-25). */
  foldedForms(folded: string): string[] {
    return [...(this.byFold.get(folded) ?? [])];
  }

  /** Tense and person tags of a listed form, keyed by its full text. */
  formTags(text: string): FormTags | undefined {
    return this.tags.get(nfc(text).toLowerCase());
  }

  lexeme(id: string): Lexeme | undefined {
    return this.lexemes.get(id)?.lexeme;
  }

  unitOf(id: string): UnitId | undefined {
    return this.lexemes.get(id)?.unit;
  }

  isAccentCritical(token: string): boolean {
    return this.lexemesOf(token).some((id) => this.lexeme(id)?.accent_critical === true);
  }

  /** Chunk sequences starting with `token` taught up to `unit`, longest first. */
  chunksAt(token: string, unit: UnitId): ChunkSeq[] {
    const limit = this.order(unit);
    return (this.chunksByFirst.get(token) ?? []).filter((c) => c.order <= limit);
  }

  get size(): number {
    return this.lexemes.size;
  }
}

/** Build the index from loaded units, adding them in course order. */
export function buildLexiconIndex(course: Course, units: ReadonlyMap<UnitId, Unit>): LexiconIndex {
  const index = new LexiconIndex(course);
  for (const id of course.stages.flatMap((s) => s.units)) {
    const u = units.get(id);
    if (u) index.addUnit(u);
  }
  return index;
}
