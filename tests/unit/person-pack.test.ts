import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { conversationEvent, INTRO_TARGETS_S, lengthParts, openPack, packCandos, packOpen, packsLogged } from '../../src/person/pack';
import type { UnitProgress } from '../../src/planner/progress';
import type { AppEvent } from '../../src/store/events';

const load = (id: string): Unit => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit;
const u04 = load('L1-U04');
const u05 = load('L1-U05');

const progress = (unit: Unit, over: Partial<UnitProgress> = {}): UnitProgress => ({ unit, completed: new Map(), placedOut: false, ...over });

describe('the pack for a conversation with a person (SPK-22, SPK-27)', () => {
  test('the unit that ends a block of five carries a pack, the one before it does not', () => {
    expect(u05.prep_pack).toBeDefined();
    expect(u04.prep_pack).toBeUndefined();
  });

  test('it opens once every lesson of its unit is done, and in a preview', () => {
    expect(packOpen(u05, undefined)).toBe(false);
    expect(packOpen(u05, progress(u05, { completed: new Map([[1, '2026-01-01']]) }))).toBe(false);
    expect(packOpen(u05, progress(u05, { lastSessionDay: '2026-01-09' }))).toBe(true);
    expect(packOpen(u05, progress(u05, { placedOut: true }))).toBe(true);
    expect(packOpen(u05, undefined, true)).toBe(true);
    expect(packOpen(u04, progress(u04, { lastSessionDay: '2026-01-09' }))).toBe(false);
  });

  test('Today is offered the newest pack that is open', () => {
    const none = new Map<string, UnitProgress>();
    expect(openPack([u04, u05], none)).toBeUndefined();
    const done = new Map<string, UnitProgress>([[u05.id, progress(u05, { lastSessionDay: '2026-01-09' })]]);
    expect(openPack([u04, u05], done)?.id).toBe('L1-U05');
  });

  test('the goals of a pack are told in its order, those of an earlier unit too', () => {
    const units = ['L1-U05', 'L1-U08', 'L1-U09', 'L1-U10'].map(load);
    for (const unit of units.filter((u) => u.prep_pack)) {
      expect(packCandos(units, unit).map((c) => c.id)).toEqual(unit.prep_pack?.cando);
    }
    expect(packCandos([u04], u04)).toEqual([]);
  });

  test('the introduction is said three times, shorter each time', () => {
    expect([...INTRO_TARGETS_S]).toEqual([60, 45, 30]);
  });

  test('the length of a take is told in minutes and seconds', () => {
    expect(lengthParts(42_400)).toEqual({ minutes: 0, seconds: 42 });
    expect(lengthParts(65_000)).toEqual({ minutes: 1, seconds: 5 });
    expect(lengthParts(400)).toEqual({ minutes: 0, seconds: 1 });
  });
});

describe("the partner's ratings become one conversation event (ASM-24)", () => {
  test('a full form', () => {
    expect(conversationEvent('L1-U05', { minutes: '12', partner: 'in_person', taskDone: true, comprehensibility: 6, switches: 3 })).toEqual({
      type: 'conversation', unit: 'L1-U05', minutes: 12, partner: 'in_person', taskDone: true, comprehensibility: 6, switches: 3,
    });
  });

  test('what the partner left open is left out, never guessed', () => {
    expect(conversationEvent('L1-U05', { minutes: '5', partner: 'remote', taskDone: null, comprehensibility: null, switches: null })).toEqual({
      type: 'conversation', unit: 'L1-U05', minutes: 5, partner: 'remote',
    });
  });

  test('minutes are needed, whole and within a day; a rating stays inside its scale', () => {
    const base = { partner: 'in_person' as const, taskDone: null, comprehensibility: null, switches: null };
    expect(conversationEvent('L1-U05', { ...base, minutes: '' })).toBeNull();
    expect(conversationEvent('L1-U05', { ...base, minutes: '0' })).toBeNull();
    expect(conversationEvent('L1-U05', { ...base, minutes: 'ten' })).toBeNull();
    expect(conversationEvent('L1-U05', { ...base, minutes: '2000' })).toBeNull();
    expect(conversationEvent('L1-U05', { ...base, minutes: '7.6' })?.minutes).toBe(8);
    expect(conversationEvent('L1-U05', { ...base, minutes: '10', comprehensibility: 12 })).toBeNull();
    expect(conversationEvent('L1-U05', { ...base, minutes: '10', comprehensibility: 0 })).toBeNull();
    expect(conversationEvent('L1-U05', { ...base, minutes: '10', switches: -1 })).toBeNull();
  });

  test('the conversations logged for a unit are counted', () => {
    const ev = (over: object): AppEvent => ({ id: 'x', ts: 0, day: '2026-01-10', schema: 1, type: 'conversation', minutes: 10, partner: 'remote', ...over }) as unknown as AppEvent;
    expect(packsLogged([ev({ unit: 'L1-U05' }), ev({ unit: 'L1-U10' }), ev({})], 'L1-U05')).toBe(1);
  });
});
