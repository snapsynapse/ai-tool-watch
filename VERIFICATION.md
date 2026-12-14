# Automated Feature Verification

Freeze disposition, 2026-11-20: this document preserves historical mechanics and unresolved evidence. The owner selected a frozen reference, superseding activation and recurring maintenance. Do not resume canaries, provider calls, schedules or distribution from this queue. Current operations and remaining delivery steps are in [freeze operations](design/FREEZE.md).


The collector compares stored AI-tool features with cited provider responses. It produces observations and pending review findings. It does not accept editorial changes, publish model agreement as a verified fact, or prove that all tool information is current.

## Outcomes and process exits

| Outcome | Required evidence | Result |
|---|---|---|
| No change | At least two distinct, substantive, cited, search-grounded no-change responses and no unresolved positive vote | Adequate observation; eligible for Checked update only when the run is healthy |
| Model-confirmed candidate | The required independent positive confirmations | Pending human source review; no data or changelog write |
| Contradiction | Opposing cited qualified responses | Pending human source review |
| Inconclusive | Insufficient, ambiguous, one-provider, or unsupported evidence | Coverage remains incomplete; preserve the finding |
| Error | Provider or execution failure | Failed observation; preserve error and any available usage |

The CLI returns 0 for healthy or valid idle, 1 for adequate observations requiring editorial review, and 2 for failed or degraded execution/coverage. A contradiction is adequate, and so review-required rather than degraded, once a cited positive and a cited no-change vote come from distinct search-grounded providers; the cascade keeps querying until that holds or providers run out. A review-issue delivery failure is operational failure. The workflow handles review exit 1 separately; it cannot hide exit 2 behind a green completion. Incomplete evidence stays incomplete even if no model detects a change.

## Selection and provider calls

The twice-weekly workflow is scheduled Tuesday and Friday at 01:00 UTC (Monday and Thursday evening Pacific), with a default maximum of 40 features per run. Forty covers the roughly 80-record hosted inventory about once a week. A scheduled run makes paid calls only when the repository variable `FRESHNESS_SCHEDULED_VERIFICATION` is `approved`. Otherwise it ends as `blocked_unapproved`: the CLI, provider calls, state commit and source changes are skipped, the job does not fail, and the retained report says no coverage was produced. Manual `workflow_dispatch` runs are not gated by that variable. Approval is set separately from the spend bounds below so that configuring a manual run does not also re-enable the schedule. The CLI default is 100. The existing oldest-Checked-first selection is preserved, with stable tie ordering. Selection backlog remains visible; a partial batch is never a full-inventory currency claim.

Same-provider exclusion remains in force for Google, Anthropic, Perplexity and xAI features. The existing adapters and prompts are in `scripts/lib/ai-clients.js`. At least two configured provider keys are needed before the runner starts; the cascade must still establish adequate independent evidence after same-vendor exclusions. A missing or unsuccessful provider is an error, not a negative vote. T04 does not establish live provider availability or introduce EveryAILaw's separate request-budget implementation.

A dry run still makes potentially billable provider requests. It suppresses issue and data writes. Paid calls are disabled unless both `FRESHNESS_MAX_SPEND_USD` and `FRESHNESS_MAX_PROVIDER_CALL_USD` are finite positive USD bounds. The runner reserves the per-call bound before each complete provider request, including client-owned retries; an exhausted budget fails the run before transport and is not recorded as provider evidence. Reservations are not settled against actual cost, so the run bound divided by the per-call bound is the maximum number of provider calls in a run. The approved bounds and their arithmetic are recorded in `INTENT.md`. No live canary is part of the offline T04 validation.

## Running the collector

Show options without provider calls:
Literal
```bash
node scripts/verify-features.js --help
```

A bounded, billable dry run after provider-call authorization:
Literal
```bash
node scripts/verify-features.js --max 1 --dry-run --verbose
```

Supported filters are `--platform`, `--feature` (requires platform), `--stale-only`, and `--stale-threshold` (default seven days). Unknown arguments, empty scope, malformed limits and an empty inventory fail closed. Valid idle means that a valid selected scope has no due features, not that the underlying content is verified current.

## Evidence and pending findings

The runner writes `.verification-reports/health.json`, `results.json`, `pending-findings.json`, `summary.txt`, `report.md` and `alert.json` before editorial side effects. It retains completed results after each batch callback, including raw provider responses and `usageReceipt` with actual response identity and usage. Missing usage remains unknown. Perplexity usage is logged before response extraction because its response is the authoritative usage record.

