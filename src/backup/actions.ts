/**
 * Backup actions behind the learner's taps (ARC-08 to ARC-11): build the payload from the log and, when ticked,
 * recordings and personal entries; record a `backup` event before encoding, so the file holds its own entry and an
 * export followed by delete and import gives back the same log; then save the file, open the share sheet, or copy
 * the restore link. The link is offered only while the payload fits in 32,768 characters.
 */
import { append, clock, events, store } from '../app/state';
import { listRecordings, toBackupRecordings } from '../recorder/storage';
import { copyText, downloadText, shareText } from '../ui/save';
import { backupPayload } from './apply';
import { backupFileName, linkFits, restoreLink } from './link';

export type Method = 'file' | 'share' | 'link';

export async function buildPayload(includePersonal: boolean): Promise<string> {
  const s = store.value;
  const recs = includePersonal && s ? await toBackupRecordings(await listRecordings(s)) : [];
  return backupPayload(events.value, recs, includePersonal);
}

export const appBase = (): string => `${location.origin}${import.meta.env.BASE_URL}`;

/** Record the backup, then encode the log that now holds it. */
export async function recordAndBuild(method: Method, includePersonal: boolean): Promise<string> {
  const count = events.value.length + 1;
  await append({ type: 'backup', method, events: count });
  return buildPayload(includePersonal);
}

export async function saveFile(includePersonal: boolean): Promise<void> {
  const payload = await recordAndBuild('file', includePersonal);
  downloadText(backupFileName(clock.now()), payload);
}

export async function shareFile(includePersonal: boolean): Promise<boolean> {
  const payload = await recordAndBuild('share', includePersonal);
  return shareText(backupFileName(clock.now()), payload);
}

/**
 * Copy the restore link. The clipboard write starts inside the tap: with ClipboardItem the text is a promise, so
 * browsers that need the gesture still accept it. Returns the link (null when the payload grew past the limit).
 */
export async function copyLink(includePersonal: boolean): Promise<{ link: string | null; copied: boolean }> {
  const linkPromise = recordAndBuild('link', includePersonal).then((p) => (linkFits(p) ? restoreLink(p, appBase()) : null));
  const Item = (globalThis as { ClipboardItem?: typeof ClipboardItem }).ClipboardItem;
  if (Item && navigator.clipboard?.write) {
    try {
      const blob = linkPromise.then((l) => new Blob([l ?? ''], { type: 'text/plain' }));
      await navigator.clipboard.write([new Item({ 'text/plain': blob })]);
      const link = await linkPromise;
      return { link, copied: link !== null };
    } catch {
      // fall through to writeText
    }
  }
  const link = await linkPromise;
  return { link, copied: link !== null && (await copyText(link)) };
}
