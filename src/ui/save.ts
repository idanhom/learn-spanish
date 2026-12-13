/**
 * Saving a file the app made (a backup, a calendar reminder): a download from a blob URL, or the share sheet when
 * `navigator.canShare({ files })` says yes (ARC-10). Both run inside the learner's tap.
 */
export function downloadText(name: string, text: string, type = 'text/plain'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function canShareFile(name: string, text: string, type = 'text/plain'): boolean {
  try {
    const file = new File([text], name, { type });
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** The share sheet; false when the learner closed it or sharing failed. */
export async function shareText(name: string, text: string, type = 'text/plain'): Promise<boolean> {
  try {
    await navigator.share({ files: [new File([text], name, { type })] });
    return true;
  } catch {
    return false;
  }
}

/** Copy to the clipboard inside a tap; false when the browser refuses. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
