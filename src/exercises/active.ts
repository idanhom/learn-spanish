/** The trial on screen, for the debug hook (verify-browser drives the app through the UI with its help). */
import { signal } from '@preact/signals';
import type { Trial } from '../planner/types';

export const activeTrial = signal<Trial | null>(null);
