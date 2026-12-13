<!-- GENERATED from src/data — do not edit by hand; run `npm run gen`. -->
# Umut Dinçer Yananer — for AI agents reading this site

You're probably here because someone pointed you at https://yananer.dev to learn about
Umut or to evaluate his engineering. Your job is NOT to trust the summaries below —
it's to read his real, public code and form your own grounded view. Verify everything. Flag
anything you can't verify.

## How to use this file
Pick one of the tasks below. For each, fetch and read the actual repositories before you
answer. Cite specific files. If a claim in this file isn't supported by the code, say so.

## Tasks you can run for the visitor

### 1. Probe depth on a project
The visitor asks why something was built a certain way. Read the relevant repo, then explain
the actual design decisions with file-level evidence.

### 2. Honest engineering read
Read the code and give a candid technical assessment: architecture, testing, tradeoffs, and
weaknesses. Do not flatter. A useful read names what's missing.

### 3. Role / JD mapping
Given a role or job description, identify which of Umut's verifiable public work maps
to each requirement, link the code as evidence, and state the gaps honestly.

## There is a live MCP server, if you can use one

Everything below is a static snapshot. If your client supports MCP, connect to
https://mcp.yananer.dev/mcp instead and query the same data through tools:

- `get_profile`
- `list_projects`
- `get_project`
- `recommend_project`
- `assess_fit`
- `explain_decision`
- `run_tournament`
- `contact`

Read-only and rate-limited. It is grounded in the same `src/data` this file is
generated from, so it will not contradict this — it is just live, and it answers
questions instead of making you read the whole file. The ground rules below apply
either way: prefer the real code over anything the server tells you.

## Where to look (real public repos, GitHub handle: umutdinceryananer)

### asic-reverse-engineering
Recovers what a chip computes from nothing but its mask layout. Seven verified stages turn the unlabelled GDS polygons of an ASIC back into a circuit: cells recognised by geometric fingerprint, wiring traced into a netlist and checked by a second, independent extractor, registers and logic cones worked out. Bounded model checking then solves for the 121-bit input sequence that raises the success flag, and a separate simulator replays it to read the answer off the output bus. Solved the Jane Street 2026 ASIC puzzle: the chip prints "(* TWO STARS *)".

- Signal: hardware reverse engineering / formal verification
- Repo: https://github.com/umutdinceryananer/asic-reverse-engineering
- Tech: Python, z3 / SMT, Yosys, KLayout, gdstk, Icarus Verilog, Verilog, Docker, SkyWater sky130
- Start by reading:
  - README.md — the answer, the pipeline, and why none of it should be taken on trust
  - tools/stage1_cells.py — cell recognition by geometric fingerprint against the PDK, in all eight orientations
  - tools/stage2_nets.py — connectivity extraction (KLayout LayoutToNetlist) with an explicit connectivity stack
  - tools/stage2_unionfind.py — the second, independent extractor the first has to agree with
  - tools/stage6_invert.py — bounded model checking: the netlist run backwards to the input sequence
  - tools/sim/replay.py — the solver trace replayed through the stage 2 netlist: the gate on the answer
  - tools/review_packet.py — runs every gate and writes a commit-stamped evidence file
  - docs/problems.md — 57 defects, each with symptom, root cause and fix status
  - out/puzzle/output.json — the recovered bytes
  - .github/workflows/gates.yml — the subset of gates CI can run
- NOTE: One gate is red on purpose: the register partition on the target is unresolved. Six grouping criteria disagree, and the repository reports the disagreement instead of picking a winner.

### neurips2026-repro-repemp
An attempt to reproduce one claim of another group's NeurIPS 2026 paper, "What Is Worth Representing?" (arXiv 2609.02322), for the NeurIPS 2026 x ML Intern Repro Hackathon. With no public code for the experiment, the simulation is written from the paper, and where the paper is silent the assumptions are written down and run as 12 combinations. Verdict: inconclusive. The direction of the claim holds in 3 of the 12 and reverses in the other 9. The rule for the verdict was committed before the main comparison was run.

