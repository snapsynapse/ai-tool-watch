# Project Context — AI Tool Watch

## What this is

AI Tool Watch is a plain-English, verified reference for AI tool capabilities, plan gates, and constraints — built for both humans and agents. It answers questions like "Is ChatGPT Agent Mode available on the $8/mo plan?" or "Can I use Claude Cowork on Windows?" with current, sourced answers instead of scattered marketing pages.

There is no database or framework: canonical data lives as Markdown/YAML under `data/`, and a single zero-dependency Node script (`scripts/build.js`) generates the static site, JSON API, and SEO bridge pages into `docs/`.

Canonical URL: https://aitool.watch/
Repo: https://github.com/snapsynapse/ai-tool-watch

## Audience

- AI facilitators, educators, and developers who need to answer "can tool X do Y, and on which plan" without digging through vendor marketing pages.
- AI agents that need machine-readable, current data — via the JSON API (`docs/api/v1/`), the MCP server (`scripts/mcp-server.js`, config in `mcp.json`), or `llms.txt`.
- Contributors who want to fix or extend coverage without a dev environment — editing a markdown/YAML file and opening a PR is enough.

## Style / tone

- Plain English, verified, and specific — answers state the concrete plan tier, platform, or constraint rather than vague marketing language (e.g. "No, Plus or higher" rather than "depends on your plan").
- Evidence-backed: every claim traces to a source link that is included or preserved on update.
- Neutral and factual across vendors — no editorializing about which product is "best."
- Documentation (README, AGENTS.md, design docs) is direct and technically precise, written for both human contributors and coding agents simultaneously.

## Key URLs

- Site: https://aitool.watch/
- JSON API usage guide: `docs/api/v1/USAGE.md`
- Architecture rationale: `design/ARCHITECTURE_PATTERNS.md`
- Scope criteria: `design/SCOPE.md`
- Watchlist (candidate products not yet in scope): `design/WATCHLIST.md`
- Verification cascade docs: `VERIFICATION.md`
- Companion project (WCAG audit skill): https://github.com/snapsynapse/skill-a11y-audit
- Intent and current review decision: `INTENT.md`. PAICE.work is not a consumer; its planned integration was dropped on 2026-09-22.
- Deployment target: GitHub Pages at https://aitool.watch/, consuming the verified `reviewed-publication` artifact from `.github/workflows/build.yml`. The PAICE FTP deployment was retired on 2026-10-11.

## Current status

Frozen reference since 2026-11-20; final release v4.2.0 (2026-12-14). Preservation only: no updates, scheduled verification or distribution. Manual deploys from main. See `INTENT.md`, `design/FREEZE.md` and the Retirement block below.

Stewardship: open reference under Snap Synapse LLC, authored by Sam Rogers. MIT-licensed, free for any use.

# Retirement

Recorded by the retired-page skill, 2026-12-14. Mode: retire-generic (generated capability site; record block on the home page only, per Sam).
- status_word: Frozen (visible copy); machine marker `project-status` = `retired`, the value the skill checks
- frozen_on: 2026-11-20 (facts card shows "November 2026", per Sam)
- playlist_id: PLD3ZryqTzRWY; playlist_position: 4; shipped youtube_id (fallback): L0gR4ND9-9M
- Source of the record values: `scripts/record.js`; blocks rendered by `scripts/build.js` (renderRecordHead/Top/Section/Script)
- domain_plan: undecided; Sam reviews at year end and may redirect elsewhere. A lapse or redirect means the record needs a new home first.
- pre_retirement_commit: 5fb24c3 (un-retire path for the site: rebuild from that commit)
