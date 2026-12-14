# Measurement

How AI Tool Watch measures use without identifying people. Written 2026-10-11 for the 2026-12-31 continue-or-retire review, which depends partly on measured use (see `INTENT.md` "Status and review").

Status 2026-12-14: the freeze (2026-11-20) settled the continue-or-retire question. Sam kept cookieless PostHog collection on the frozen site; this configuration shipped then, and measured use now informs the year-end domain decision. Plans below that assume active maintenance are history.

Rule: count aggregate use, never individuals. No cookies, no browser storage, no session replay, no free text in event properties.

## Website (PostHog, shared Snap Synapse project 421281)

Configured in `scripts/build.js` `renderPostHog()`; asserted by `tests/posthog.test.js`.

- `cookieless_mode: 'always'`. PostHog sets no cookies and uses no local or session storage. Its servers derive a visitor hash from a salt that rotates daily, so unique visitors and sessions are countable within a day. Returning visitors across days remain invisible by design.
- Before 2026-10-11 the site ran `persistence: 'memory'`, so every pageview was a new visitor and a new session. Visitor and session counts before the switch equal pageviews and must not be compared with later counts.
- Hostname guard: only `aitool.watch` ingests. Local files and previews send nothing.
- `autocapture: false` and `disable_session_recording: true`. The explicit disable matters because the project is shared and its recording setting is not ours to assume.
- Kept: `$pageview`, `$pageleave`, `$exception`.

### Prerequisite (project setting, needs Sam's OK)

PostHog drops cookieless events unless cookieless server hash mode is enabled in the project settings. Enable it before deploying the `cookieless_mode` build, or ingestion stops. The setting changes how PostHog processes events that carry the cookieless sentinel; events from other Snap Synapse sites that do not use `cookieless_mode` are processed as before. Confirm the setting's current label in the PostHog UI when enabling it.

### Named events

Each event carries one property. Values are fixed slugs from the data or a link's hostname. Page text, talking-point text and filter values are never sent.

| Event | Property | Values |
|---|---|---|
| `talking_point_copied` | `implementation_id` | Card id, the implementation record id (for example `chatgpt-agent-mode`). Join to capabilities through `api/v1/implementations.json`. Anything outside `[a-z0-9-]` becomes `unknown`. |
| `filter_applied` | `filter_kind` | `provider`, `category`, `price`, `surface`, `gating` |
| `source_link_clicked` | `destination_domain` | Hostname of an evidence link (`.bridge-evidence a`) or a vendor feature link (`a.feature-link`), `www.` stripped |
| `api_or_mcp_doc_viewed` | `doc_kind` | `api_usage`, `api_json`, `agents_json`, `llms_txt`, `access_layers`, `mcp`. Fired when a visitor follows a link to that document. |

`api_or_mcp_doc_viewed` measures interest from site visitors only. Direct reads of the JSON files never run JavaScript; see the proposal below.

## Campaign links (UTM)

Every link in a weekly single-person campaign carries:

- `utm_source=<campaign-target-slug>`: the target person or publication, lowercase, hyphenated, for example `utm_source=jane-doe-newsletter`
- `utm_medium=outreach`
- `utm_campaign=aitw-<ISO year>-w<ISO week>`, for example `utm_campaign=aitw-2026-w42`

Example: `https://aitool.watch/changes/?utm_source=jane-doe-newsletter&utm_medium=outreach&utm_campaign=aitw-2026-w42`

PostHog records UTM parameters on `$pageview` automatically. Do not put names or email addresses in any UTM value; the slug identifies the campaign, not a reader. Record each campaign's slug next to its send record so the year-end review can match arrivals to targets.

Do not end a campaign link with a closing parenthesis or punctuation in prose. Autolinkers swallow it and produce paths like `/)` (see "Malformed paths").

## Saved insights

Existing: human pageviews by referrer, weekly: https://us.posthog.com/project/421281/insights/D1FTrRIt

