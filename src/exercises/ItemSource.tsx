/**
 * The Source detail of content with its own provenance (CON-05, CON-01): a word or unit taken from a CC BY or CC BY-SA
 * source shows creator, licence and link one tap away, under the trial. Content under the course's default
 * provenance (the project's own CC BY-SA text and audio) has no record of its own and is credited once on the
 * Credits screen.
 */
import type { Provenance } from '../content/course-types';
import { SourceInfo } from '../ui/SourceInfo';

export function ItemSource({ p }: { p: Provenance | undefined }) {
  if (!p) return null;
  return <SourceInfo source={{ title: p.source_id, creator: p.creator, url: p.source_url, license: p.license, modified: p.modified === 'yes' }} />;
}
