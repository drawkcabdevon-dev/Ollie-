import { test } from 'node:test';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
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
test('live/API mode removed, agent mode primary', () => {
  assert.throws(() => execFileSync('node', ['cli/ollie.mjs', 'keywords', '--client', 'dummy', '--live'], { encoding: 'utf8' }), /agent-invoked/);
});
test('no key leak in vite config', () => {
  assert.doesNotMatch(readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8'), /GEMINI_API_KEY|API_KEY/);
});
test('agent mode: request then complete, no API', () => {
  const home = mkdtempSync(join(tmpdir(), 'ollie-home-'));
  const env = { ...process.env, OLLIE_HOME: home };
  const r1 = execFileSync('node', ['cli/ollie.mjs', 'keywords', '--client', 'dummy'], { encoding: 'utf8', env });
  assert.match(r1, /Request written/);
  const analysis = join(home, 'analysis.md');
  writeFileSync(analysis, '## Clusters\nReal agent analysis long enough to pass the minimum length check for a brief.');
  const r2 = execFileSync('node', ['cli/ollie.mjs', 'keywords', '--client', 'dummy', '--complete', analysis, '--agent', 'Ollie'], { encoding: 'utf8', env });
  assert.match(r2, /Brief written/);
});
