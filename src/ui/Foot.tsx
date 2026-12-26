/**
 * The place of the one main button (S53): full width, at the bottom of the screen inside a session. While an answer
 * is being typed it sits right under the field instead, or the phone's keyboard would cover it (styles.css `.foot`).
 * Enter presses it from anywhere on the screen that is not itself a control, so a scene or a lesson moves on from the
 * keyboard without a walk through the tab order.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

const CONTROL = 'a, button, input, select, textarea, summary, [contenteditable]';

export function Foot({ children }: { children: ComponentChildren }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      if (e.target instanceof Element && e.target.closest(CONTROL)) return;
      const main = box.current?.querySelector<HTMLButtonElement>('.btn-primary:not(:disabled)');
      if (!main) return;
      e.preventDefault();
      main.click();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return <div class="foot" ref={box}>{children}</div>;
}
