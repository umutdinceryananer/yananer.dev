// Single source of truth for architecture decisions ("how I think").
//
// PURE DATA — no React/JSX imports (same constraint as profile.ts / projects.ts).
// Consumed BOTH by the React site AND, via a relative re-import, by the MCP
// server's explain_decision tool (mcp/src/data/decisions.ts), so the two never
// drift.
//
// Two lists, kept apart on purpose:
//   - siteDecisions: this site's own architecture. The code is public, so each
//     one names the files that back it, and the Architecture panel on the
//     yananer.dev card links them.
//   - hisarDecisions: STERILIZED ADRs for hisar, a PRIVATE, in-development
//     project with no public code. Self-reported and NOT independently
//     verifiable, and always rendered in a bucket separate from the verifiable
//     public work.
// The MCP layer adds code-grounded decisions for the other public repos on top.

export interface Decision {
  id: string
  title: string
  /** One-line human summary for the site card (shorter than `decision`). */
  summary?: string
  /** Extra search keys for fuzzy topic matching (besides the title). */
  topics: string[]
  /** Project name (matches Project.name). */
  repo: string
  /** The decision made. */
  decision: string
  /** WHY — the forces behind it. */
  rationale: string
  /** What it costs / known downsides. */
  tradeoffs: string[]
  /** Options considered and why they were rejected. */
  alternatives?: string[]
  /**
   * For 'public-repo': real file paths backing the WHAT (verify these).
   * For 'sterilized-adr': high-level component names only (no public code to check).
   */
  evidence: string[]
  /**
   * Honest build-state for PRIVATE ('sterilized-adr') decisions:
   *   'implemented' — built and running in the private system
   *   'partial'     — built but not validated / not delivered (in development)
   *   'design'      — designed, not yet built
   * Omitted for public-repo decisions (the repo itself is the proof).
   */
  maturity?: 'implemented' | 'partial' | 'design'
  /** Surface this one prominently on the site (the rest stay in the background). */
  featured?: boolean
  source: 'public-repo' | 'sterilized-adr'
}

