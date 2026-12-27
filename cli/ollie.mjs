#!/usr/bin/env node
// Ollie marketing research agent — VM CLI, agent-invoked mode (primary).
// Devon 2026-12-27: no Gemini key, no external API/spend. The calling
// Muse agent (Ollie/Fabian) IS the AI: CLI prepares the request from the
// Project Brain, the agent writes the analysis, CLI saves brief + activity.
//   ollie <cmd> --client <slug>            -> writes requests/<date>-<cmd>.request.md
//   ollie <cmd> --client <slug> --complete <analysis.md> [--agent Ollie]
//                                          -> saves briefs/<date>-<cmd>.md
//   ollie <cmd> --client dummy --mock      -> offline mock (tests only)
// No network, no API key, no publish path.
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

export function buildRequest(cmd, brain, slug) {
  return `# OLLIE REQUEST — ${brain.name} — ${cmd}\n\n` +
    `> Agent-invoked mode: no external API, no key, no spend. The calling\n` +
    `> agent (Ollie/Fabian) writes the analysis, then saves it with:\n` +
    `> \`node cli/ollie.mjs ${cmd} --client ${slug} --complete <analysis.md> --agent <name>\`\n\n` +
    buildPrompt(cmd, brain) + '\n';
}

export function wrapBrief(cmd, brain, analysis, agent) {
  if (!analysis || analysis.trim().length < 50) throw new Error('analysis too short/empty — agent must write real analysis');
  return `# DRAFT BRIEF — ${brain.name} — ${cmd}\n\n` +
    `> Agent-written analysis (${agent}), no external API call, no spend.\n` +
    `> Draft for Devon only — not client-facing. Volumes/CPC/scores are\n` +
    `> estimates unless a grounded source is cited in the text.\n\n` +
    analysis.trim() + '\n';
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
  return `# DRAFT BRIEF — ${brain.name} — ${cmd}\n\n> Mock output (tests only). No AI call made, no spend. Draft for Devon only — not client-facing.\n\n${sections[cmd]}\n\n## Unknowns flagged\n${gaps.length ? gaps.map(g => `- ${g}`).join('\n') : '- none'}\n`;
}

function main(argv) {
  const [cmd, ...rest] = argv;
  if (!COMMANDS[cmd]) { console.error(`Usage: ollie <${Object.keys(COMMANDS).join('|')}> --client <slug> [--complete <analysis.md>] [--agent <name>] [--mock] [--out <dir>]`); process.exit(2); }
  const opt = {}; for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[i + 1]?.startsWith('--') ? true : (rest[++i] ?? true);
  if (opt.live) { console.error('Live/API mode removed: agent-invoked mode is primary (Devon 2026-12-27). No external key/spend.'); process.exit(3); }
  const slug = opt.client || 'dummy';
  const home = resolve(process.env.OLLIE_HOME || join(ROOT, '../../ollie-agent'));
  const brainPath = slug === 'dummy' && !existsSync(join(home, 'clients/dummy/brain.json'))
    ? join(ROOT, 'fixtures/dummy/brain.json') : join(home, 'clients', slug, 'brain.json');
  if (!existsSync(brainPath)) { console.error(`No Project Brain at ${brainPath}`); process.exit(2); }
  const brain = JSON.parse(readFileSync(brainPath, 'utf8'));
  const errs = validateBrain(brain);
  if (errs.length) { console.error('Invalid Project Brain: ' + errs.join(', ')); process.exit(2); }
  const clientDir = resolve(opt.out ? join(opt.out, '..') : join(home, 'clients', slug));
  const briefDir = resolve(opt.out || join(clientDir, 'briefs'));
  const stamp = new Date().toISOString().slice(0, 10);
  const log = (mode, file) => appendFileSync(join(clientDir, 'activity.log'),
    `${new Date().toISOString()} cmd=${cmd} client=${slug} mode=${mode} model=agent:${opt.agent || 'Ollie'} tokens=0 cost=0 out=${file}\n`);

  if (opt.complete) {
    const analysis = readFileSync(resolve(String(opt.complete)), 'utf8');
    mkdirSync(briefDir, { recursive: true });
    const file = join(briefDir, `${stamp}-${cmd}.md`);
    writeFileSync(file, wrapBrief(cmd, brain, analysis, opt.agent || 'Ollie'));
    log('agent-complete', file);
    console.log(`Brief written: ${file}`);
  } else if (opt.mock || opt['dry-run']) {
    if (opt['dry-run']) console.log(buildPrompt(cmd, brain) + '\n\n--- DRY RUN: no API call ---\n');
    mkdirSync(briefDir, { recursive: true });
    const file = join(briefDir, `${stamp}-${cmd}.md`);
    writeFileSync(file, mockBrief(cmd, brain));
    log(opt['dry-run'] ? 'dry-run' : 'mock', file);
    console.log(`Brief written: ${file}`);
  } else {
    // Primary: agent-invoked request
    const reqDir = join(clientDir, 'requests');
    mkdirSync(reqDir, { recursive: true });
    const file = join(reqDir, `${stamp}-${cmd}.request.md`);
    writeFileSync(file, buildRequest(cmd, brain, slug));
    log('agent-request', file);
    console.log(`Request written: ${file}`);
    console.log(`Agent: write analysis to a file, then: node cli/ollie.mjs ${cmd} --client ${slug} --complete <analysis.md> --agent <name>`);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
