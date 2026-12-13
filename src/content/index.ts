/**
 * The app's content: course.json imported eagerly into the shell, units lazily, one chunk each (ARC-04).
 * Tests build their own ContentLoader over the fixture with the same classes.
 */
import rawCourse from '../../content/course.json';
import { checkCourse, ContentLoader } from './loader';

export const course = checkCourse(rawCourse);
export const content = new ContentLoader(course, import.meta.glob('/content/units/*.json', { import: 'default' }));

export * from './loader';
export * from './lexicon';
export * from './resolve';
export * from './text';
export type * from './types';
