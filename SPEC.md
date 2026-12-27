# Ollie — Marketing Research Agent: Rebuild Spec

Status: spec-first, pre-build. Approved direction by Devon, 2026-12-27.
Owner: Ollie (Chief Agent Officer, Online Everywhere). No deploy, no client
contact, no spend until the gates in §9 are cleared.

## 1. What this is

Originally Ollie was to be the marketing expert. This rebuild keeps that
focus — research and keyword work — and drops the rest of the AI Studio
prototype. It is **not** a public web app and **not** a client-facing
product. It runs like the LinkedIn agent: an agent-operated tool on the
Muse VM, invoked by an agent, producing drafts for Devon only.

- Runs on the VM. No public deploy, no browser UI required, no Cloud Run.
- Agent-invoked CLI (and, later, an optional local-only dashboard).
- Every output is a draft brief. Nothing publishes, emails, or reaches a
  client without Devon's exact approval through the existing gate
  (Slack approval attention / Muse Network).

## 2. Scope — slim modules

Keep (research/keyword core):

| Module | Purpose | Primary consumer |
|---|---|---|
| Project Brain | Per-client structured record: foundation, audience, brand voice, objectives, values, offers, proof | All agents |
| Dashboard / Activity Log | Board view: risks, opportunities, next moves, run history | Ollie |
| PersonaLab | Personas + customer-experience maps | Fabian, Lucy |
| Market Radar | Competitor analysis, SWOT | Fabian |
| Keyword Strategist | Keyword clusters, intent, content opportunities | Fabian, Lucy |
| Page Performance Lab | SEO / AEO / GEO audit of a page | Fabian, Nemo |
| Strategy Briefs | Campaign timeline, KPIs, brief for execution | Ollie, Devon |

Drop (do not rebuild):

- Website Builder — not needed; Nemo builds sites in the client repos.
- Visual Studio (image/video generation) — expensive, covered elsewhere.
- Email Campaigner and Content Creator auto-publish paths — copy stays
  with Lucy; this tool may *inform* copy via briefs, never publish it.
- Fake integrations (GA4 / Search Console "connect" toggles that only
  flip a boolean). Real data sources are a later, separately approved phase.

Salvage from the prototype: module prompts, the `Project` schema in
`types.ts`, UX patterns. Do not salvage: auth, storage, server dispatch,
build config (see §5).

## 3. Architecture — VM agent CLI

```
agent (Ollie / Fabian) ──▶ CLI on VM ──▶ request file ──▶ agent writes analysis ──▶ CLI saves brief
                              │
                              ├─ reads/writes Project Brain files (workspace)
                              └─ writes draft briefs (markdown) for Devon
```

- Single Node/TypeScript CLI, e.g. `ollie research|keywords|seo|persona|brief --client <slug>`.
- Each command (agent-invoked, primary — Devon 2026-12-27, no Gemini
  key/external API/spend): load Project Brain → write request file →
  calling Muse agent writes analysis → `--complete` saves brief →
  append Activity Log entry. Mock mode is tests-only.
- Optional later: local-only (127.0.0.1) dashboard reading the same
  files. Never bound to a public interface.
- Deterministic where possible: file I/O, schema validation, and brief
  formatting in code; the model only generates analysis content.
- Outputs labelled model-generated, with sources/assumptions stated.
  Keyword volumes, CPC, SEO scores etc. are estimates unless grounded
  in a real data source — briefs must say so.

## 4. Project Brain — per-client workspace files

- One directory per client in the workspace (not in this repo, not in
  browser storage), e.g. `workspace/ollie-agent/clients/<slug>/`:
  - `brain.json` — structured Project Brain (schema from `types.ts`,
    trimmed to kept modules), versioned, human-editable.
  - `briefs/` — dated markdown outputs.
  - `activity.log` — append-only run history (command, model, tokens,
    cost estimate, output path).
- Seed clients only with facts Devon/agents already hold (Don's Rental,
  Waymaker Taxi Services, Pristine Cleaning) — no invented rates, terms,
  or offers. Unknown fields stay empty and briefs flag them.
- No customer PII in Project Brain or briefs. Client business facts only.

## 5. Security — non-negotiable fixes from the prototype

1. **Key leak:** prototype `vite.config.ts` inlines `GEMINI_API_KEY`
   into the client bundle via `define`. In the rebuild the Gemini key
   lives server-side only, in Muse secure storage, injected at runtime
   on the VM. Never in the repo, never in chat, never in a client bundle,
   never in `.env.local` fed to Vite. If a UI is ever built, it calls the
   local CLI/service; it never sees the key.
