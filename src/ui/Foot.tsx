/**
 * The place of the one main button (S53): full width, at the bottom of the screen inside a session. While an answer
 * is being typed it sits right under the field instead, or the phone's keyboard would cover it (styles.css `.foot`).
 */
import type { ComponentChildren } from 'preact';

export function Foot({ children }: { children: ComponentChildren }) {
  return <div class="foot">{children}</div>;
}