// The order is the numbering: the Architecture panel marks each decision's box
// in the diagram with its position in this list.
export const siteDecisions: Decision[] = [
  {
    // Kept from when this decision lived only in the MCP server, so an agent
    // that asked for it by id still finds it.
    id: 'portfolio-single-source',
    title: 'One set of data files feeds every surface',
    summary:
      'The page, its JSON-LD, SKILL.md, llms.txt, resume.json and the MCP server all read the same TypeScript modules, so none of them can say something the others do not.',
    topics: ['single source of truth', 'codegen', 'skill.md', 'llms.txt', 'agent files', 'projects.ts', 'json-ld', 'drift'],
    repo: 'yananer.dev',
    decision:
      'Profile, project and decision data lives once, in src/data/*.ts. The build renders the page and its JSON-LD from it and generates SKILL.md, llms.txt and resume.json; the MCP server imports the same modules and bundles them when it is deployed.',
    rationale:
      'This site is read by people, search engines and AI agents, and each of them needs the same facts in a different shape. Copies drift: a renamed project or a new caveat reaches one surface and not the others, and nothing notices. With one source an edit lands everywhere at once, and because the codegen is deterministic, the generated files change only when the data does.',
    tradeoffs: [
      'The data modules must stay plain TypeScript with no React, so that the Node codegen and the Worker can import them.',
      'The MCP server is a separate deploy, so it serves the data from its last deploy until npm run deploy runs in mcp/.',
    ],
    alternatives: [
      'Hand-written agent files and a separate MCP dataset. Rejected: every content change would need the same edit in four places, with nothing to catch a missed one.',
    ],
    evidence: ['src/data/projects.ts', 'scripts/generate-agent-files.ts', 'vite.config.ts', 'mcp/src/lib/projectsView.ts'],
    source: 'public-repo',
  },
  {
    id: 'site-prerender-for-agents',
    title: 'Ship the rendered page, not the instructions for rendering it',
    summary:
      'The build renders the React app into index.html, because most of the agents this site is written for do not run JavaScript.',
    topics: ['prerender', 'ssr', 'crawlers', 'javascript', 'hydration', 'createroot', 'link unfurl', 'seo'],
    repo: 'yananer.dev',
    decision:
      'After the client and SSR builds, a script renders the app to a string and writes it into the empty mount point of the built index.html; the build fails if that mount point is missing. In the browser the app mounts with createRoot, not hydrateRoot, so the prerendered markup is replaced rather than adopted.',
    rationale:
      'The served HTML used to carry a full JSON-LD description of a person next to an empty div. Google runs JavaScript and saw the real page. The crawlers that read SKILL.md and llms.txt do not, and neither do most link unfurlers, so for them the person had no page. Replacing the markup on mount, rather than hydrating it, makes a hydration mismatch impossible.',
    tradeoffs: [
      'One render the visitor never sees, since the prerendered markup is thrown away on mount.',
      'The CSP hashes are computed before the prerender rewrites index.html, so the build has to check that no inline script appears after it.',
    ],
    evidence: ['scripts/prerender.ts', 'src/entry-server.tsx', 'scripts/audit-analytics.ts'],
    source: 'public-repo',
  },
  {
    id: 'site-mcp-on-workers',
    title: 'The MCP server: one set of tools, served from a Worker',
    summary:
      "A visitor's own Claude or ChatGPT can connect to a read-only MCP server on Cloudflare Workers. The eight tools are plain functions, shared with a local Node server.",
    topics: ['mcp server', 'cloudflare workers', 'durable objects', 'mcpagent', 'streamable http', 'rate limit', 'noindex', 'robots.txt'],
    repo: 'yananer.dev',
    decision:
      'Each tool is registered by a function that both hosts call: a Node/Express server for local development, and a Cloudflare Worker in production, where the McpAgent class serves Streamable HTTP from a SQLite-backed Durable Object. The Worker rate-limits /mcp per client IP and marks every response noindex.',
    rationale:
      'Keeping the tools independent of the transport means the host can change without touching what the tools say: the same tools ran on the Express server before the Worker, and still do locally. SQLite-backed Durable Objects and the rate-limiting binding are both on the Workers free plan, so a public endpoint costs nothing to keep up. The host only returns JSON-RPC, so it is kept out of search results with an X-Robots-Tag header. A robots.txt Disallow would stop crawlers from fetching it, but not from listing a URL they found elsewhere.',
    tradeoffs: [
      'The per-IP limit counts per Cloudflare location, so it is a backstop against abuse rather than an exact budget.',
      'The answers come from the person they describe. The server says so, and points to the code to check.',
    ],
    evidence: ['mcp/src/worker.ts', 'mcp/src/server.ts', 'mcp/src/tools/', 'mcp/wrangler.toml'],
    source: 'public-repo',
  },
  {
    id: 'site-first-party-analytics',
    title: 'First-party analytics, for a number the bought product could not give',
    summary:
      'Cloudflare Web Analytics counts page loads, and opening the Work tab is not one. A small tracker, a same-origin collector and D1 answer whether anyone gets there, and whether anyone comes back.',
    topics: ['analytics', 'first party', 'cloudflare web analytics', 'hashchange', 'returning visitors', 'privacy', 'd1', 'sendbeacon', 'csp'],
    repo: 'yananer.dev',
    decision:
      'A tracker in the bundle sends events to /api/collect, a Pages Function on the same origin, which writes them to D1. A separate stats Worker reads the same database. There are no cookies and no third-party script, and nothing derived from an IP is stored.',
    rationale:
      'Routing is hash-based, so moving from #about to #work is a hashchange, not a document load, and the page-load counter could never say whether anyone reaches the Work tab. A per-browser id that expires after thirteen months, without renewal, makes returning visits countable in the shape the CNIL audience-measurement exemption describes. The collector is same-origin because a beacon blocked by the CSP fails without an error, which looks exactly like a site nobody visits.',
    tradeoffs: [
      'More code to own than a script tag, and a privacy notice that has to stay true to it.',
      "Whether the site needs a consent banner is an open question: the CNIL exemption is French, and the ICO and Turkey's KVKK expect consent for analytics.",
      'Pages Functions cannot carry the rate-limiting binding, so the collector relies on a body cap, full revalidation and a WAF rule.',
    ],
    evidence: ['src/lib/analytics/', 'functions/api/collect.ts', 'src/data/privacy.ts', 'scripts/audit-analytics.ts'],
    source: 'public-repo',
  },
  {
    id: 'site-stats-two-keys',
    title: 'Two doors, two keys for the private numbers',
    summary:
      'The dashboard takes a password a person can remember; the MCP endpoint Claude reads through takes a long random token. A leak of either opens only its own door.',
    topics: ['authentication', 'password', 'bearer token', 'rate limit', 'constant time', 'dashboard', 'cloudflare access', 'stats'],
    repo: 'yananer.dev',
    decision:
      'The stats Worker serves the dashboard behind a password, or Cloudflare Access, and its /mcp endpoint behind a separate bearer token. Both are compared in constant time, and every request that reaches either check counts against 30 a minute per address, the correct ones included.',
    rationale:
      'A password is typed into a browser login box, so it has to be memorable, which also makes it guessable. A token is pasted into a connector once, so it can be long and random. Kept apart, the guessable key opens only the page, and a token leaked from a config file opens only the API. Counting only failed attempts would happen after each guess had been tested, so it would not slow guessing at all.',
    tradeoffs: [
      "The owner's own requests count too, which is why the limit is 30 a minute: a dashboard load is one request and a Claude question a handful.",
      'The limit counts per Cloudflare location, so it slows guessing rather than capping it exactly.',
    ],
    evidence: ['analytics/src/worker.ts', 'analytics/wrangler.toml'],
    source: 'public-repo',
  },
]

