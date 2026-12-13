/**
 * What the checker asks of the lexicon: "is another word" tests over every unit of the course (ARC-25, ARC-26,
 * VOC-13). `LexiconIndex` in src/content implements it; `SimpleLexicon` serves tests and small fixtures.
 */
import { fold } from './normalize';

export interface FormTagsLike {
  t?: string;
  p?: string;
}

export interface CheckerLexicon {
  /** True when the token is a form of any lexeme in the course */
  isForm(token: string): boolean;
  /** Every lexeme id that lists the token */
  lexemesOf(token: string): string[];
  /** Distinct forms whose accent fold is `folded` */
  foldedForms(folded: string): string[];
  /** The token's lexeme has `accent_critical: true` */
  isAccentCritical(token: string): boolean;
  /** Tense and person tags of a form */
  formTags(text: string): FormTagsLike | undefined;
}

export interface SimpleEntry {
  id: string;
  forms: (string | { f: string; t?: string; p?: string })[];
  accent_critical?: boolean;
}

export class SimpleLexicon implements CheckerLexicon {
  private readonly owners = new Map<string, string[]>();
  private readonly byFold = new Map<string, Set<string>>();
  private readonly tags = new Map<string, FormTagsLike>();
  private readonly critical = new Set<string>();

  constructor(entries: readonly SimpleEntry[]) {
    for (const e of entries) {
      if (e.accent_critical) this.critical.add(e.id);
      for (const f of e.forms) {
        const text = (typeof f === 'string' ? f : f.f).toLowerCase();
        for (const t of text.split(/\s+/).filter(Boolean)) {
          this.owners.set(t, [...(this.owners.get(t) ?? []), e.id]);
          const set = this.byFold.get(fold(t)) ?? new Set<string>();
          set.add(t);
          this.byFold.set(fold(t), set);
        }
        if (typeof f !== 'string') {
          const tags: FormTagsLike = {};
          if (f.t) tags.t = f.t;
          if (f.p) tags.p = f.p;
          this.tags.set(text, tags);
        }
      }
    }
  }

  isForm(token: string): boolean {
    return this.owners.has(token);
  }
  lexemesOf(token: string): string[] {
    return [...(this.owners.get(token) ?? [])];
  }
  foldedForms(folded: string): string[] {
    return [...(this.byFold.get(folded) ?? [])];
  }
  isAccentCritical(token: string): boolean {
    return this.lexemesOf(token).some((id) => this.critical.has(id));
  }
  formTags(text: string): FormTagsLike | undefined {
    return this.tags.get(text.toLowerCase());
  }
}
