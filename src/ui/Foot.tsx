/**
 * The place of the one main button (S53): full width, at the bottom of the screen inside a session. While an answer
 * is being typed it sits right under the field instead, or the phone's keyboard would cover it (styles.css `.foot`).
 * Enter presses it from anywhere on the screen that is not itself a control, so a scene or a lesson moves on from the
 * keyboard without a walk through the tab order.
 *
 * The bar lies over the page, so what is under it gives no sign of itself. While some of the page is still below the
 * bar's top edge the bar carries `has-more`, and the styles draw a fade and a down arrow on that edge.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

const CONTROL = 'a, button, input, select, textarea, summary, [contenteditable]';

/** True while the bar is fixed and the last thing on the page is not yet clear of it. */
export function hiddenUnder(bar: HTMLElement): boolean {
  const main = bar.closest('main');
  if (!main || getComputedStyle(bar).position !== 'fixed') return false;
  const end = main.getBoundingClientRect().bottom - parseFloat(getComputedStyle(main).paddingBottom || '0');
  return end > bar.getBoundingClientRect().top + 4;
}

export function Foot({ children }: { children: ComponentChildren }) {
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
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
  useEffect(() => {
    const bar = box.current;
    const main = bar?.closest('main');
    if (!bar || !main) return;
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setMore(hiddenUnder(bar)));
    };
    check();
    // The page grows when an answer is given and when a note opens.
    const grown = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    grown?.observe(main);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      cancelAnimationFrame(frame);
      grown?.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
  return <div class={more ? 'foot has-more' : 'foot'} ref={box}>{children}</div>;
}
