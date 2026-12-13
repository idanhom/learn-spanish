/**
 * Licence names and links for the Credits screen and Source details (CON-04, CON-05), keyed by SPDX id as in
 * `content/credits.json` and provenance records. The links live in `credits/static.json` (beside `content/`, not in
 * src), because the only links to other sites the app shows are these plain anchors, opened on tap (S12, CON-07).
 * The OpenMoji credit for every image's Source detail comes from `content/credits.json` (S21).
 */
import data from '../../credits/static.json';

export const LICENSES: Readonly<Record<string, { name: string; url: string }>> = data.licenses;

export function licenseOf(id: string): { name: string; url?: string } {
  return LICENSES[id] ?? { name: id };
}

interface CreditSource {
  title: string;
  creator: string;
  url: string;
  license: string;
}

const generated = import.meta.glob<{ sources: CreditSource[] }>('/content/credits.json', { import: 'default', eager: true });
const openmoji = Object.values(generated)[0]?.sources.find((s) => s.title === 'OpenMoji');

/** OpenMoji images (S21): every image's Source detail (CON-05). */
export const OPENMOJI: { title: string; creator: string; url?: string; license: string } = openmoji ?? {
  title: 'OpenMoji', creator: 'OpenMoji', license: 'CC-BY-SA-4.0',
};