Proposed (creating it is a change to the shared project, so it needs Sam's OK): AI-assistant arrivals, weekly. Some assistants send no `Referer` but append `utm_source`, so the query checks both. SQL insight:

```sql
SELECT
    toStartOfWeek(timestamp, 1) AS week,
    multiIf(
        properties.$referring_domain = 'chatgpt.com' OR properties.utm_source = 'chatgpt.com', 'ChatGPT',
        properties.$referring_domain IN ('perplexity.ai', 'www.perplexity.ai') OR properties.utm_source = 'perplexity.ai', 'Perplexity',
        properties.$referring_domain IN ('copilot.microsoft.com', 'api.microsoft.ai'), 'Copilot',
        properties.$referring_domain = 'gemini.google.com', 'Gemini',
        properties.$referring_domain IN ('meta.ai', 'www.meta.ai'), 'Meta AI',
        'other'
    ) AS assistant,
    count() AS pageviews
FROM events
WHERE event = '$pageview'
    AND properties.$host = 'aitool.watch'
    AND timestamp >= now() - INTERVAL 90 DAY
    AND (
        properties.$referring_domain IN ('chatgpt.com', 'perplexity.ai', 'www.perplexity.ai', 'copilot.microsoft.com', 'api.microsoft.ai', 'gemini.google.com', 'meta.ai', 'www.meta.ai')
        OR properties.utm_source IN ('chatgpt.com', 'perplexity.ai')
    )
GROUP BY week, assistant
ORDER BY week DESC, pageviews DESC
```

Name: "AI Tool Watch: AI-assistant arrivals (weekly)". Add it to the same dashboard as D1FTrRIt.

## JSON API and MCP (proposal, not implemented)

Current state: unmeasured. GitHub Pages serves `aitool.watch` directly (DNS at Namecheap, A records to GitHub), and GitHub Pages exposes no request logs. The MCP server (`scripts/mcp-server.js`) reads bundled JSON from disk, so MCP use makes no network request at all.

Options, in order of recommendation. Each needs Sam's OK; none adds client-side tracking.

1. Cloudflare Worker logging API reads to PostHog. Requires moving `aitool.watch` DNS to Cloudflare with the proxy on, GitHub Pages remaining the origin. A Worker on routes `aitool.watch/api/*`, `/agents.json`, `/llms.txt`, `/mcp.json` and `/index.xml` passes the request through and, in `ctx.waitUntil`, posts one event to PostHog with only `path`, `status` and a user-agent class (`gptbot`, `claudebot`, `perplexitybot`, `googlebot`, `bingbot`, `other-bot`, `browser`, `script`), plus `$process_person_profile: false` and `$geoip_disable: true`. No IP, no query string, no full user-agent string. A fixed `distinct_id` such as `aitw-edge` keeps it aggregate. This counts AI-crawler and agent reads, the audience-2 signal the year-end review is missing. Cost: free Workers tier (100,000 requests a day) covers current traffic. Risk: a DNS migration for a site in maintenance, and a second moving part.
2. Cloudflare proxy with its built-in traffic analytics only. Same DNS move, no Worker. Gives aggregate requests, top paths and bot-versus-human split in the Cloudflare dashboard, with no data leaving Cloudflare. Coarser and short retention on the free plan, but zero code.
3. Do nothing at the edge and rely on indirect signals below.

Indirect signals that need no infrastructure change:

- npm download counts for the `ai-tool-watch` package, once it is published. As of 2026-10-11 the npm and MCP Registry publication is prepared but not authorized (`INTENT.md` changelog, 2026-10-03), so there is nothing to count yet. After publication: `https://api.npmjs.org/downloads/point/last-week/ai-tool-watch`. Downloads include CI and mirrors, so read the trend, not the absolute number.
- GitHub repository traffic (clones, views, referrers): available for 14 days at a time, useful only as a weak MCP-install proxy.
- Google Search Console for the 125 bridge pages (`/can/`, `/compare/`, `/best-for/`, `/changes/`): impressions, clicks and queries per page. Verifying the property needs a DNS TXT record or the HTML file method; the file method fits the build (`docs/` output). Search Console reports aggregates only. This also closes the "Bridge page measurement" roadmap item.

## Malformed paths

PostHog showed hits on `/)` and `/changes/)`.

- `/)`: `llms.txt` asked for attribution as `"Data from AI Tool Watch (https://aitool.watch/)"`. Agents and writers copying that string produce a bare URL followed by `)`, which most autolinkers include in the link. Fixed 2026-10-11: the line now reads `"Data from AI Tool Watch, https://aitool.watch/"`.
- `/changes/)`: no source in this repository or any other repository under `~/Git`. Most likely an external post (newsletter, LinkedIn, or forum) that wrapped the bare URL in parentheses. Search the published posts for `aitool.watch/changes/)` and fix the source where possible.
- Safety net: `404.html` strips trailing `)`, `>`, `.`, `,`, `;`, `:` and quotes (raw or percent-encoded) from the path and redirects to the clean URL, so both paths now land on real pages.
