# CLAUDE.md — AI Tool Watch

Agent guidance for working in this repo. See `AGENTS.md` for the canonical build-pipeline rules (this file supplements it, doesn't replace it).

## Purpose

A plain-English reference for AI tool capabilities, plan gates, and constraints — for humans and agents. Frozen reference since 2026-11-20: updates and scheduled verification have stopped, and every claim keeps its original Verified and Checked dates. Canonical URL: https://aitool.watch/. The home page carries the project record (legacy video, transcript, why it ended, facts). Covers 18 capabilities and ~87 implementations across hosted products at roughly 1% or greater market share: ChatGPT, Claude, Copilot, Gemini, Perplexity, Grok, and Meta AI. Self-hosted runtimes and the 11 open-model access records were frozen on 2026-10-11 (see `data/archive/` and `docs/archive.html`).

## Stack

- Zero runtime dependencies. No framework, no database. `package.json` only describes the unpublished MCP package (version 4.2.0, aligned with the release line); it has no dependencies or build scripts.
- Plain Markdown + YAML data files under `data/`.
- A single Node.js script (`scripts/build.js`) generates the entire static site (HTML, JSON API, bridge pages, sitemap) into `docs/`.
- Deployed to GitHub Pages via GitHub Actions only on manual dispatch of Build and Deploy from `main` (see CI below).

## Directory layout

- `data/` — canonical source of truth. `platforms/` (editorial source per product), `capabilities/`, `providers/`, `products/`, `implementations/index.yml`, `evidence/index.json` (generated, do not hand-edit), `watchlist/`, `archive/`. `archive/` holds frozen records: `archive/products/`, `archive/providers/`, `archive/model-access/`, and their source files in `archive/platforms/`. `build.js` `loadArchiveData()` renders them on `archive.html` and in `api/v1/archive.json` and `api/v1/model-access.json`; the active loaders, evidence sync, validators, and verification cascade do not read them. Don't edit archived records. Format documented in `data/_schema.md` (legacy/transitional) and `design/SCHEMA_PROPOSAL.md` (target ontology).
- `docs/` — **generated output, not source.** Every `.html`, `docs/api/v1/*.json`, `docs/agents.json`, `docs/llms.txt`, `docs/sitemap.xml`, `docs/robots.txt`, `docs/index.xml` are produced by `scripts/build.js`. Direct edits are overwritten on next build.
- `scripts/` — zero-dependency Node tooling: `prepare-publication.js` (the canonical finisher — chains everything below and writes `docs/publication-manifest.json`), `build.js` (site generator), `sync-evidence.js`, `validate-ontology.js`, `validate-claims.js` (talking-point prose vs structured fields), `validate-structured-data.js` (JSON-LD parse + shape check on generated `docs/`), `validate-publication.js` (human/API/MCP coherence), `verify-publication-manifest.js` (artifact vs manifest), `test-offline.js` (the test runner CI uses), `verify-features.js` (multi-model cascade), `check-links.js` / `check-links-browser.js`, `scan-secrets.js`, `mcp-server.js` (read-only MCP server over generated JSON, config in `mcp.json`), `generate-framing.js`, `build-skill-bundles.js`, `lib/` (shared modules: `cascade.js`, `link-engine.js`, `parser.js`, `consistency.js`, etc.).
- `skills/` — canonical skill sources (`skills/<name>/src/`). Platform-local install folders (`.claude/skills/`, `.perplexity/skills/`) are never canonical and should not be committed. See `skills/README.md`.
- `design/` — architecture rationale, ontology docs, roadmap/status (`design/ROADMAP.md`), scope criteria (`design/SCOPE.md`), watchlist (`design/WATCHLIST.md`).
- `tests/` — Node test files (`*.test.js`) plus `fixtures/`; see `tests/README.md`.
- `AGENTS.md` — the authoritative agent-facing build-pipeline instructions; `CONTRIBUTING.md` — human contributor workflow; `VERIFICATION.md` — verification cascade documentation; `SECURITY.md`, `SPONSORS.md`, `LICENSE`.

## Conventions

- Edit **source**, never generated output: `data/`, `scripts/`, `skills/src/`, docs at repo root (`README.md`, `AGENTS.md`, etc.) are safe to hand-edit. `docs/` (the build output directory) is not, except where noted otherwise in `AGENTS.md`.
- After editing `scripts/build.js` or anything under `data/`, regenerate with `node scripts/prepare-publication.js` — the canonical finisher — and commit source + regenerated `docs/` together. `node scripts/build.js` alone is not enough: it does not write `docs/publication-manifest.json`, so the commit ships a stale manifest and fails CI.
- Evidence links must be included or preserved when updating a platform record.
- Key `scripts/build.js` landmarks (search by name; line numbers drift): `renderSharedFooter()`, `Organization` JSON-LD blocks (`"@id": "https://snapsynapse.com/#organization"`), `generateAgentsJson()` (`maintainer` field), `generateLlmsTxt()`, the project record (`renderRecordHead/Top/Section/Script`, values in `scripts/record.js`), and `labelFrozenPages()` (the freeze notice on every page). Templates with their own footers: `scripts/templates/definitions.html` and `scripts/templates/pattern.html`.
- MIT-licensed, stewarded by Snap Synapse LLC, authored by Sam Rogers. Not a PAICE.work dependency (removed 2026-09-22). Purpose, invariants, and the current review decision live in `INTENT.md`.

## Build / validate / test (from docs — do not execute without explicit instruction)

`scripts/prepare-publication.js` is the finisher. Any change to `data/` or `scripts/` ends with it:

```bash
node scripts/prepare-publication.js  # Canonical: sync → validate → build → verify artifact
```

It chains `sync-evidence.js` → `validate-ontology.js` → `validate-claims.js` → `build.js` → `validate-structured-data.js` → `validate-publication.js`, then writes `docs/publication-manifest.json` and verifies the built artifact against it. `build.js` does not write that manifest; only `prepare-publication.js` does.

The individual commands below remain useful while developing and diagnosing a change, but none of them finishes a commit:

```bash
node scripts/build.js               # Build the site into docs/ (no publication manifest)
node scripts/sync-evidence.js       # Sync evidence records
node scripts/validate-ontology.js   # Validate cross-record integrity
node scripts/validate-claims.js     # Cross-check talking-point prose vs structured fields
node scripts/validate-structured-data.js  # Parse/shape-check JSON-LD in docs/ (run after build.js)
node scripts/validate-publication.js      # Human, API, and MCP publication coherence
node scripts/verify-features.js     # Multi-model verification cascade (see VERIFICATION.md)
node scripts/check-links.js         # Link integrity check
node scripts/scan-secrets.js        # Secret scan
```

Tests live under `tests/*.test.js`. CI runs them via `node scripts/test-offline.js`; use the same command locally. Plain `node --test tests/` does not work — it picks up `tests/smoke-live.test.js`, which requires live third-party network access. See `tests/README.md` and `AGENTS.md`.

If `tests/publication-manifest.test.js` fails with `artifact hash mismatch for agents.json`, the cause is almost always a stale `docs/publication-manifest.json`, not `agents.json`. `scripts/verify-publication-manifest.js` reports the first mismatching entry in sorted path order, so a manifest left behind by a bare `build.js` run surfaces under the alphabetically earliest generated file. Re-run `node scripts/prepare-publication.js` and commit the regenerated manifest.

CI (`.github/workflows/`): `build.yml` (validates and prepares on push/PR to main; deploys to GitHub Pages only on manual `workflow_dispatch` from main, never commits back to main, and waits for the Pages artifact to be listed before deploying), `verify-features.yml` (manual only, no schedule; disabled on GitHub and kept disabled because dispatch can incur provider charges), `check-links.yml` (manual only, no schedule; enabled on GitHub), `scan-secrets.yml` (push/PR to main), `notification-email-canary.yml` (manual, data-free). `deploy-ftp.yml` and `evidence-alerts.yml` were retired 2026-10-11.

Deploying: `env -u GH_TOKEN gh workflow run "Build and Deploy" --ref main`, then compare the live `publication-manifest.json` with the run's `reviewed-publication` artifact. The env `GH_TOKEN` lacks `workflow` scope; use the keyring login (`env -u GH_TOKEN`, and credential helper `!env -u GH_TOKEN gh auth git-credential` for pushes touching `.github/workflows/`).

## Rules harvested from agent memory (2026-11-13)

One line each, checked against this repo before promotion and re-checked 2026-12-14. Source: Claude auto memory for this repo. Log: LocalBrain `0_Across/Agent Memory Harvest Log 2026-11.md`.

- Verified and Checked rows repeat verbatim across features in `data/platforms/*.md`. Anchor a date edit by line number or a feature-unique row, then grep again. Evidence: `grep -c "^| Verified" data/platforms/*.md`.
- `scripts/validate-ontology.js` imports `checkEvidence()` from `scripts/sync-evidence.js`. A validator imports its writer's derivation and never restates it. Evidence: `scripts/validate-ontology.js:5`.
- `tests/availability-contract.test.js` pins live record values (the gemini-deep-research Free plan limits). After a data edit that changes them, update the expectation, not the data. Evidence: lines 22 to 29 of that test.

## Current state (as of 2026-12-14)

Frozen reference since 2026-11-20 (owner decision; see `INTENT.md` and `design/FREEZE.md`). The freeze notice is live on every page, API envelope, `agents.json`, `llms.txt` and MCP result. The home page carries the project record: the legacy video plays position 4 of the "for the record" playlist `PLD3ZryqTzRWY` (fallback `L0gR4ND9-9M`), with transcript, why it ended and a facts card; values live in `scripts/record.js`. Final release v4.2.0 (2026-12-14). GitHub is not archived; archiving is Sam's later call, and an archived repo can't take a deploy.

Work here is preservation only: no factual refresh, paid verification, distribution or new scope. A correction is the exception, and only with Sam's approval: change the one row, add a `[Correction]` changelog entry, leave Verified/Checked dates alone (precedent: ChatGPT Deep Research API row, PR 660). Issue #646 (26 stale features) was closed as a dated finding; staleness shows at each claim on the site.

The roadmap items once listed here (Tool Check, Category cleanup, evidence consolidation, bridge-page measurement, page optimizations) are held by the freeze; `design/ROADMAP.md` keeps them as history, not a mandate.
