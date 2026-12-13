import { describe, expect, test } from 'vitest';
import { lookup } from '../../src/copy';
import { nativeNoticeKey } from '../../src/content/native';
import type { Unit } from '../../src/content/types';

const unit = (native: Unit['review']['native']) => ({ review: { native } }) as Pick<Unit, 'review'>;
const signed = { reviewer: 'A. Reviewer', date: '2027-01-01' };

describe('S6 native-review notice', () => {
  test('pending wins, waived shows the AI-review text, all signed shows nothing', () => {
    expect(nativeNoticeKey([unit('waived'), unit('pending')])).toBe('about.native_pending');
    expect(nativeNoticeKey([unit('waived'), unit(signed)])).toBe('about.native_ai');
    expect(nativeNoticeKey([unit(signed), unit(signed)])).toBeNull();
  });

  test('while units load, the AI-review text shows', () => {
    expect(nativeNoticeKey(null)).toBe('about.native_ai');
  });

  test('the AI-review text says who wrote and checked the Spanish, word for word', () => {
    expect(lookup('about.native_ai')).toBe('The Spanish in this app was written and reviewed with AI: separate checks for grammar, vocabulary, Latin American usage, teaching and tone. No native speaker has checked it.');
  });
});