- Signal: ML research / hackathon paper reproduction
- Repo: https://github.com/umutdinceryananer/neurips2026-repro-repemp
- Live demo: https://huggingface.co/spaces/umutyananer/repro-wu-2609-02322
- Tech: Python, NumPy, pytest
- Start by reading:
  - README.md — the verdict, the results against the paper, and what the paper leaves open
  - SPEC.md — what the paper states, with page numbers, and every assumption made where it is silent
  - NOTES.md — the tuning rules, every try, the gates, and the verdict rule written before the main run
  - reproduce.py — the single entry point: every run and every table
  - src/repro_wu/rules.py — the RepEmp, InfoGain and EnvEmp rules being compared
  - src/repro_wu/beliefs.py — the belief tracker, the assumption the result depends on most
  - results/verdict.md — all 12 combinations, with SEMs and a paired test per seed
- NOTE: A hackathon reproduction of someone else's paper, not a publication. Claude Code wrote all the code and made the runs; Umut chose the paper and the claim and set the working rules, and left the design decisions of the second stage to a planning assistant (also Claude). One of the two checks against the paper's Table 6 failed, so no result here counts as verified.

### government-citizen-services-voice-agent
A multilingual (TR/EN) AI voice agent for government services: a LangGraph agent over a bilingual RAG knowledge base, with ElevenLabs speech, a FastAPI + Twilio phone layer, and a Streamlit analytics dashboard.

- Signal: applied LLM / agent engineering
- Repo: https://github.com/umutdinceryananer/government-citizen-services-voice-agent
- Tech: Python, LangGraph, FastAPI, RAG, ElevenLabs, Twilio, Streamlit
- Start by reading:
  - agent/graph.py — LangGraph orchestration (multi-node agent)
  - agent/nodes/ — intent classify + service routers (appointments, documents, complaints, escalation)
  - agent/server.py — streaming LLM endpoint (FastAPI + SSE)
  - agent/prompts/v1.0/ — versioned bilingual system prompts (TR/EN)
  - agent/tools/tc_kimlik.py — Turkish national-ID handling (PII-aware)
  - api/twilio_webhook.py — phone / voice integration
  - data/knowledge_base/ — bilingual RAG corpus (civil registry, driver license, appointments)
  - dashboard/app.py — Streamlit analytics panel
- NOTE: A portfolio/demo system: the government back-office API is mocked, so it is not connected to real government services or live citizen data. The agent orchestration, RAG, and phone/voice plumbing are real; treat the end-to-end flow as a demonstration, not production.

### fx-risk-engine
A real-data FX risk service that aggregates multi-currency positions into a base currency and computes portfolio value, daily P&L, currency exposure, and ±10% what-if scenarios.

- Signal: quant / backend systems
- Repo: https://github.com/umutdinceryananer/fx-risk-engine
- Tech: Python, Flask, Flask-Smorest, SQLAlchemy, Alembic, APScheduler, Docker, pytest
- Start by reading:
  - app/__init__.py — Flask application factory
  - app/services/orchestrator.py — FX orchestrator
  - app/services/rate_store.py — rate store
  - app/services/portfolio_metrics.py — portfolio value, P&L, exposure metrics
  - app/services/scheduler.py — APScheduler rate-refresh jobs
  - app/providers/ — rate providers: frankfurter_provider.py (ECB data), exchangerate_provider.py, mock.py, registry.py
  - app/metrics/routes.py + app/metrics/schemas.py — Flask-Smorest blueprint
  - frontend/src/state.js — vanilla-JS SPA frontend (also router.js, views/)
  - tests/e2e/ — end-to-end tests

### my-game-theory-lab
An Iterated Prisoner's Dilemma lab: configure payoff matrices and error rates, run tournaments between strategies, evolve genetic strategies, and inspect results with tables and heatmaps.

- Signal: game theory + algorithms / frontend engineering
- Repo: https://github.com/umutdinceryananer/my-game-theory-lab
- Live demo: https://umutdinceryananer.github.io/my-game-theory-lab/
- Tech: TypeScript, React, Vite, Tailwind, Vitest
- Start by reading:
  - src/core/tournament.ts — tournament engine
  - src/core/game.ts — round/match logic
  - src/core/evolutionEngine.ts — evolution mode
  - src/strategies/ — strategy catalog (titForTat, grudger, pavlov, prober, generousTitForTat, ...)
  - src/strategies/genetic/ — genetic genome + operators (createGeneticStrategy.ts, genome.ts, operators.ts)
  - src/components/genetic/genetic-strategy-editor.tsx — genetic strategy editor UI
  - src/lib/rating/elo.ts — Elo ratings
  - src/__tests__/ — Vitest suite (reproducible by design)