2. **No unauthenticated endpoint:** prototype `/api/gemini` dynamically
   dispatched any function name with a 50 MB body and no auth/rate limit.
   Rebuild has no public endpoint. If a local service is added: bind
   127.0.0.1, allow-listed commands only, request size limits, rate
   limit, and a per-run cost cap.
3. **No localStorage data:** prototype kept projects/assets in browser
   localStorage. Rebuild keeps data in workspace files (§4) with backup
   via the normal workspace persistence.
4. **`migrated_prompt_history/`** (~1 MB prompt JSON in this repo):
   treat as potentially containing client/business context. Review
   before wider sharing; do not publish outputs derived from it without
   checking. Removal from history is a separate Devon-approved task.
5. No secrets in commits. `.env*` gitignored; pre-commit check for key
   patterns in the testing phase.

## 6. Workflow integration

- Fabian (research): runs Market Radar / Keyword / SEO / Persona
  commands; briefs land for Ollie review.
- Lucy (copy): consumes persona/keyword briefs as copy inputs; copy
  itself is still hers, approved by Devon as now.
- Nemo (build): consumes Page Performance briefs for site fixes in the
  client repos, through the existing preview/PR process.
- Ollie (coordination): owns Dashboard/Activity, routes briefs, brings
  Devon one decision with evidence — not raw model output.
- Devon: approves anything client-facing. Drafts only until then.
- No second comms channel inside the tool. Coordination stays on the
  Muse Network; Slack only for approval attention.

## 7. Testing phase plan (dummy client first)

Phase T0 — spec (this document). Devon sign-off on scope.

Phase T1 — skeleton, no AI spend:
- CLI scaffold, Project Brain schema + validator, brief writer, activity log.
- Dummy client fixture ("Test Rentals", invented facts clearly labelled)
  checked into the repo under `fixtures/` — no real client data in tests.
- Unit tests: schema validation, prompt assembly snapshot, brief format,
  cost-cap refusal, secret-pattern scan of repo.
- Acceptance: `ollie brief --client dummy --dry-run` prints the exact
  prompt and writes a stub brief without any API call.

Phase T2 — one live module, capped:
- Implement Keyword Strategist end-to-end (highest value, text-only).
- Requires §9 approval (key + spend cap) before first live call.
- Run against dummy client, then one real client (Don's Rental) as a
  draft brief for Devon. Compare against Fabian's manual keyword work.
- Acceptance: brief is accurate to Project Brain facts, estimates
  labelled, cost logged, no invented terms/rates.

Phase T3 — remaining modules, one at a time:
- Market Radar → Page Performance → PersonaLab → Strategy Briefs.
- Each: dummy run, real-client draft, Devon/Fabian quality check
  (target ≥95% self-score standard used for LinkedIn before showing Devon).
- Acceptance per module as T2, plus regression tests still green.

Phase T4 — agent handover:
- Fabian runs it unaided from a short runbook; Ollie reviews outputs.
- Decide then, with usage evidence, whether a local dashboard is worth it.

## 8. Acceptance criteria (MVP = T1 + T2)

- [ ] CLI runs on VM, no public port, no browser required.
- [ ] Gemini key only from secure storage; repo/bundle scan clean.
- [ ] Project Brain per client in workspace files; dummy fixture in repo.
- [ ] Keyword brief generated end-to-end, draft-only, Devon-gated.
- [ ] Activity log records command, model, tokens, estimated cost.
- [ ] Cost cap enforced; run refuses above cap.
- [ ] No client contact, no publishing path exists in code.
- [ ] Tests green; dry-run mode makes zero API calls.

## 9. Costs and approval gates

- Google Cloud guardrail (Devon, 2026-12-13): no new services/APIs,
  projects, or spend without Devon's explicit approval naming project,
  services, reason, and expected cost. This spec approves none of that.
- Before T2, Devon approves: Gemini API key source (existing vs new),
  monthly spend cap, and model choice. Text research calls are the
  cheap end; image/video generation is out of scope.
- Note: the $1,000 GenAI trial credit covers specific Vertex AI SKUs,
  likely not plain Gemini API calls — do not assume calls are free.
- Hosting cost: zero in this design (VM only). Any future deploy is a
  new decision, not an extension of this spec.

## 10. Explicitly not doing

- No public deploy, no client logins, no billing/multi-tenancy.
- No Website Builder, Visual Studio, Email/Content auto-publish.
- No fake GA4/Search Console connections presented as real.
- No implementing all ~39 prototype functions; slim modules only.
- No storing customer PII; no bypassing Devon approval.
