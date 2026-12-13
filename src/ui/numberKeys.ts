/** Keys 1 to 4 pick an option (ARC-28), as in the exercises' OptionList; ignored while typing in a field. */
import { useEffect, useRef } from 'preact/hooks';

export function useNumberKeys(count: number, onPick: (index: number) => void, enabled = true): void {
  const pick = useRef(onPick);
  pick.current = onPick;
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
      if (Number.isInteger(n) && n >= 1 && n <= Math.min(4, count)) {
        e.preventDefault();
        pick.current(n - 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [count, enabled]);
}
