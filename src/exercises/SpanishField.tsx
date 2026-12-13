/**
 * A typed-answer field (ARC-27): no autocomplete, autocorrect, autocapitalize or spellcheck; `lang="es-MX"` for
 * Spanish with the accent keys under it; Enter submits except while an input method is composing. Focus moves to
 * the field when the trial renders (ARC-28). With `before` or `after` the field sits inline in its sentence (cloze,
 * spot the word).
 */
import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { AccentKeys } from './AccentKeys';

export interface SpanishFieldProps {
  value: string;
  onInput: (v: string) => void;
  onSubmit: () => void;
  label: string;
  /** English answers (meaning recall) take no accent keys */
  english?: boolean | undefined;
  disabled?: boolean | undefined;
  before?: ComponentChildren;
  after?: ComponentChildren;
  /** The input element, for callers that insert at the caret (dialogue keyword chips) */
  inputRef?: RefObject<HTMLInputElement> | undefined;
}

export function SpanishField(p: SpanishFieldProps) {
  const own = useRef<HTMLInputElement>(null);
  const ref = p.inputRef ?? own;
  useEffect(() => {
    if (!p.disabled) ref.current?.focus();
  }, [p.disabled]);
  const inline = p.before !== undefined || p.after !== undefined;
  const input = (
    <input
      ref={ref}
      type="text"
      class={inline ? 'field-input field-inline' : 'field-input'}
      lang={p.english ? 'en' : 'es-MX'}
      aria-label={p.label}
      value={p.value}
      disabled={p.disabled}
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck={false}
      enterkeyhint="done"
      onInput={(e) => p.onInput(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          p.onSubmit();
        }
      }}
    />
  );
  return (
    <div class="field">
      {inline ? (
        <p class="es sentence" lang="es-MX">
          {p.before}
          {input}
          {p.after}
        </p>
      ) : (
        input
      )}
      {!p.english && !p.disabled && <AccentKeys target={ref} />}
    </div>
  );
}
