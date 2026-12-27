import { test } from 'node:test';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateBrain, buildPrompt } from '../cli/ollie.mjs';

const brain = JSON.parse(readFileSync(new URL('../fixtures/dummy/brain.json', import.meta.url)));
test('dummy brain valid', () => assert.deepEqual(validateBrain(brain), []));
test('prompt labels estimates, no inventing', () => {
  const p = buildPrompt('keywords', brain);
  assert.match(p, /estimates/); assert.match(p, /do not invent/);
});
test('dry-run writes brief, no live', () => {
  const out = mkdtempSync(join(tmpdir(), 'ollie-'));
  const r = execFileSync('node', ['cli/ollie.mjs', 'brief', '--client', 'dummy', '--dry-run', '--out', out], { encoding: 'utf8' });
  assert.match(r, /DRY RUN: no API call/); assert.match(r, /Brief written/);
});
test('live refused without approval', () => {
  assert.throws(() => execFileSync('node', ['cli/ollie.mjs', 'keywords', '--client', 'dummy', '--live'], { encoding: 'utf8' }), /Live mode refused/);
});
test('no key leak in vite config', () => {
  assert.doesNotMatch(readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8'), /GEMINI_API_KEY|API_KEY/);
});
