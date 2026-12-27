#!/usr/bin/env node
// Ollie marketing research agent — VM CLI, mock/dry-run MVP (SPEC.md T1).
// No network, no API key, no publish path. Live mode refuses until Devon
// approves key source + spend cap (SPEC §9).
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMMANDS = {
  research: 'Market Radar: competitor analysis and SWOT',
  keywords: 'Keyword Strategist: keyword clusters, intent, content opportunities',
  seo: 'Page Performance Lab: SEO / AEO / GEO audit',
  persona: 'PersonaLab: personas and customer-experience map',
  brief: 'Strategy Brief: campaign timeline, KPIs, execution brief',
};

export function validateBrain(b) {
  const errs = [];
  for (const k of ['slug', 'name', 'industry', 'location', 'audience', 'brandVoice', 'objectives', 'offers'])
    if (!b[k] || (Array.isArray(b[k]) && !b[k].length)) errs.push(`missing ${k}`);
  if (b.slug && !/^[a-z0-9-]+$/.test(b.slug)) errs.push('slug must be kebab-case');
  return errs;
}

export function buildPrompt(cmd, brain) {
  return [
    `You are Ollie, marketing research expert for Online Everywhere.`,
    `Task: ${COMMANDS[cmd]}.`,
    `Client facts (Project Brain, do not invent rates/terms/offers):`,
    JSON.stringify(brain, null, 2),
    `Output a draft brief for Devon only. Label all volumes/CPC/scores as estimates unless grounded. Flag unknown fields. Nothing client-facing.`,
  ].join('\n\n');
}

function mockBrief(cmd, brain) {
  const gaps = ['proof', 'competitors', 'website'].filter(k => !brain[k]?.length && !brain[k]);
  const sections = {
    research: `## Market Radar (mock)\n- Positioning: ${brain.name} — ${brain.offers.join('; ')}\n- SWOT seed: strength = local focus (${brain.location}); weakness/opportunity/threat = needs live research.\n- Next: name 3 competitors in Project Brain.`,
    keywords: `## Keyword clusters (mock, estimates only)\n| Cluster | Intent | Example |\n|---|---|---|\n| Core service + location | Transactional | "${brain.industry} ${brain.location}" |\n| Price/value | Commercial | "${brain.industry} cost ${brain.location}" |\n| How-to | Informational | "how to choose ${brain.industry}" |\nVolumes/CPC: not grounded — no data source connected. Do not quote.`,
    seo: `## Page Performance (mock)\n- Check: title/meta, headings, internal links, local schema, speed, AEO Q&A blocks.\n- Website in brain: ${brain.website || 'MISSING — add before live audit.'}`,
    persona: `## Personas (mock)\n- Primary: ${brain.audience}\n- Journey: discover → compare → enquire → book/buy → review.\n- Pain points and proof needs: to validate with client facts.`,
    brief: `## Strategy Brief (mock)\n- Objective: ${brain.objectives.join('; ')}\n- 30 days: keyword clusters + 2 content opportunities + competitor check.\n- KPIs: enquiries, calls/WhatsApp clicks, search impressions (baseline first).\n- Gate: Devon approval before anything client-facing.`,
  };
  return `# DRAFT BRIEF — ${brain.name} — ${cmd}\n\n> Mock/dry-run output. No AI call made, no spend. Model-generated content in live mode must be verified. Draft for Devon only — not client-facing.\n\n${sections[cmd]}\n\n## Unknowns flagged\n${gaps.length ? gaps.map(g => `- ${g}`).join('\n') : '- none'}\n`;
}

function main(argv) {
  const [cmd, ...rest] = argv;
  if (!COMMANDS[cmd]) { console.error(`Usage: ollie <${Object.keys(COMMANDS).join('|')}> --client <slug> [--dry-run|--mock] [--out <dir>]`); process.exit(2); }
  const opt = {}; for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[i + 1]?.startsWith('--') ? true : (rest[++i] ?? true);
  if (opt.live) { console.error('Live mode refused: needs Devon approval of Gemini key source + spend cap first (SPEC §9).'); process.exit(3); }
  const slug = opt.client || 'dummy';
  const brainPath = slug === 'dummy' ? join(ROOT, 'fixtures/dummy/brain.json')
    : resolve(process.env.OLLIE_HOME || join(ROOT, '../../ollie-agent'), 'clients', slug, 'brain.json');
  if (!existsSync(brainPath)) { console.error(`No Project Brain at ${brainPath}`); process.exit(2); }
  const brain = JSON.parse(readFileSync(brainPath, 'utf8'));
  const errs = validateBrain(brain);
  if (errs.length) { console.error('Invalid Project Brain: ' + errs.join(', ')); process.exit(2); }
  const prompt = buildPrompt(cmd, brain);
  if (opt['dry-run']) console.log(prompt + '\n\n--- DRY RUN: no API call ---\n');
  const outDir = resolve(opt.out || join(ROOT, '../../ollie-agent/clients', slug, 'briefs'));
  mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 10);
  const file = join(outDir, `${stamp}-${cmd}.md`);
  writeFileSync(file, mockBrief(cmd, brain));
  appendFileSync(join(outDir, '..', 'activity.log'),
    `${new Date().toISOString()} cmd=${cmd} client=${slug} mode=${opt['dry-run'] ? 'dry-run' : 'mock'} model=none tokens=0 cost=0 out=${file}\n`);
  console.log(`Brief written: ${file}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