Malformed returned batches are retained in `invalid-batch-result.json`. A later failure does not erase prior results. Final workflow status is recorded separately in `workflow-health.json`, so useful observations and a failed build or push can both be represented. Artifacts upload even on failure.

`provider-runtime.json` records each provider transport receipt as it arrives, including raw response and usage data when available. It is written before later budget accounting can stop the feature, so a cap reached between providers does not discard earlier evidence. Such a mid-feature interruption may retry the incomplete feature within its retained reservation; completed feature checkpoints still prevent repaying completed work.

For non-dry runs, completed feature results are checkpointed in the review state before the next provider call. A restart may resume only an incomplete run with the same selected stored claims and provider policy, and only for up to 24 hours. Completed runs are never resumed; a changed selection or policy starts a new run. Dry runs retain proposal artifacts only and never write a checkpoint.

Positive signals are stored in `data/maintenance/state.json` before issue delivery, then their receipts are recorded after delivery. Repeated evidence retains the same finding ID and first-seen time; prior pending findings survive quiet, partial, and failed runs. An exact-title existing issue is linked with its original creation time, while an accepted, rejected, or deferred finding is never reopened automatically. A model-confirmed change uses the same review boundary as an unconfirmed signal; neither writes `[Verified]` changelog entries. Consistency defects and incomplete results remain visible in the report and coverage denominator.

The workflow uploads run artifacts and retains `data/maintenance/state.json` in a separate state-only commit/push, including partial and failed verifier paths. Sam explicitly approved this CI behavior. Rejected pushes remain workflow failures. Hosted retention still requires a deployed workflow run; local tests do not establish it.

A maintainer accepts a finding by checking official evidence and making the appropriate reviewed data change. Verified dates and changelog assertions belong to that editorial action. An issue receipt means the review item exists; it is not editorial acceptance or proof that the maintainer received an alert.

Review metadata is explicit and human-only. Inspect the queue with `node scripts/review-freshness.js`; record a decision with `--finding`, `--status accepted|rejected|deferred`, `--actor`, and `--reason`. The command changes review metadata only. It does not change feature data, verification dates, or notifications.

Set `FRESHNESS_REVIEW_MINUTES_PER_WEEK` to a non-negative whole-minute capacity when configuring a human review queue. Until it is configured, queue capacity remains unknown and is reported separately from provider coverage.

## Dates and publication

Definitions (adopted 2026-09-28; see `data/_schema.md`):

- Verified: someone read the vendor's own source and confirmed every claim in the record. A human, or an agent whose changes a human reviews. Model agreement alone never updates it.
- Checked: the record last got an adequate comparison against the outside world, either a Verified review or at least two independent search-grounded models that cited sources and found no change. A failed or unreadable attempt never updates it.

| Field | Automated behavior |
|---|---|
| Checked | Advances only for adequately evidenced no-change records in a healthy or adequately review-required run; failed/degraded runs do not advance it |
| Verified | Never changed by the collector |
| Changelog | Never changed by model agreement |

The workflow publishes Checked dates for adequately observed no-change records from healthy and review-required runs (owner decision 2026-10-11), through `scripts/prepare-publication.js`. Degraded and failed runs publish nothing. Its push uses `GITHUB_TOKEN` and does not trigger other workflows, so `build.yml` runs on each completed Verify Features run and deploys the reviewed artifact. A review-required run leaves its findings pending. Source data remains under `data/`; `docs/` is generated by `scripts/build.js`. Product evidence may derive from backing platform/feature dates in `sync-evidence.js`; derived freshness cannot compensate for an unsuccessful observation.

## Failure visibility

The common alert envelope identifies scope, coverage, severity, evidence and required action. The selected operational notification channel is email. Direct delivery remains `not_configured` until the sender, recipient, independent observer/fallback and receipt tests are completed. A GitHub issue or uploaded artifact does not prove inbox arrival. Quiet healthy runs do not create artificial canary issues; independent missed-run detection remains necessary.

## Local validation

Offline verification tests:
Literal
```bash
node --test tests/verification-*.test.js tests/cascade-parser.test.js
```

Repository gates include `node scripts/validate-ontology.js`, `node scripts/validate-claims.js`, and `node scripts/validate-structured-data.js`. The link-engine fixtures use local test servers; `tests/smoke-live.test.js` is explicitly live and excluded from the offline run. Successful fixtures do not establish live provider connectivity, notification receipt, or current product facts.
