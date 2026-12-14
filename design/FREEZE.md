# Frozen reference operations
Scope: AI Tool Watch only. Owner decision: 2026-11-20, America/Denver. INTENT.md owns the disposition.
## Selected state
- Freeze first; keep GitHub unarchived. Keep https://aitool.watch/, its static JSON API and the local stdio MCP server available as dated references.
- Stop updates, paid verification, scheduled link checking and automatic publication. Preserve per-record dates, evidence, archived records and curated discovery URLs. The freeze date is not a source-verification date.
- Retain offline/manual validation, pull-request and push validation, and explicit manual deployment from main. No npm or MCP Registry publication is selected or established.
- Preserve retained provider receipts. The parser worktree was removed 2026-12-14 (merged, clean). The analytics worktree changes shipped 2026-12-14 at Sam's direction: cookieless PostHog, autocapture and session replay off, four named events with fixed-slug properties (design/MEASUREMENT.md).
## Remote controls applied
On November 20, Verify Features and Check Links were disabled through the GitHub workflow control and read back as disabled_manually. No queued or in-progress runs were returned. FRESHNESS_SCHEDULED_VERIFICATION remains disabled; spend/capacity variables were not changed. Build and Deploy remains active to preserve deployment capability.
Disabling a workflow also blocks manual dispatch. Local/manual validation remains available. After the schedule-free workflow definitions are delivered, Check Links can be re-enabled for manual checking only. Keep Verify Features disabled: dispatch can incur charges and write review state or dates, even though routine verification is frozen. Do not enable its paid manual path without separate owner authorization.
## Prepared source changes and delivery boundary
The candidate removes both cron triggers and the Verify Features completion-to-publication hook. Build and Deploy retains validation on pushes and pull requests, adds manual dispatch, and restricts dashboard commits and Pages deployment to manual dispatch from main. The site, every API envelope, agents.json, llms.txt and MCP result metadata disclose the freeze; original data dates remain intact.
These source changes and generated outputs are local until committed and pushed. The currently hosted site still reflects the prior publication until manual deployment of this candidate. The remote workflow disables stop recurring runs in the meantime. No archive, commit, push or deployment is implied by the freeze preparation.
For local validation, run the canonical finisher and offline suite. The finisher's sync step is canonical normalization, not vendor verification; inspect any data diff before accepting it.
Literal
```bash
node scripts/prepare-publication.js
node scripts/test-offline.js
node scripts/scan-secrets.js --current-only
git diff --check
```
After separately authorized delivery, confirm the default branch has the schedule-free definitions, dispatch Build and Deploy manually on main, and compare the deployed publication manifest and status notices against that run's artifact. Do not infer hosted identity from local checks. Re-enable Check Links only after confirming its schedule is absent. Archiving GitHub remains deferred.
## Queue disposition
- Activation handoff: held by freeze. Parser repair e1ea8be is in main. The historical activation document retains raw-answer regression, cost uncertainty, budget caveats and rollback details, but none is a reason to resume paid work.
- Issue #646, 26 features needing verification: remains open as an unresolved dated finding. No source admission, human acceptance or date advance is manufactured by freezing.
- Issue #657, broken links: remains open as an unresolved dated finding. No repair or closure is selected.
- Retained review-state mismatches, source audit, credibility work, distribution, discovery expansion, TypeSafe, new products, taxonomy and packaging remain held. The historical maintenance queue retains evidence and locators; it is not an implementation mandate.
- The existing review follow-up was recorded paused by the prior handoff; this session does not resume it or create another scheduler.
- The analytics worktree changes in README.md, SECURITY.md, scripts/build.js, tests/posthog.test.js and design/MEASUREMENT.md shipped 2026-12-14. Local-only b9477a5 (three agent rules harvested from memory) was re-checked and applied to CLAUDE.md on 2026-12-14; its branch cc/memory-harvest-2026-11 was then deleted.
## Temporary handoff disposition
Both local handoffs were read and reconciled. Their unique current direction is in INTENT.md and this record; detailed activation evidence remains in SCHEDULED_VERIFICATION_ACTIVATION.md and MAINTENANCE.md. The destinations were read back and validated, and the two main-checkout handoffs were removed. Leave the parser worktree's duplicate untouched because that worktree belongs to a separate session.

## Local validation receipt, 2026-11-20
- The canonical finisher prepared and verified the 208-file publication artifact, with zero structured-data errors and a coherent human/API/MCP fixture.
- All 381 offline tests passed, including frozen notices on all 174 HTML entry points, every API envelope, and a real local MCP tool call. HTTP fixture tests required execution with localhost binding available.
- Current-tree secret scan and whitespace checks passed.
- A structural comparison against synchronized main found no factual API payload or search-record changes after excluding build timestamps and added reference-status metadata. Canonical data has no diff; the discovery sitemap is byte-for-byte unchanged.
- These are local checks. The candidate has not been committed, pushed or deployed. GitHub archive state remains false; the disabled workflow controls were applied separately and read back.

## Local review preparation, 2026-11-21
Sam authorized a local side-branch commit and local preview for review. The candidate is prepared on codex/freeze-reference-review; push and hosted deployment remain pending. The November 20 receipt above describes the pre-commit validation checkpoint. The local preview serves docs/ on loopback only; it does not refresh vendor data or activate provider calls.

## Delivery receipt, 2026-12-14
- PR 658 merged as 776d0b0. Sam authorized the manual deploy. Run 49334237579 failed at the Pages deploy step (artifact lookup); run 49334815079 deployed. The home page, llms.txt, agents.json and api/v1 envelopes read back the freeze notice, and the live publication-manifest.json matched that run's artifact byte for byte.
- After the schedule-free definitions were confirmed on main, Check Links was re-enabled for manual use only. Verify Features stays disabled.
- The legacy video publication hold was cleared in the kit (legacy-aitoolwatch 921da35). The project record (video at playlist position 4, transcript, why it ended, facts card) shipped in PR 659 and was deployed and checked live: position, video, frame title and fallback passed; the same-video end stayed unconfirmed because headless playback stalled.
- Final rollup PR 660: ChatGPT Deep Research API row corrected (OpenAI's deep research API models shut down 2026-07-23; the retired guide was the #657 dead link), deploys no longer commit their rebuild to main, pattern.html footer frozen, package version 4.2.0. #646 closed as a dated finding. v4.2.0 released on ce0670b. PR 661 recorded the release in the facts card.
- Three of six manual deploys that day failed with "No artifacts named github-pages"; PR 662 makes the deploy wait, bounded, until the run lists the Pages artifact. Rerunning only the failed job does not help: it finds two github-pages artifacts. Dispatch a fresh run instead.
- PR 666 removed the remaining contribution, issue, star and sponsor invitations (definitions, About, pattern pages; README, SPONSORS, FUNDING.yml, issue templates), marked the scanner, audit and promo skills and `/resolve-issue` retired in place, and added frozen-state checks to `tests/frozen-reference.test.js`. Deployed and checked live.
- GitHub archive remains deferred and is Sam's call in the UI; an archived repo cannot take a deploy. The steps toward Unsupported are in INTENT.md.

## Local preview correction, 2026-11-21
Sam reported that the freeze was only apparent on About. The notice had been inserted before the fixed navigation, outside the content container that reserves header space. Move it inside that container on all pages with navigation; redirect pages without navigation retain the body fallback. A placement regression failed before the correction and passes afterward. All 382 offline tests and the 208-file publication manifest check passed; canonical data remains unchanged. The running local preview serves the corrected placement on the homepage, implementations, About and a nested capability page. This is structural and HTTP verification, not independent browser-rendered acceptance.
