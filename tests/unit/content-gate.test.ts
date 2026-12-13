/**
 * Content-hash gate (app-architecture "Build, test and deploy", ARC-30): the content on disk must be exactly what
 * the skill's validator last checked, and that check must not have failed. Edit content, run
 * `python3 -I <skill>/scripts/validate_course.py --app .`, then commit both. CI runs this through `npm test`.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

const sha = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');
test('content matches its last validation', () => {
  const v = JSON.parse(readFileSync('content/.validation.json', 'utf8')) as { verdict: string; inputs: Record<string, string> };
  expect(v.verdict).not.toBe('fail');
  expect(v.inputs['content/course.json']).toBeDefined();
  for (const f of readdirSync('content/units')) expect(v.inputs).toHaveProperty([`content/units/${f}`]);
  for (const [path, hash] of Object.entries(v.inputs)) expect(sha(path), path).toBe(hash);
});
