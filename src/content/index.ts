/**
 * The app's content: course.json imported eagerly into the shell, units lazily, one chunk each (ARC-04).
 * Tests build their own ContentLoader over the fixture with the same classes.
 */
import rawCourse from '../../content/course.json';
import rawPatterns from '../../content/patterns.json';
import { checkCourse, ContentLoader } from './loader';
import type { Pattern } from './types';

export const course = checkCourse(rawCourse);
/** The grammar patterns of the scenes (S62). */
export const patterns: readonly Pattern[] = rawPatterns.patterns;
export const content = new ContentLoader(course, import.meta.glob('/content/units/*.json', { import: 'default' }));

export * from './loader';
export * from './lexicon';
export * from './resolve';
export * from './text';
export type * from './types';