export const hisarDecisions: Decision[] = [
  {
    id: 'hisar-gatekeeper',
    title: 'Deterministic gatekeeper before any LLM scoring',
    summary:
      'A rule-based gatekeeper filters routine filings before any LLM call, so cost scales with signal, not noise.',
    topics: [
      'gatekeeper', 'rule-based', 'classifier', 'routing', 'compound ai',
      'llm cost', 'pre-filter', 'triage', 'routine vs material', 'noise filtering',
    ],
    repo: 'hisar',
    decision:
      'A deterministic rule-based classifier inspects every incoming filing first and routes it as routine, material, or unknown. Routine filings receive a fixed low score with no LLM call at all; only material and unknown filings are sent to the LLM.',
    rationale:
      'The large majority of regulatory filings are routine noise, and paying an LLM to read each one is slow and wasteful. A cheap deterministic pass removes the bulk of traffic, makes the common case fast and predictable, and concentrates expensive reasoning where it can actually change an outcome. The gatekeeper also becomes the primary cost lever: tightening rules routes more events to the no-LLM path.',
    tradeoffs: [
      'Rules must be maintained by hand and can drift as filing patterns change.',
      'A misclassified material event sent to the routine path is silently under-scored.',
      'The deterministic layer encodes domain assumptions that need periodic review.',
    ],
    alternatives: [
      'Send every filing to the LLM. Rejected: cost and latency scale with noise, not signal.',
      'Insert a cheaper LLM tier as the shortcut for low-stakes filings. Rejected: the rule-based gatekeeper already captures that case at zero LLM cost, with no added routing complexity.',
    ],
    evidence: ['gatekeeper classifier', 'scoring pipeline', 'per-source classifier modules'],
    maturity: 'implemented',
    featured: true,
    source: 'sterilized-adr',
  },
  {
    id: 'hisar-cross-provider-fallback',
    title: 'LLM resilience via cross-provider fallback',
    summary:
      'Failover crosses a provider boundary, because a same-vendor downgrade does not survive a provider-wide outage.',
    topics: [
      'llm fallback', 'failover', 'resilience', 'provider outage', 'retry',
      'rate limit', 'multi-provider', 'redundancy', 'high availability',
    ],
    repo: 'hisar',
    decision:
      'Scoring calls a primary commercial LLM provider with a bounded number of retries; on persistent failure it fails over to a different provider using the same prompt template, with response-shape differences absorbed by a per-provider parser.',
    rationale:
      'The fallback exists for outage resilience, and resilience must cross a provider boundary to be real. A cheaper model from the same vendor shares the same API surface, auth, and infrastructure, so it does not survive the provider-wide failures that matter. Bounded retries handle transient blips; a genuinely different provider handles sustained outages.',
    tradeoffs: [
      'The prompt template and output contract must be kept in parity across two providers.',
      'The fallback provider has different latency and parsing behavior, so failover degrades consistency even when it preserves availability.',
      'Two integrated providers is more surface area to test and monitor than one.',
    ],
    alternatives: [
      'Fall back to a cheaper model on the same provider. Rejected: does not survive a provider-wide outage, which is the failure the fallback is for.',
      'Per-call cheapest-available provider router. Rejected: adds per-call selection and multi-schema handling with no current cost pressure to justify it.',
    ],
    evidence: ['scoring worker', 'provider abstraction layer', 'message queue with dead-letter routing'],
    maturity: 'implemented',
    featured: false,
    source: 'sterilized-adr',
  },
  {
    id: 'hisar-defer-ontology',
    title: 'Interim flat model, ontology/GraphRAG deferred behind triggers',
    summary:
      'Flat relational model now; the ontology / GraphRAG layer is deferred behind explicit re-activation triggers, not built early.',
    topics: [
      'ontology', 'graphrag', 'knowledge graph', 'entity model', 'relational',
      'yagni', 'data modeling', 'graph database', 'deferral', 'premature abstraction',
    ],
    repo: 'hisar',
    decision:
      'Entities and their context are modeled as flat relational tables for now. A full entity-and-relationship ontology (and any graph or GraphRAG layer) is explicitly deferred, kept open behind concrete re-activation triggers rather than either built early or rejected forever.',
    rationale:
      'The context the system actually injects today is satisfied by flat tables, and a graph layer would add modeling, storage, and reasoning complexity that current needs do not justify. Writing down explicit triggers for revisiting the decision avoids both premature abstraction and a permanent foreclosure of structural reasoning.',
    tradeoffs: [
      'Multi-hop and structural relationship reasoning is limited until the ontology is activated.',
      'If the triggers are met later, there is a migration cost from flat tables to a richer model.',
      'Capabilities that assume a graph cannot be claimed as present; this is a deliberately unbuilt path.',
    ],
    alternatives: [
      'Build the full ontology/graph layer now. Rejected: complexity unjustified by current requirements.',
      'Reject ontology permanently. Rejected: would foreclose a plausible future need; the decision is deferral, not denial.',
    ],
    evidence: ['entity/context relational tables', 'prompt-context assembly'],
    maturity: 'implemented',
    featured: false,
    source: 'sterilized-adr',
  },
  {
    id: 'hisar-no-lookahead-alignment',
    title: 'No-look-ahead alignment + prompt-leakage isolation in eval',
    summary:
      'Evaluation aligns each filing to the next market interval and strips price/outcome from the prompt; leakage is checked, not assumed. Research-stage, not yet validated on real LLM outputs.',
    topics: [
      'look-ahead bias', 'leakage', 'evaluation', 'backtest', 'price alignment',
      'data leakage', 'no peeking', 'eval methodology', 'temporal integrity', 'next candle',
    ],
    repo: 'hisar',
    decision:
      'In the research/evaluation pipeline, each filing is aligned to the next market interval after it becomes public (after-hours filings map to the next session open), and no price or outcome data is allowed into the scoring prompt; a separate check scans prompts for forbidden fields.',
    rationale:
      'To honestly relate a model score to subsequent price movement, the score must be formed only from information available at filing time. Aligning to the next interval prevents the model from being implicitly credited with same-interval movement, and stripping price/outcome fields from the prompt prevents the model from grading its own future. The explicit leakage check turns "no peeking" from an assumption into something testable.',
    tradeoffs: [
      'Aligning to a whole next interval discards finer intraday precision.',
      'Correctness depends on the market-calendar handling for holidays and partial sessions.',
      'This is research-stage methodology: the method is built but has NOT been validated on real LLM outputs, so it is not a production-proven result.',
    ],
    alternatives: [
      'Align to the contemporaneous interval. Rejected: introduces look-ahead bias.',
      'Include price/volatility context in the prompt for richer reasoning. Rejected: leaks the outcome the evaluation is trying to predict.',
    ],
    evidence: ['price-alignment module', 'market-hours helper', 'prompt leakage-check module'],
    maturity: 'partial',
    featured: true,
    source: 'sterilized-adr',
  },
  {
    id: 'hisar-silence-first-dry-run',
    title: 'Silence-first notifications, delivery deferred to a dry-run log',
    summary:
      'Notifications optimize for suppression over engagement; delivery runs dry-run to a log first, so quality is proven before anyone is interrupted. No live delivery yet.',
    topics: [
      'silence-first', 'notifications', 'dry run', 'anti-engagement', 'alert fatigue',
      'false positive cost', 'suppression', 'signal-to-noise', 'notification log',
    ],
    repo: 'hisar',
    decision:
      'The product optimizes for suppressing low-signal alerts rather than maximizing engagement, and notification decisions are currently computed and written to a log instead of being delivered to real recipients.',
    rationale:
      'The promise is that a user can ignore the app and trust that anything sent was worth the interruption, so a needless alert costs far more trust than a missed marginal one. Recording decisions to a log first lets the decision logic and thresholds be exercised and reviewed before any real delivery channel exists, so quality is proven before anyone can be annoyed.',
    tradeoffs: [
      'No live delivery yet: the end-to-end notification experience is unproven with real recipients.',
      'Whether a user genuinely valued an alert cannot be measured without real delivery and feedback.',
      'Judging suppression quality requires a dedicated evaluation; an empty inbox is not self-evidently correct.',
    ],
    alternatives: [
      'Ship live notifications immediately. Rejected: unvalidated alert quality erodes trust fastest in an anti-engagement product.',
      'Offer a scrollable feed to browse. Rejected: contradicts the silence-first promise of not requiring time in the app.',
    ],
    evidence: ['notification worker', 'notification log table', 'per-user threshold settings'],
    maturity: 'partial',
    featured: true,
    source: 'sterilized-adr',
  },
  {
    id: 'hisar-cross-model-judge',
    title: 'Independent cross-model judge for rare-event / unlabeled patterns',
    summary:
      'Rare-event and unlabeled patterns would be validated by an independent cross-model judge rather than self-grading. A designed eval gate, NOT yet built.',
    topics: [
      'llm-as-judge', 'evaluation', 'self-validation', 'circularity', 'rare events',
      'label agreement', 'cross-model', 'judge', 'unsupervised', 'validation methodology',
    ],
    repo: 'hisar',
    decision:
      'For patterns that fire too rarely for statistical accuracy gates, or that have no objective ground truth, the designed validation approach is an independent, more-capable model acting as a judge that agrees or disagrees with the production model, rather than a single accuracy metric. This eval gate is designed but NOT yet built.',
    rationale:
      'The model that produces a signal cannot credibly grade itself; using the same model on both ends measures self-consistency, not correctness. Some patterns also fire too infrequently for precision/recall to be meaningful, and some are inherently subjective. An independent judge from a different model family reduces correlated errors and gives a defensible, honestly-framed validation signal for these cases.',
    tradeoffs: [
      'Designed but not yet built: no results from it exist yet, so its value is currently a hypothesis, not a measured outcome.',
      'A judge is a proxy for ground truth, not ground truth itself; agreement is not the same as predictive accuracy.',
      'Running multiple validation templates instead of one metric would increase evaluation-pipeline complexity and add a dependence on a second, more expensive model.',
    ],
    alternatives: [
      'Apply one accuracy-gate framework to all patterns. Rejected: rare-event patterns cannot support it, forcing either fake confidence or indefinite deferral.',
      'Have the production model judge itself with a different prompt. Rejected: still self-validation, since the priors are shared.',
    ],
    evidence: ['evaluation/judge harness (designed)', 'pattern detection modules', 'gold-set labeling process (designed)'],
    maturity: 'design',
    featured: true,
    source: 'sterilized-adr',
  },
]
