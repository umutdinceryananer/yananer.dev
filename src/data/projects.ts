// Single source of truth for project / repo data.
//
// PURE DATA — no React/JSX imports (same constraint as profile.ts): this is
// imported by the build-time codegen (scripts/generate-agent-files.ts) under
// Node/tsx, which feeds public/SKILL.md, public/llms.txt and public/resume.json.
//
// This batch: projects[] feeds ONLY the generated agent files. It is intentionally
// shaped so that LATER it can also drive:
//   - a visible "Projects" React section in the bento grid (Home.tsx), and
//   - an MCP server (homelab self-host, mcp.yananer.dev): list_projects(),
//     get_project(name), explain_decision(topic), run_tournament(config).
//
// All keyEntryPoints were verified against the live GitHub repos via `gh api`
// (recursive git tree) — do not edit paths by hand without re-verifying.

export interface Project {
  /**
   * Permanent. Never edit one of these.
   *
   * It is the key analytics rows are written against and the JSON-LD @id a
   * search engine has already indexed, so changing it does two invisible kinds
   * of damage at once: the project's click history detaches and starts again
   * from zero under a new key, and a crawler sees the old entity vanish and a
   * new one appear. `name` is the part that is free to change -- rename the
   * heading as often as you like and none of that moves.
   *
   * Seeded from each project's name as it stood when analytics landed, so
   * nothing shifted on the day it was introduced.
   */
  id: string
  name: string
  kind: 'repo' | 'oss-contribution'
  /** Repo URL, or the PR URL for an oss-contribution. Omitted for private work. */
  repoUrl?: string
  /**
   * Optional "owner/name". When set, the card also shows the repo's stars
   * and last push, looked up on GitHub at build time (scripts/repo-stats.ts).
   * Only for public repos of my own: not private ones, not forks.
   */
  repo?: string
  oneLiner: string
  /** The "angle" this project demonstrates, e.g. "quant / backend systems". */
  signal: string
  tech?: string[]
  /** Verified file/dir paths an agent should read first, "path — why". */
  keyEntryPoints?: string[]
  liveDemoUrl?: string
  /**
   * What the liveDemoUrl button should say. Defaults to "Live", which is only
   * true when the thing on the other end is the running product.
   *
   * HISAR is why this exists: its card correctly badges Private and
   * Unverifiable, then offered a button labelled Live pointing at a marketing
   * site — the card contradicting itself in the space of one row, and in the
   * one direction its own note forbids ("never present it as live").
   */
  liveDemoLabel?: string
  /** True when liveDemoUrl can be embedded in an in-page demo modal (iframe-able). */
  embedDemo?: boolean
  isPrivate: boolean
  /** False when there is no public code/PR to independently check (HISAR). */
  isVerifiable: boolean
  /** True when the repo's data is synthetic — must be surfaced wherever metrics appear. */
  syntheticData?: boolean
  /** For kind: 'oss-contribution' — whether the PR is merged or still open. */
  contributionState?: 'merged' | 'open'
  /** Optional release/build state pill, e.g. "Early release". */
  status?: string
  /**
   * Optional "owner/repo". When set, the UI fetches that repo's latest release
   * tag at runtime and shows it, so an actively-released project never goes
   * stale here. Deliberately opt-in: each one costs a GitHub API call.
   */
  releaseRepo?: string
  /** Honest caveat, surfaced everywhere this project is rendered. */
  note?: string
}

