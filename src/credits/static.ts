/**
 * Code licences shown on the Credits screen beside `content/credits.json` (app-architecture "Credits and about"):
 * the runtime libraries shipped in the app, and the Readium Speech voice filter lists copied into
 * src/voices/blocklist.ts. The data, with its links, is in `credits/static.json`.
 */
import data from '../../credits/static.json';

export interface CodeCredit {
  title: string;
  creator: string;
  url: string;
  license: string;
  /** Key under `credits.notes` in en.json */
  noteKey: string;
}

export const CODE_CREDITS: readonly CodeCredit[] = data.code;
