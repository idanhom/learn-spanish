/**
 * Licence names and links for the Credits screen (CON-04; per-item Source details were retired by decision S28),
 * keyed by SPDX id as in `content/credits.json` and provenance records. The links live in `credits/static.json`
 * (beside `content/`, not in src), because the only links to other sites the app shows are these plain anchors,
 * opened on tap (S12, CON-07).
 */
import data from '../../credits/static.json';

export const LICENSES: Readonly<Record<string, { name: string; url: string }>> = data.licenses;

export function licenseOf(id: string): { name: string; url?: string } {
  return LICENSES[id] ?? { name: id };
}