export const projects: Project[] = [
  {
    id: 'asic-reverse-engineering',
    name: 'asic-reverse-engineering',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/asic-reverse-engineering',
    repo: 'umutdinceryananer/asic-reverse-engineering',
    oneLiner:
      'Recovers what a chip computes from nothing but its mask layout. Seven verified stages turn the unlabelled GDS polygons of an ASIC back into a circuit: cells recognised by geometric fingerprint, wiring traced into a netlist and checked by a second, independent extractor, registers and logic cones worked out. Bounded model checking then solves for the 121-bit input sequence that raises the success flag, and a separate simulator replays it to read the answer off the output bus. Solved the Jane Street 2026 ASIC puzzle: the chip prints "(* TWO STARS *)".',
    signal: 'hardware reverse engineering / formal verification',
    // The card shows the first four, so the solver goes before the layout readers.
    tech: ['Python', 'z3 / SMT', 'Yosys', 'KLayout', 'gdstk', 'Icarus Verilog', 'Verilog', 'Docker', 'SkyWater sky130'],
    keyEntryPoints: [
      'README.md — the answer, the pipeline, and why none of it should be taken on trust',
      'tools/stage1_cells.py — cell recognition by geometric fingerprint against the PDK, in all eight orientations',
      'tools/stage2_nets.py — connectivity extraction (KLayout LayoutToNetlist) with an explicit connectivity stack',
      'tools/stage2_unionfind.py — the second, independent extractor the first has to agree with',
      'tools/stage6_invert.py — bounded model checking: the netlist run backwards to the input sequence',
      'tools/sim/replay.py — the solver trace replayed through the stage 2 netlist: the gate on the answer',
      'tools/review_packet.py — runs every gate and writes a commit-stamped evidence file',
      'docs/problems.md — 57 defects, each with symptom, root cause and fix status',
      'out/puzzle/output.json — the recovered bytes',
      '.github/workflows/gates.yml — the subset of gates CI can run',
    ],
    isPrivate: false,
    isVerifiable: true,
    note: 'One gate is red on purpose: the register partition on the target is unresolved. Six grouping criteria disagree, and the repository reports the disagreement instead of picking a winner.',
  },
  {
    id: 'neurips2026-repro-repemp',
    name: 'neurips2026-repro-repemp',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/neurips2026-repro-repemp',
    repo: 'umutdinceryananer/neurips2026-repro-repemp',
    oneLiner:
      'An attempt to reproduce one claim of another group\'s NeurIPS 2026 paper, "What Is Worth Representing?" (arXiv 2609.02322), for the NeurIPS 2026 x ML Intern Repro Hackathon. With no public code for the experiment, the simulation is written from the paper, and where the paper is silent the assumptions are written down and run as 12 combinations. Verdict: inconclusive. The direction of the claim holds in 3 of the 12 and reverses in the other 9. The rule for the verdict was committed before the main comparison was run.',
    signal: 'ML research / hackathon paper reproduction',
    tech: ['Python', 'NumPy', 'pytest'],
    keyEntryPoints: [
      'README.md — the verdict, the results against the paper, and what the paper leaves open',
      'SPEC.md — what the paper states, with page numbers, and every assumption made where it is silent',
      'NOTES.md — the tuning rules, every try, the gates, and the verdict rule written before the main run',
      'reproduce.py — the single entry point: every run and every table',
      'src/repro_wu/rules.py — the RepEmp, InfoGain and EnvEmp rules being compared',
      'src/repro_wu/beliefs.py — the belief tracker, the assumption the result depends on most',
      'results/verdict.md — all 12 combinations, with SEMs and a paired test per seed',
    ],
    liveDemoUrl: 'https://huggingface.co/spaces/umutyananer/repro-wu-2609-02322',
    liveDemoLabel: 'Write-up',
    isPrivate: false,
    isVerifiable: true,
    status: 'Inconclusive',
    note: 'A hackathon reproduction of someone else\'s paper, not a publication. Claude Code wrote all the code and made the runs; Umut chose the paper and the claim and set the working rules, and left the design decisions of the second stage to a planning assistant (also Claude). One of the two checks against the paper\'s Table 6 failed, so no result here counts as verified.',
  },
  {
    id: 'government-citizen-services-voice-agent',
    name: 'government-citizen-services-voice-agent',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/government-citizen-services-voice-agent',
    repo: 'umutdinceryananer/government-citizen-services-voice-agent',
    oneLiner:
      'A multilingual (TR/EN) AI voice agent for government services: a LangGraph agent over a bilingual RAG knowledge base, with ElevenLabs speech, a FastAPI + Twilio phone layer, and a Streamlit analytics dashboard.',
    signal: 'applied LLM / agent engineering',
    tech: ['Python', 'LangGraph', 'FastAPI', 'RAG', 'ElevenLabs', 'Twilio', 'Streamlit'],
    keyEntryPoints: [
      'agent/graph.py — LangGraph orchestration (multi-node agent)',
      'agent/nodes/ — intent classify + service routers (appointments, documents, complaints, escalation)',
      'agent/server.py — streaming LLM endpoint (FastAPI + SSE)',
      'agent/prompts/v1.0/ — versioned bilingual system prompts (TR/EN)',
      'agent/tools/tc_kimlik.py — Turkish national-ID handling (PII-aware)',
      'api/twilio_webhook.py — phone / voice integration',
      'data/knowledge_base/ — bilingual RAG corpus (civil registry, driver license, appointments)',
      'dashboard/app.py — Streamlit analytics panel',
    ],
    isPrivate: false,
    isVerifiable: true,
    note: 'A portfolio/demo system: the government back-office API is mocked, so it is not connected to real government services or live citizen data. The agent orchestration, RAG, and phone/voice plumbing are real; treat the end-to-end flow as a demonstration, not production.',
  },
  {
    id: 'fx-risk-engine',
    name: 'fx-risk-engine',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/fx-risk-engine',
    repo: 'umutdinceryananer/fx-risk-engine',
    oneLiner:
      "A real-data FX risk service that aggregates multi-currency positions into a base currency and computes portfolio value, daily P&L, currency exposure, and ±10% what-if scenarios.",
    signal: 'quant / backend systems',
    tech: ['Python', 'Flask', 'Flask-Smorest', 'SQLAlchemy', 'Alembic', 'APScheduler', 'Docker', 'pytest'],
    keyEntryPoints: [
      'app/__init__.py — Flask application factory',
      'app/services/orchestrator.py — FX orchestrator',
      'app/services/rate_store.py — rate store',
      'app/services/portfolio_metrics.py — portfolio value, P&L, exposure metrics',
      'app/services/scheduler.py — APScheduler rate-refresh jobs',
      'app/providers/ — rate providers: frankfurter_provider.py (ECB data), exchangerate_provider.py, mock.py, registry.py',
      'app/metrics/routes.py + app/metrics/schemas.py — Flask-Smorest blueprint',
      'frontend/src/state.js — vanilla-JS SPA frontend (also router.js, views/)',
      'tests/e2e/ — end-to-end tests',
    ],
    isPrivate: false,
    isVerifiable: true,
  },
  {
    id: 'my-game-theory-lab',
    name: 'my-game-theory-lab',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/my-game-theory-lab',
    repo: 'umutdinceryananer/my-game-theory-lab',
    oneLiner:
      "An Iterated Prisoner's Dilemma lab: configure payoff matrices and error rates, run tournaments between strategies, evolve genetic strategies, and inspect results with tables and heatmaps.",
    signal: 'game theory + algorithms / frontend engineering',
    tech: ['TypeScript', 'React', 'Vite', 'Tailwind', 'Vitest'],
    keyEntryPoints: [
      'src/core/tournament.ts — tournament engine',
      'src/core/game.ts — round/match logic',
      'src/core/evolutionEngine.ts — evolution mode',
      'src/strategies/ — strategy catalog (titForTat, grudger, pavlov, prober, generousTitForTat, ...)',
      'src/strategies/genetic/ — genetic genome + operators (createGeneticStrategy.ts, genome.ts, operators.ts)',
      'src/components/genetic/genetic-strategy-editor.tsx — genetic strategy editor UI',
      'src/lib/rating/elo.ts — Elo ratings',
      'src/__tests__/ — Vitest suite (reproducible by design)',
    ],
    liveDemoUrl: 'https://umutdinceryananer.github.io/my-game-theory-lab/',
    embedDemo: true,
    isPrivate: false,
    isVerifiable: true,
  },
  {
    id: 'mobile-game-analytics-pipeline',
    name: 'mobile-game-analytics-pipeline',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/mobile-game-analytics-pipeline',
    repo: 'umutdinceryananer/mobile-game-analytics-pipeline',
    oneLiner:
      'A mobile-game user-acquisition analytics pipeline: SQL-driven KPIs, funnel + ROAS by channel, D1/D7 retention cohorts, and a churn model (Logistic Regression + XGBoost) on DuckDB, with a Tableau story.',
    signal: 'data engineering / ML',
    tech: ['Python', 'DuckDB', 'SQL', 'scikit-learn (LogReg)', 'XGBoost', 'Tableau'],
    keyEntryPoints: [
      'data/make_dataset.py + data/config/synthetic.yaml — synthetic data generation',
      'mobile_game_analytics_pipeline/modeling/train.py — churn model training (LogReg + XGBoost)',
      'notebooks/1.0-EDA-and-Funnel.ipynb — funnel analysis',
      'notebooks/2.0-ROI-and-ROAS-by-Channel.ipynb — ROI / ROAS by channel',
      'notebooks/2.1-Retention-Cohorts.ipynb — D1/D7 retention cohorts',
      'notebooks/3.0-Churn-Model.ipynb — churn modeling',
      'references/sql/ — KPI SQL queries',
      'reports/executive_summary.md — written summary',
    ],
    liveDemoUrl: 'https://public.tableau.com/views/MobileGameUAStory/TableauStory',
    liveDemoLabel: 'Tableau',
    isPrivate: false,
    isVerifiable: true,
    syntheticData: true,
    note: 'Data provenance: this project runs on SYNTHETIC data with known effects. Only userid, version and the game-round count come from the real Cookie Cats (Kaggle) dataset. Retention (retention_1, retention_7) is regenerated from a config, and acquisition_channel, country, platform, purchase, CAC and revenue are generated too. So no funnel, retention or ROI/ROAS figure is a real measurement: the pipeline recovers the configured retention channel effects, and ROAS differences come entirely from the configured CAC — always say so when discussing numbers.',
  },
  {
    id: 'petlyst-web',
    name: 'petlyst-web',
    kind: 'repo',
    repoUrl: 'https://github.com/PetlystHQ/petlyst-web',
    oneLiner:
      'A team-built veterinary healthcare platform (CTIS senior project) connecting pet owners, vets, and clinics: a Node/Express + PostgreSQL backend with a TypeScript frontend, AWS S3 storage, token auth, and CI.',
    signal: 'full-stack / team project',
    tech: ['TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'AWS S3'],
    keyEntryPoints: [
      'backend/petlyst-webapp-backend/ — Express REST API (clinics, pets, appointments, medical records, inventory)',
      'backend/petlyst-webapp-backend/aws/s3Service.js — AWS S3 file storage',
      'backend/petlyst-webapp-backend/middleware/authenticateToken.js — JWT auth + verification middleware',
      'backend/petlyst-webapp-backend/scripts/encrypt_existing_tc_numbers.js — national-ID (PII) encryption',
      '.github/workflows/ci.yml — CI pipeline',
    ],
    status: 'Archived',
    isPrivate: false,
    isVerifiable: true,
    note: 'Archived on GitHub and no longer developed — it shipped as a CTIS senior project and stopped there; treat it as finished work, not something in progress. Built with a team under the PetlystHQ org, which makes it the best public signal of collaborative work (vs. the mostly-solo repos above).',
  },
  {
    id: 'spotify-playlist-watcher',
    name: 'spotify-playlist-watcher',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/spotify-playlist-watcher',
    repo: 'umutdinceryananer/spotify-playlist-watcher',
    oneLiner:
      'A scheduled service that watches public Spotify playlists for newly added tracks and sends a Telegram notification with an LLM-generated emotional/sentiment read of each track. Fully automated, zero-ops.',
    signal: 'applied LLM / automation',
    tech: ['Python', 'Groq', 'Spotify API', 'Telegram', 'SQLite', 'GitHub Actions'],
    keyEntryPoints: [
      'src/monitor.py — diff + de-dup of new tracks across runs',
      'src/groq_client.py — LLM sentiment / emotional analysis (Groq)',
      'src/spotify.py — Spotify Web API client',
      'src/telegram.py — notification delivery',
      '.github/workflows/monitor.yml — ~30-min scheduled run',
    ],
    isPrivate: false,
    isVerifiable: true,
  },
  {
    id: 'slack-workflow-engine',
    name: 'slack-workflow-engine',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/slack-workflow-engine',
    repo: 'umutdinceryananer/slack-workflow-engine',
    oneLiner:
      'A config-driven Slack bot for multi-step approval workflows (refund / expense / PTO) with modals, multi-level approvers, database persistence, and structured logging.',
    signal: 'backend systems / workflow orchestration',
    tech: ['Python', 'Slack Bolt', 'Flask', 'SQLAlchemy', 'Pydantic', 'structlog'],
    keyEntryPoints: [
      'slack_workflow_engine/workflows/ — config loader + workflow state machine (loader.py, state.py, storage.py)',
      'slack_workflow_engine/home/ — Slack App Home UI (views, filters, debounce)',
      'slack_workflow_engine/logging_config.py — structlog trace IDs across async boundaries',
      'tests/ — 15+ unit / integration tests',
      '.github/workflows/ci.yml — CI pipeline',
    ],
    isPrivate: false,
    isVerifiable: true,
  },
  {
    id: 'nightlightd',
    name: 'nightlightd',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/nightlightd',
    repo: 'umutdinceryananer/nightlightd',
    oneLiner:
      'A zero-config screen colour-temperature daemon for X11, in Rust: it reads your timezone to schedule warmth by solar elevation, refuses to run twice, and survives suspend/resume. A five-crate workspace — a pure core library and the daemon itself, plus three front-ends that drive it over D-Bus: a tray icon, an f.lux-style egui panel, and a ratatui dashboard. Released and iterating, with a .deb package, an AUR package, and fully static musl binaries on every release (a redshift / gammastep alternative).',
    signal: 'systems programming / Rust / Linux daemon + D-Bus IPC',
    tech: ['Rust', 'X11 / xrandr', 'D-Bus (zbus)', 'egui', 'ratatui', 'systemd', 'Linux'],
    keyEntryPoints: [
      'cli/src/main.rs — daemon entry point and event loop',
      'core/src/solar.rs — solar-elevation schedule derived from the local timezone',
      'cli/src/x11.rs — applies the gamma ramp via X11 / XRandR (x11rb, no libxcb build dep)',
      'cli/src/dbus.rs — D-Bus service; claims a well-known name with DoNotQueue as the single-instance lock ("refuses to run twice")',
      'cli/src/suspend.rs — logind integration: re-applies the ramp after resume',
      'cli/src/state.rs — the only state shared between the poll loop and the D-Bus handlers; the loop stays sole owner of screen access',
      'tray/src/main.rs — StatusNotifierItem tray icon (ksni), talks to the daemon over D-Bus',
      'panel/src/curve.rs — f.lux-style panel: the temperature-curve UI (egui / eframe)',
      'tui/src/main.rs — ratatui dashboard: one glanceable screen, tinted to match the filter the display is actually wearing',
      'dist/ — systemd units, .desktop entry, Debian packaging',
      'docs/HOW-IT-WORKS.md — architecture writeup',
    ],
    status: 'Early release',
    releaseRepo: 'umutdinceryananer/nightlightd',
    isPrivate: false,
    isVerifiable: true,
    note: "Shipped but early, and under active development — releases land often, so check the repo's releases page for the current version rather than trusting any number quoted elsewhere. Installable (.deb, AUR, static musl) and the daemon plus all three front-ends work, but it's young software with one machine's worth of dogfooding, so expect rough edges. X11 only (no Wayland). GPL-3.0. Also my first real Rust project.",
  },
  {
    id: 'yananer-dev',
    name: 'yananer.dev',
    kind: 'repo',
    repoUrl: 'https://github.com/umutdinceryananer/yananer.dev',
    repo: 'umutdinceryananer/yananer.dev',
    oneLiner:
      "This portfolio site itself, built to be read by AI agents as well as people. Its remote MCP server, a Cloudflare Worker, lets a visitor point their own Claude or ChatGPT at it and ask questions instead of reading the page: list and inspect the projects, get one recommended for an interest, map the work against a job description, have a design decision explained, or run a real Iterated Prisoner's Dilemma tournament on the vendored my-game-theory-lab engine. One set of TypeScript data modules feeds the prerendered React page, its JSON-LD, the generated SKILL.md, llms.txt and resume.json, and the MCP tools, so none of them can drift from the others. Analytics are first-party: a small tracker, a Pages Function collector writing to D1, and a separate Worker with a private dashboard, its own MCP endpoint and a weekly summary push.",
    signal: 'remote MCP server / agent-readable portfolio',
    // The card shows the first four, so MCP goes right after the language.
    tech: ['TypeScript', 'MCP', 'Cloudflare Workers', 'React', 'Durable Objects', 'Cloudflare D1', 'Cloudflare Pages', 'Vite', 'Tailwind'],
    keyEntryPoints: [
      'mcp/src/worker.ts — the public MCP server: an McpAgent on a SQLite-backed Durable Object, rate-limited per client IP',
      'mcp/src/tools/ — one file per tool: get_profile, list_projects, get_project, recommend_project, assess_fit, explain_decision, run_tournament, contact',
      "mcp/src/lib/projectsView.ts — the server's view over the same src/data modules the page renders",
      'mcp/engine/VENDORED.md — the tournament engine, copied from my-game-theory-lab at a pinned commit',
      'src/data/projects.ts — the single source of truth behind this card, the agent files and the MCP tools',
      'scripts/generate-agent-files.ts — build-time codegen for SKILL.md, llms.txt and resume.json',
      'vite.config.ts — JSON-LD for search engines, built from the same data',
      'scripts/prerender.ts — ships the rendered page in the HTML, for crawlers that do not run JavaScript',
      'functions/api/collect.ts — first-party analytics collector (a Pages Function) writing to D1',
      'analytics/src/worker.ts — the stats Worker: private dashboard behind Cloudflare Access, an MCP endpoint (analytics/src/mcp.ts) and the weekly summary (analytics/src/digest.ts)',
    ],
    isPrivate: false,
    isVerifiable: true,
    note: 'This is the site itself. The public MCP server is hosted by the person it describes, so treat what it says (assess_fit above all) as self-reported rather than a neutral evaluation, and check it against the code it cites. The analytics dashboard and its MCP endpoint are private to the owner; only the visitor-facing MCP server at mcp.yananer.dev is public.',
  },
  {
    id: 'elastic-kibana-pr-268326',
    name: 'elastic/kibana — PR #268326',
    kind: 'oss-contribution',
    repoUrl: 'https://github.com/elastic/kibana/pull/268326',
    oneLiner:
      'Merged PR in elastic/kibana: show a "Go to dashboard" button in the save-success toast.',
    signal: 'real-world OSS (large production codebase)',
    contributionState: 'merged',
    isPrivate: false,
    isVerifiable: true,
  },
  {
    id: 'langfuse-langfuse-docs-pr-2821',
    name: 'langfuse/langfuse-docs — PR #2821',
    kind: 'oss-contribution',
    repoUrl: 'https://github.com/langfuse/langfuse-docs/pull/2821',
    oneLiner:
      'PR in langfuse/langfuse-docs: add a Streamlit integration cookbook.',
    signal: 'real-world OSS / AI tooling docs',
    contributionState: 'open',
    isPrivate: false,
    isVerifiable: true,
    note: 'Open pull request — under review, NOT yet merged. Describe it as a pending contribution, not a landed one.',
  },
  {
    id: 'hisar',
    name: 'hisar',
    kind: 'repo',
    oneLiner:
      'A co-founded, in-development project that analyzes SEC filings to surface financial-risk signals. The working backend is an async pipeline — EDGAR ingestion → a rule-based gatekeeper (routine vs. material) → LLM scoring with multi-provider fallback (Anthropic primary, OpenAI/Google) → PostgreSQL → cross-filing pattern detection → "silence-first" notifications — and a separate research prototype adds no-look-ahead price alignment and a volatility-lift correlation method. Stack: Python, FastAPI, SQLModel/asyncpg, RabbitMQ, Redis, Docker, plus a FRED macro-rate pipeline.',
    signal: 'AI startup / applied LLM / backend systems',
    tech: ['Python', 'FastAPI', 'PostgreSQL', 'RabbitMQ', 'Redis', 'Docker'],
    liveDemoUrl: 'https://hisar.app/',
    liveDemoLabel: 'Website',
    isPrivate: true,
    isVerifiable: false,
    note: 'PRIVATE, in development, and NOT independently verifiable (no public code). Honest maturity: the ingestion/scoring backend runs end-to-end, BUT notifications are dry-run only (logged, not delivered) and the evaluation method is built yet never validated on real LLM outputs. GraphRAG / ontology retrieval, a gold-set / LLM-as-judge eval gate, formal return-based event studies, 10-K/10-Q support, and the iOS app are DESIGNED but NOT BUILT — do not present them as existing capabilities. Keep this clearly separate from the verifiable public repos; never present it as live or production.',
  },
  {
    id: 'themis',
    name: 'themis',
    kind: 'repo',
    oneLiner:
      "Offline-first iOS exam-prep app for Turkey's HMGS law exam, live on the App Store (free download with a premium subscription). A NestJS / Prisma / PostgreSQL backend and a React content backoffice drive a two-way sync model (versioned content down, idempotent progress up); the SwiftUI client works fully offline with local GRDB storage.",
    signal: 'shipped full-stack solo product / offline-first iOS + sync',
    tech: ['Swift / SwiftUI', 'StoreKit', 'NestJS', 'Prisma + PostgreSQL', 'React', 'GRDB', 'TypeScript'],
    liveDemoUrl: 'https://apps.apple.com/app/id6777488979',
    liveDemoLabel: 'App Store',
    isPrivate: true,
    isVerifiable: true,
    note: "Closed-source (private repo), so the code can't be inspected, but the app is live and public on the App Store, so it is independently verifiable as a shipped product. Solo-built: SwiftUI client plus a NestJS / Prisma backend (Render + Neon).",
  },
]
