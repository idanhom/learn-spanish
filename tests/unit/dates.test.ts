import { describe, expect, test } from 'vitest';
import { dateText, whenText } from '../../src/ui/dates';

describe('dates in plain words', () => {
  test('near days by name, the coming week by weekday, the rest by date', () => {
    expect(whenText('2026-12-14', '2026-12-14')).toBe('today');
    expect(whenText('2026-12-15', '2026-12-14')).toBe('tomorrow');
    expect(whenText('2026-12-13', '2026-12-14')).toBe('yesterday');
    expect(whenText('2026-12-17', '2026-12-14')).toBe('on Thursday');
    expect(whenText('2026-12-28', '2026-12-14')).toBe('on 28 December');
    expect(whenText('2026-12-01', '2026-12-14')).toBe('on 1 December');
    expect(dateText('2027-01-05')).toBe('5 January');
  });
});