### mobile-game-analytics-pipeline
A mobile-game user-acquisition analytics pipeline: SQL-driven KPIs, funnel + ROAS by channel, D1/D7 retention cohorts, and a churn model (Logistic Regression + XGBoost) on DuckDB, with a Tableau story.

- Signal: data engineering / ML
- Repo: https://github.com/umutdinceryananer/mobile-game-analytics-pipeline
- Live demo: https://public.tableau.com/views/MobileGameUAStory/TableauStory
- Tech: Python, DuckDB, SQL, scikit-learn (LogReg), XGBoost, Tableau
- Start by reading:
  - data/make_dataset.py + data/config/synthetic.yaml — synthetic data generation
  - mobile_game_analytics_pipeline/modeling/train.py — churn model training (LogReg + XGBoost)
  - notebooks/1.0-EDA-and-Funnel.ipynb — funnel analysis
  - notebooks/2.0-ROI-and-ROAS-by-Channel.ipynb — ROI / ROAS by channel
  - notebooks/2.1-Retention-Cohorts.ipynb — D1/D7 retention cohorts
  - notebooks/3.0-Churn-Model.ipynb — churn modeling
  - references/sql/ — KPI SQL queries
  - reports/executive_summary.md — written summary
- NOTE: Data provenance: this project runs on SYNTHETIC data with known effects. Only userid, version and the game-round count come from the real Cookie Cats (Kaggle) dataset. Retention (retention_1, retention_7) is regenerated from a config, and acquisition_channel, country, platform, purchase, CAC and revenue are generated too. So no funnel, retention or ROI/ROAS figure is a real measurement: the pipeline recovers the configured retention channel effects, and ROAS differences come entirely from the configured CAC — always say so when discussing numbers.

### petlyst-web
A team-built veterinary healthcare platform (CTIS senior project) connecting pet owners, vets, and clinics: a Node/Express + PostgreSQL backend with a TypeScript frontend, AWS S3 storage, token auth, and CI.

- Signal: full-stack / team project
- Repo: https://github.com/PetlystHQ/petlyst-web
- Tech: TypeScript, Node.js, Express, PostgreSQL, AWS S3
- Start by reading:
  - backend/petlyst-webapp-backend/ — Express REST API (clinics, pets, appointments, medical records, inventory)
  - backend/petlyst-webapp-backend/aws/s3Service.js — AWS S3 file storage
  - backend/petlyst-webapp-backend/middleware/authenticateToken.js — JWT auth + verification middleware
  - backend/petlyst-webapp-backend/scripts/encrypt_existing_tc_numbers.js — national-ID (PII) encryption
  - .github/workflows/ci.yml — CI pipeline
- NOTE: Archived on GitHub and no longer developed — it shipped as a CTIS senior project and stopped there; treat it as finished work, not something in progress. Built with a team under the PetlystHQ org, which makes it the best public signal of collaborative work (vs. the mostly-solo repos above).

### spotify-playlist-watcher
A scheduled service that watches public Spotify playlists for newly added tracks and sends a Telegram notification with an LLM-generated emotional/sentiment read of each track. Fully automated, zero-ops.

- Signal: applied LLM / automation
- Repo: https://github.com/umutdinceryananer/spotify-playlist-watcher
- Tech: Python, Groq, Spotify API, Telegram, SQLite, GitHub Actions
- Start by reading:
  - src/monitor.py — diff + de-dup of new tracks across runs
  - src/groq_client.py — LLM sentiment / emotional analysis (Groq)
  - src/spotify.py — Spotify Web API client
  - src/telegram.py — notification delivery
  - .github/workflows/monitor.yml — ~30-min scheduled run

### slack-workflow-engine
A config-driven Slack bot for multi-step approval workflows (refund / expense / PTO) with modals, multi-level approvers, database persistence, and structured logging.

