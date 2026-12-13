/**
 * On-screen accent keys under every Spanish field (ARC-27): á é í ó ú ü ñ ¿ ¡ with a capitals toggle, each at
 * least 44 by 44 px, inserting at the caret on `pointerdown` without moving focus or hiding the field. Keyboard
 * activation (a click with no pointer) inserts and returns focus to the field.
 */
import type { RefObject } from 'preact';
import { useState } from 'preact/hooks';
import { t } from '../copy';

const KEYS = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];

export function insertAtCaret(el: HTMLInputElement, text: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  el.setRangeText(text, start, end, 'end');
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export function AccentKeys({ target }: { target: RefObject<HTMLInputElement> }) {
  const [caps, setCaps] = useState(false);
  const insert = (ch: string) => {
    const el = target.current;
    if (el && !el.disabled) insertAtCaret(el, ch);
  };
  return (
    <div class="keys" role="group" aria-label={t('keys.label')}>
      {KEYS.map((k) => {
        const ch = caps ? k.toUpperCase() : k;
        return (
          <button
            key={k}
            type="button"
            class="key"
            lang="es-MX"
            aria-label={t('keys.insert', { char: ch })}
            onPointerDown={(e) => {
              e.preventDefault();
              insert(ch);
            }}
            onClick={(e) => {
              if (e.detail !== 0) return;
              insert(ch);
              target.current?.focus();
            }}
          >
            {ch}
          </button>
        );
      })}
      <button
        type="button"
        class="key key-caps"
        aria-pressed={caps}
        onPointerDown={(e) => e.preventDefault()}
        onClick={() => setCaps(!caps)}
      >
        {t('keys.caps')}
      </button>
    </div>
  );
}
