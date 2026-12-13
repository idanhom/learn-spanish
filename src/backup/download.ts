/**
 * Save a backup file (ARC-10), the minimal path the storage-full message needs (ARC-05): the log without
 * personal entries, as `learn-spanish-backup-<date>.txt`, downloaded from a blob URL. The share sheet, the
 * "Include recordings and personal notes" choice and the `backup` event come with the backup screen (part 4).
 */
import type { AppEvent } from '../store/events';
import { backupFileName } from './link';
import { encodeBackup, selectForBackup } from './payload';

export async function downloadBackup(events: readonly AppEvent[], now: number): Promise<void> {
  const payload = await encodeBackup(selectForBackup(events, [], false));
  const url = URL.createObjectURL(new Blob([payload], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = backupFileName(now);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