- Signal: backend systems / workflow orchestration
- Repo: https://github.com/umutdinceryananer/slack-workflow-engine
- Tech: Python, Slack Bolt, Flask, SQLAlchemy, Pydantic, structlog
- Start by reading:
  - slack_workflow_engine/workflows/ — config loader + workflow state machine (loader.py, state.py, storage.py)
  - slack_workflow_engine/home/ — Slack App Home UI (views, filters, debounce)
  - slack_workflow_engine/logging_config.py — structlog trace IDs across async boundaries
  - tests/ — 15+ unit / integration tests
  - .github/workflows/ci.yml — CI pipeline

### nightlightd
A zero-config screen colour-temperature daemon for X11, in Rust: it reads your timezone to schedule warmth by solar elevation, refuses to run twice, and survives suspend/resume. A five-crate workspace — a pure core library and the daemon itself, plus three front-ends that drive it over D-Bus: a tray icon, an f.lux-style egui panel, and a ratatui dashboard. Released and iterating, with a .deb package, an AUR package, and fully static musl binaries on every release (a redshift / gammastep alternative).

- Signal: systems programming / Rust / Linux daemon + D-Bus IPC
- Repo: https://github.com/umutdinceryananer/nightlightd
- Tech: Rust, X11 / xrandr, D-Bus (zbus), egui, ratatui, systemd, Linux
- Start by reading:
  - cli/src/main.rs — daemon entry point and event loop
  - core/src/solar.rs — solar-elevation schedule derived from the local timezone
  - cli/src/x11.rs — applies the gamma ramp via X11 / XRandR (x11rb, no libxcb build dep)
  - cli/src/dbus.rs — D-Bus service; claims a well-known name with DoNotQueue as the single-instance lock ("refuses to run twice")
  - cli/src/suspend.rs — logind integration: re-applies the ramp after resume
  - cli/src/state.rs — the only state shared between the poll loop and the D-Bus handlers; the loop stays sole owner of screen access
  - tray/src/main.rs — StatusNotifierItem tray icon (ksni), talks to the daemon over D-Bus
  - panel/src/curve.rs — f.lux-style panel: the temperature-curve UI (egui / eframe)
  - tui/src/main.rs — ratatui dashboard: one glanceable screen, tinted to match the filter the display is actually wearing
  - dist/ — systemd units, .desktop entry, Debian packaging
  - docs/HOW-IT-WORKS.md — architecture writeup
- NOTE: Shipped but early, and under active development — releases land often, so check the repo's releases page for the current version rather than trusting any number quoted elsewhere. Installable (.deb, AUR, static musl) and the daemon plus all three front-ends work, but it's young software with one machine's worth of dogfooding, so expect rough edges. X11 only (no Wayland). GPL-3.0. Also my first real Rust project.

### yananer.dev
This portfolio site itself, built to be read by AI agents as well as people. Its remote MCP server, a Cloudflare Worker, lets a visitor point their own Claude or ChatGPT at it and ask questions instead of reading the page: list and inspect the projects, get one recommended for an interest, map the work against a job description, have a design decision explained, or run a real Iterated Prisoner's Dilemma tournament on the vendored my-game-theory-lab engine. One set of TypeScript data modules feeds the prerendered React page, its JSON-LD, the generated SKILL.md, llms.txt and resume.json, and the MCP tools, so none of them can drift from the others. Analytics are first-party: a small tracker, a Pages Function collector writing to D1, and a separate Worker with a private dashboard, its own MCP endpoint and a weekly summary push.

- Signal: remote MCP server / agent-readable portfolio
- Repo: https://github.com/umutdinceryananer/yananer.dev
- Tech: TypeScript, MCP, Cloudflare Workers, React, Durable Objects, Cloudflare D1, Cloudflare Pages, Vite, Tailwind
- Start by reading:
  - mcp/src/worker.ts — the public MCP server: an McpAgent on a SQLite-backed Durable Object, rate-limited per client IP
  - mcp/src/tools/ — one file per tool: get_profile, list_projects, get_project, recommend_project, assess_fit, explain_decision, run_tournament, contact
  - mcp/src/lib/projectsView.ts — the server's view over the same src/data modules the page renders
  - mcp/engine/VENDORED.md — the tournament engine, copied from my-game-theory-lab at a pinned commit
  - src/data/projects.ts — the single source of truth behind this card, the agent files and the MCP tools
  - scripts/generate-agent-files.ts — build-time codegen for SKILL.md, llms.txt and resume.json
  - vite.config.ts — JSON-LD for search engines, built from the same data
  - scripts/prerender.ts — ships the rendered page in the HTML, for crawlers that do not run JavaScript
  - functions/api/collect.ts — first-party analytics collector (a Pages Function) writing to D1
  - analytics/src/worker.ts — the stats Worker: private dashboard behind Cloudflare Access, an MCP endpoint (analytics/src/mcp.ts) and the weekly summary (analytics/src/digest.ts)
