/**
 * The shell's polite live region (ARC-28): short announcements outside exercises (content loaded, saved again,
 * storage full). Exercise feedback has its own `role="status"` panel next to the exercise (FeedbackPanel).
 */
import { signal } from '@preact/signals';

export const announcement = signal('');

export function announce(text: string): void {
  // Clear first so the same text is announced again.
  announcement.value = '';
  queueMicrotask(() => {
    announcement.value = text;
  });
}

export function StatusRegion() {
  return (
    <div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {announcement.value}
    </div>
  );
}