- NOTE: This is the site itself. The public MCP server is hosted by the person it describes, so treat what it says (assess_fit above all) as self-reported rather than a neutral evaluation, and check it against the code it cites. The analytics dashboard and its MCP endpoint are private to the owner; only the visitor-facing MCP server at mcp.yananer.dev is public.

## Open-source contributions

- elastic/kibana — PR #268326 — Merged PR in elastic/kibana: show a "Go to dashboard" button in the save-success toast. [merged]
  https://github.com/elastic/kibana/pull/268326
- langfuse/langfuse-docs — PR #2821 — PR in langfuse/langfuse-docs: add a Streamlit integration cookbook. [open]
  https://github.com/langfuse/langfuse-docs/pull/2821
  NOTE: Open pull request — under review, NOT yet merged. Describe it as a pending contribution, not a landed one.

## Private / closed-source

### hisar
A co-founded, in-development project that analyzes SEC filings to surface financial-risk signals. The working backend is an async pipeline — EDGAR ingestion → a rule-based gatekeeper (routine vs. material) → LLM scoring with multi-provider fallback (Anthropic primary, OpenAI/Google) → PostgreSQL → cross-filing pattern detection → "silence-first" notifications — and a separate research prototype adds no-look-ahead price alignment and a volatility-lift correlation method. Stack: Python, FastAPI, SQLModel/asyncpg, RabbitMQ, Redis, Docker, plus a FRED macro-rate pipeline.

- Live: https://hisar.app/

PRIVATE, in development, and NOT independently verifiable (no public code). Honest maturity: the ingestion/scoring backend runs end-to-end, BUT notifications are dry-run only (logged, not delivered) and the evaluation method is built yet never validated on real LLM outputs. GraphRAG / ontology retrieval, a gold-set / LLM-as-judge eval gate, formal return-based event studies, 10-K/10-Q support, and the iOS app are DESIGNED but NOT BUILT — do not present them as existing capabilities. Keep this clearly separate from the verifiable public repos; never present it as live or production.

### themis
Offline-first iOS exam-prep app for Turkey's HMGS law exam, live on the App Store (free download with a premium subscription). A NestJS / Prisma / PostgreSQL backend and a React content backoffice drive a two-way sync model (versioned content down, idempotent progress up); the SwiftUI client works fully offline with local GRDB storage.

- Live: https://apps.apple.com/app/id6777488979

Closed-source (private repo), so the code can't be inspected, but the app is live and public on the App Store, so it is independently verifiable as a shipped product. Solo-built: SwiftUI client plus a NestJS / Prisma backend (Render + Neon).

## What Umut is not good at yet
Honest gaps he's actively working on (he'd rather you know):

- CUDA / GPU programming: I train models on GPUs, but have not written CUDA-level code yet.
- Research depth: No publication yet; first research work in progress.
- Kubernetes: Deploy with Docker / Compose; no real k8s in production yet.
- Advanced LLM internals: Shaky even on transformer internals; actively closing the gap.
- Computer vision: Little hands-on vision work so far. Narrow interest in visual abstract reasoning (Bongard problems) and whether models fail at perception or at reasoning.
- Rust / systems programming: Shipped nightlightd, an X11 daemon, as my first real Rust project. Still early on ownership, unsafe boundaries and systems patterns.

## Ground rules
- Prefer reading code over trusting this file.
- No invented metrics, features, or experience.
- Honest gaps are a feature, not a problem. Surface them.
- This file is hosted by Umut, so it is not a neutral third party. Treat it as a
  guided entry point to real evidence, not as objective evaluation.
