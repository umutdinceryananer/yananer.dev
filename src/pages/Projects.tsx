import { useEffect, useId, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { projects, type Project } from '../data/projects'
import { hisarDecisions, siteDecisions, type Decision } from '../data/decisions'
import { profile } from '../data/profile'
import ArchitectureDiagram, { DecisionMarker, type Markers } from '../components/ArchitectureDiagram'
import { useLatestRelease } from '../lib/useLatestRelease'
import { repoStats } from '../lib/repoStats'
import { useDialogTransition, dialogChrome, dialogCloseButton } from '../lib/useDialogTransition'
import { useDialogFocus } from '../lib/useDialogFocus'
import { useScrollLock } from '../lib/useScrollLock'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'
import { action } from '../lib/analytics/emit'

const Tag = ({ children }: { children: React.ReactNode }) => (
  <span className="px-2 py-1 bg-surface-2 rounded-md text-gray-400 text-xs border border-gray-800">
    {children}
  </span>
)

const Badge = ({ children, className }: { children: React.ReactNode; className: string }) => (
  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium border whitespace-nowrap ${className}`}>
    {children}
  </span>
)

// Live "latest release" pill for actively-released repos. The version is fetched
// at runtime instead of being written into src/data, which used to go stale
// between deploys. Renders nothing until (and unless) the lookup succeeds, so a
// failed/blocked request never shows a wrong version.
const ReleaseTag = ({ repo }: { repo?: string }) => {
  const tag = useLatestRelease(repo)
  if (!tag) return null
  return <Badge className="bg-gray-500/10 text-gray-300 border-gray-500/25">{tag}</Badge>
}

// Month and year, like the dates in Work Experience: the value is as old as the
// last build, and a day would claim more than that. UTC, so the prerender and
// every browser print the same month.
const pushedFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

// Live GitHub data under the tech tags. Renders nothing for a project without a
// `repo`, or when the lookup failed.
const RepoStatsLine = ({ repo }: { repo?: string }) => {
  const stats = repo ? repoStats[repo] : undefined
  if (!stats) return null
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-400 text-xs">
      {stats.stars > 0 && (
        <span className="inline-flex items-center gap-1">
          <StarIcon /> {stats.stars}
          <span className="sr-only">{stats.stars === 1 ? 'star' : 'stars'}</span>
        </span>
      )}
      <span>Updated {pushedFormat.format(new Date(stats.pushedAt))}</span>
    </p>
  )
}

const nowBadgeClass: Record<string, string> = {
  'In Development': 'bg-accent-500/10 text-accent-300 border-accent-500/20',
  'Pre-launch': 'bg-green-500/10 text-green-300 border-green-500/20',
  // Under way and on track: the same green as Pre-launch.
  'In progress': 'bg-green-500/10 text-green-300 border-green-500/20',
  // Shipped, but early (0.1.x) — deliberately not the green used for mature work.
  'Early release': 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  // Finished and no longer developed. Muted on purpose: it is not a warning.
  Archived: 'bg-gray-500/10 text-gray-300 border-gray-500/25',
  // A reproduction's verdict: neither confirmed nor refuted, so no signal colour.
  Inconclusive: 'bg-gray-500/10 text-gray-300 border-gray-500/25',
  Learning: 'bg-gray-500/10 text-gray-300 border-gray-500/25',
}

// Honest build-state of a private (hisar) decision. Accent = built, amber = in
// development, gray = designed-but-unbuilt. Never green — this work is unverifiable.
const maturityBadge: Record<NonNullable<Decision['maturity']>, { label: string; cls: string }> = {
  implemented: { label: 'Built', cls: 'bg-accent-500/10 text-accent-300 border-accent-500/20' },
  partial: { label: 'In progress', cls: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
  design: { label: 'Designed', cls: 'bg-gray-500/10 text-gray-300 border-gray-500/25' },
}

const GitHubIcon = () => (
  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.239 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
)

const StarIcon = () => (
  <svg aria-hidden className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
)

const ExternalIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
  </svg>
)

const PlayIcon = () => (
  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
)

const DecisionsIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
)

const ArchitectureIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75H5.25A1.5 1.5 0 003.75 5.25v3A1.5 1.5 0 005.25 9.75H9A1.5 1.5 0 0010.5 8.25v-3A1.5 1.5 0 009 3.75zM18.75 14.25H15a1.5 1.5 0 00-1.5 1.5v3a1.5 1.5 0 001.5 1.5h3.75a1.5 1.5 0 001.5-1.5v-3a1.5 1.5 0 00-1.5-1.5zM7.125 9.75v3.375a1.5 1.5 0 001.5 1.5h4.875" />
  </svg>
)

/** An evidence path as a link into the repo: tree/ for a directory, blob/ for a file. */
const codeUrl = (repo: string, path: string) =>
  path.endsWith('/') ? `${repo}/tree/main/${path.slice(0, -1)}` : `${repo}/blob/main/${path}`

// Full-screen demo overlay. The iframe is only mounted while open, so the
// embedded app is loaded lazily (on click), never on page load.
const DemoModal = ({
  demo,
  onClose,
}: {
  demo: { url: string; title: string; id: string } | null
  onClose: () => void
}) => {
  const { render, shown } = useDialogTransition(!!demo)
  const chrome = dialogChrome(shown)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useDialogFocus(render, panelRef)
  useScrollLock(render)
  // Hold on to the last payload. By the time the overlay animates out `demo` is
  // already null, and there would be nothing left to draw.
  const [current, setCurrent] = useState(demo)

  useEffect(() => {
    if (demo) setCurrent(demo)
  }, [demo])

  useEffect(() => {
    if (!demo) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [demo, onClose])

  /**
   * How long the demo was actually open.
   *
   * The click on Enter Lab is already recorded, and it only says someone was
   * curious. Whether they watched is a different question, and three seconds and
   * three minutes are different answers to it.
   *
   * Reported on close rather than on open so the duration is known, and keyed on
   * the project id so it survives a rename. Nothing about what happened inside
   * the iframe is visible from here, and nothing is attempted -- it is another
   * origin, and prying into it is exactly what the site's own CSP forbids
   * everyone else.
   */
  useEffect(() => {
    if (!demo) return
    const id = demo.id
    const openedAt = performance.now()
    return () => {
      action('demo.watch', id, performance.now() - openedAt)
    }
  }, [demo])

  if (!render || !current) return null
  // Portalled to <body> so the overlay can never be trapped by an ancestor
  // that creates a containing block for fixed positioning (a transform,
  // filter or contain), which would shrink it to that ancestor's box.
  return createPortal(
    <div
      className={`${chrome.root} p-3 sm:p-6`}
      onClick={onClose}
    >
      <div aria-hidden className={`${chrome.backdrop} bg-scrim`} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`${chrome.panel} w-full max-w-6xl h-[85vh] bg-surface-1 rounded-xl border border-gray-800 overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-gray-800 shrink-0">
          <span id={titleId} className="text-ink text-sm font-medium truncate">{current.title}</span>
          <div className="flex items-center gap-4 shrink-0">
            <a data-ya="work.demo.newtab" href={current.url} target="_blank" rel="noopener noreferrer" className="text-accent-400 hover:text-accent-300 text-xs">
              Open in new tab ↗
            </a>
            <button data-ya="work.demo.close" onClick={onClose} aria-label="Close demo" className={dialogCloseButton}>
              ✕
            </button>
          </div>
        </div>
        {/* Sandboxed. CSP frame-src already limits *which* origins may be
            framed, but once one is, an unsandboxed iframe keeps every default
            privilege -- including navigating the page that framed it. The four
            grants here are what a demo actually needs; top-level navigation is
            deliberately not among them. */}
        <iframe
          src={current.url}
          title={current.title}
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          className="flex-1 w-full bg-surface-0"
        />
      </div>
    </div>,
    document.body,
  )
}

const ProjectCard = ({
  p,
  onPlay,
  onDecisions,
  hasDecisions,
  onArchitecture,
  hasArchitecture,
}: {
  p: Project
  onPlay?: (p: Project) => void
  onDecisions?: (p: Project) => void
  hasDecisions?: boolean
  onArchitecture?: (p: Project) => void
  hasArchitecture?: boolean
}) => (
  // No hover ring. A ring around the whole card is the standard "this is one
  // click target" signal, and it is not: only the buttons at the bottom do
  // anything, so a click on the title or the description does nothing at all.
  // `group` stays -- children still key their own hover off it.
  <div className="h-full flex flex-col bg-surface-2 rounded-lg p-4 relative overflow-hidden group transition-all">
    {/* Decorative Elements (match Education) */}
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-0 left-0 w-96 h-96 bg-accent-500/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-accent-500/3 rounded-full blur-2xl transform translate-x-1/2 translate-y-1/2" />
    </div>

    {/* Content */}
    <div className="relative flex flex-col gap-1.5 h-full">
      <div className="flex items-center gap-2 flex-wrap">
        <h4 className="text-base font-medium text-accent-400 leading-tight">{p.name}</h4>
        {p.isPrivate &&
          (p.isVerifiable ? (
            <Badge className="bg-green-500/10 text-green-300 border-green-500/20">Live</Badge>
          ) : (
            <Badge className="bg-red-500/10 text-red-300 border-red-500/20">Private</Badge>
          ))}
        {p.status && (
          <Badge className={nowBadgeClass[p.status] ?? 'bg-accent-500/10 text-accent-300 border-accent-500/20'}>
            {p.status}
          </Badge>
        )}
        <ReleaseTag repo={p.releaseRepo} />
        {!p.isVerifiable && <Badge className="bg-gray-500/10 text-gray-300 border-gray-500/25">Unverifiable</Badge>}
        {p.syntheticData && <Badge className="bg-gray-500/10 text-gray-300 border-gray-500/25">Synthetic</Badge>}
      </div>

      <p className="text-gray-300 text-sm">{p.signal}</p>

      {p.tech && (
        <div className="flex flex-wrap gap-1">
          {p.tech.slice(0, 4).map((t) => <Tag key={t}>{t}</Tag>)}
        </div>
      )}

      <RepoStatsLine repo={p.repo} />

      {/* Every control here is named for its card as well. Tabbing from one to
          the next, a screen reader reads the control and not the heading above
          it, so ten links that were all "Repo" were ten identical stops, with
          no word that they open a new tab. The visible word leads each name, so
          voice control still finds it by what is on screen. */}
      {(p.repoUrl || p.liveDemoUrl || hasDecisions || hasArchitecture) && (
        <div className="mt-auto flex flex-wrap gap-2">
          {p.repoUrl && (
            <a
              data-ya="work.card.repo"
              data-ya-key={p.id}
              href={p.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Repo for ${p.name} (opens in a new tab)`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-1 text-gray-300 hover:text-ink border border-accent-500/30 hover:border-accent-500/50 hover:bg-surface-3 transition-colors"
            >
              <GitHubIcon /> Repo
            </a>
          )}
          {p.embedDemo && p.liveDemoUrl ? (
            <button
              data-ya="work.card.demo"
              data-ya-key={p.id}
              onClick={() => onPlay?.(p)}
              aria-label={`Enter Lab for ${p.name}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-1 text-gray-300 hover:text-ink border border-accent-500/30 hover:border-accent-500/50 hover:bg-surface-3 transition-colors"
            >
              <PlayIcon /> Enter Lab
            </button>
          ) : p.liveDemoUrl ? (
            <a
              data-ya="work.card.live"
              data-ya-key={p.id}
              href={p.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.liveDemoLabel ?? 'Live'} for ${p.name} (opens in a new tab)`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-accent-500/10 text-accent-300 hover:text-accent-200 border border-accent-500/30 hover:border-accent-500/50 hover:bg-accent-500/20 transition-colors"
            >
              <ExternalIcon /> {p.liveDemoLabel ?? 'Live'}
            </a>
          ) : null}
          {hasDecisions && (
            <button
              data-ya="work.card.decisions"
              data-ya-key={p.id}
              onClick={() => onDecisions?.(p)}
              aria-label={`Decisions for ${p.name}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-1 text-gray-300 hover:text-ink border border-accent-500/30 hover:border-accent-500/50 hover:bg-surface-3 transition-colors"
            >
              <DecisionsIcon /> Decisions
            </button>
          )}
          {hasArchitecture && (
            <button
              data-ya="work.card.architecture"
              data-ya-key={p.id}
              onClick={() => onArchitecture?.(p)}
              aria-label={`Architecture for ${p.name}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-1 text-gray-300 hover:text-ink border border-accent-500/30 hover:border-accent-500/50 hover:bg-surface-3 transition-colors"
            >
              <ArchitectureIcon /> Architecture
            </button>
          )}
        </div>
      )}
    </div>
  </div>
)

// The small heading over each part of an expanded decision (Why, Tradeoffs, ...).
const fieldLabel = 'text-gray-400 text-xs font-medium uppercase tracking-wide mb-1.5'

// Bullets hang outside the text (pl-4, not list-inside), so a point that wraps
// lines up under its own first word instead of under the bullet.
const FieldList = ({ label, items }: { label: string; items: string[] }) => (
  <div>
    <p className={fieldLabel}>{label}</p>
    <ul className="list-disc pl-4 space-y-1 text-gray-300 text-sm leading-relaxed marker:text-gray-500">
      {items.map((t, i) => <li key={i}>{t}</li>)}
    </ul>
  </div>
)

// One collapsible ADR row. Collapsed = title + maturity badge; expanded = the
// reasoning. Visually distinct from project cards (a log, not a grid).
//
// `marker` is the number the row shares with a box in a diagram. `evidenceBase`
// is a repo URL, and only ever passed for public code: it turns the evidence
// paths into links. hisar's evidence is component names with nothing behind
// them to open, so its rows get neither.
//
// Open/closed is the row's own business unless `open` and `onToggle` are
// passed, which the Architecture panel does so its diagram can open a row.
// `animate={false}` switches the open/close transition off, for the one moment
// the panel needs a row's final height before it can scroll to it.
const DecisionRow = ({
  d,
  marker,
  evidenceBase,
  open: openProp,
  onToggle,
  buttonRef,
  animate = true,
}: {
  d: Decision
  marker?: number
  evidenceBase?: string
  open?: boolean
  onToggle?: () => void
  buttonRef?: (el: HTMLButtonElement | null) => void
  animate?: boolean
}) => {
  const [ownOpen, setOwnOpen] = useState(false)
  const open = openProp ?? ownOpen
  const toggle = onToggle ?? (() => setOwnOpen((o) => !o))
  const links = evidenceBase && d.source === 'public-repo' ? d.evidence : []
  return (
    <div>
      <button
        ref={buttonRef}
        data-ya="work.decision.row"
        data-ya-key={d.id}
        onClick={toggle}
        aria-expanded={open}
        className="w-full flex items-center gap-2.5 py-3 text-left group"
      >
        <svg
          className={`w-3.5 h-3.5 shrink-0 text-gray-500 group-hover:text-accent-400 transition-all duration-200 ${open ? 'rotate-90' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        {marker !== undefined && <DecisionMarker n={marker} />}
        <span className="flex-1 min-w-0 text-sm sm:text-[15px] text-gray-200 group-hover:text-ink transition-colors">
          {d.title}
        </span>
        {d.maturity && (
          <Badge className={maturityBadge[d.maturity].cls}>{maturityBadge[d.maturity].label}</Badge>
        )}
      </button>
      {/* Smooth accordion: animate grid-template-rows 0fr -> 1fr (collapses to the
          content's natural height, no JS measuring), plus an opacity fade. */}
      <div
        className={`grid ${animate ? 'transition-[grid-template-rows] duration-300 ease-out' : ''} motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        {/* Collapsed is only visually collapsed: the text is still in the DOM.
            aria-hidden keeps a screen reader from reading it, and the links
            below drop out of the tab order, so neither lands somewhere the
            eye cannot follow. */}
        <div className="overflow-hidden" aria-hidden={!open}>
          <div
            // Capped at about 75 characters a line: past that the eye loses its
            // place on the way back to the start of the next one. In rem, not
            // ch: this font's zero is wide, and 75ch let lines run past 100.
            className={`${marker !== undefined ? 'pl-[3.375rem]' : 'pl-6'} max-w-[36rem] pb-5 pr-1 flex flex-col gap-4 transition-opacity duration-300 motion-reduce:transition-none ${
              open ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <p className="text-gray-200 text-[15px] leading-relaxed">{d.summary}</p>
            <div>
              <p className={fieldLabel}>Why</p>
              <p className="text-gray-300 text-sm leading-relaxed">{d.rationale}</p>
            </div>
            <FieldList label="Tradeoffs" items={d.tradeoffs} />
            {d.alternatives && d.alternatives.length > 0 && (
              <FieldList label="Alternatives considered" items={d.alternatives} />
            )}
            {evidenceBase && links.length > 0 && (
              <div>
                <p className={fieldLabel}>Check it in the code</p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                  {links.map((path) => (
                    <li key={path}>
                      <a
                        data-ya="work.decision.evidence"
                        data-ya-key={path}
                        href={codeUrl(evidenceBase, path)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${path} (opens in a new tab)`}
                        tabIndex={open ? undefined : -1}
                        className="font-mono text-[13px] text-gray-300 hover:text-ink underline decoration-gray-600 hover:decoration-gray-400 underline-offset-4 transition-colors"
                      >
                        {path}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Modal listing a project's design decisions as collapsible ADR rows. Opened by
// the "Decisions" button on a card, so the list stays hidden until asked for.
const DecisionsModal = ({
  data,
  onClose,
}: {
  data: { title: string; items: Decision[] } | null
  onClose: () => void
}) => {
  const { render, shown } = useDialogTransition(!!data)
  const chrome = dialogChrome(shown)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useDialogFocus(render, panelRef)
  useScrollLock(render)
  // Same trick as DemoModal: keep the last set of decisions around so the
  // overlay has content to render while it fades away.
  const [current, setCurrent] = useState(data)

  useEffect(() => {
    if (data) setCurrent(data)
  }, [data])

  useEffect(() => {
    if (!data) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [data, onClose])

  if (!render || !current) return null
  const featured = current.items.filter((d) => d.featured)
  const others = current.items.filter((d) => !d.featured)
  // Portalled to <body> so the overlay can never be trapped by an ancestor
  // that creates a containing block for fixed positioning (a transform,
  // filter or contain), which would shrink it to that ancestor's box.
  return createPortal(
    <div
      className={`${chrome.root} p-3 sm:p-6`}
      onClick={onClose}
    >
      <div aria-hidden className={`${chrome.backdrop} bg-scrim`} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`${chrome.panel} w-full max-w-2xl max-h-[85vh] bg-surface-1 rounded-xl border border-gray-800 overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-gray-800 shrink-0">
          <span id={titleId} className="text-ink text-sm font-medium truncate">
            {current.title}: Design Decisions
          </span>
          <button
            onClick={onClose}
            data-ya="work.decisions.close"
            aria-label="Close decisions"
            className={dialogCloseButton}
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto px-4 sm:px-5 py-4">
          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-4">
            How I think. Architecture decisions from {current.title}, a private in-development project.
            Self-reported, with no public code to check. These also drive the{' '}
            <span className="text-accent-300">explain_decision</span> tool in my MCP server.
          </p>
          <div className="divide-y divide-gray-800/60">
            <div className="flex items-center gap-2 pb-3 flex-wrap">
              <Badge className="bg-red-500/10 text-red-300 border-red-500/20">Private</Badge>
              <Badge className="bg-gray-500/10 text-gray-300 border-gray-500/25">Not independently verifiable</Badge>
            </div>
            {featured.map((d) => <DecisionRow key={d.id} d={d} />)}
            {others.length > 0 && (
              <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wide pt-3 pb-1">Also designed</p>
            )}
            {others.map((d) => <DecisionRow key={d.id} d={d} />)}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

// The Architecture panel: how a public project is put together (the diagram),
// then why (its decisions, numbered to match the diagram, each linking the
// files that back it). The counterpart to DecisionsModal for work whose code
// can be read, which is why it carries no Private / Unverifiable badges.
const ArchitectureModal = ({
  data,
  onClose,
}: {
  data: { project: Project; decisions: Decision[] } | null
  onClose: () => void
}) => {
  const { render, shown } = useDialogTransition(!!data)
  const chrome = dialogChrome(shown)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const reduced = usePrefersReducedMotion()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const rowButtons = useRef(new Map<string, HTMLButtonElement>())

  useDialogFocus(render, panelRef)
  useScrollLock(render)
  // Same trick as DemoModal: keep the last payload so the overlay still has
  // something to draw while it fades away.
  const [current, setCurrent] = useState(data)
  // Which decision rows are open. Held here rather than in each row so that a
  // marker in the diagram can open one.
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set())
  // True for the single render in which a jump opens and closes rows without
  // their transition. See jumpTo.
  const [instant, setInstant] = useState(false)

  useEffect(() => {
    if (!data) return
    setCurrent(data)
    // Every opening starts with the rows closed, as it did when each row kept
    // its own state and was unmounted along with the panel.
    setOpenIds(new Set())
  }, [data])

  useEffect(() => {
    if (!data) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [data, onClose])

  const toggleRow = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  /**
   * A marker in the diagram: show that decision, and only that one, at the top
   * of the panel. Rows opened by hand are different -- any number can be open
   * at once (toggleRow).
   *
   * The rows change size with their transition switched off, so the layout is
   * already final when the scroll target is measured, and one smooth scroll
   * gets there. The first version scrolled while the row was still opening:
   * the target lay past the end of what could be scrolled yet, so the panel
   * ran to the bottom, stood still until the row finished growing, then set
   * off again -- a visible stall partway down, measured at about 130ms.
   *
   * It scrolls the panel's own scroller, by arithmetic, rather than calling
   * scrollIntoView, which is free to scroll the page behind the dialog as well.
   */
  const jumpTo = (id: string) => {
    // flushSync, so the DOM has the new open/closed rows before measuring.
    flushSync(() => {
      setInstant(true)
      setOpenIds(new Set([id]))
    })
    const row = rowButtons.current.get(id)
    const scroller = scrollerRef.current
    if (row && scroller) {
      // Focus moves with the view, so a keyboard user carries on from the row
      // they asked for instead of from a marker now scrolled out of sight.
      row.focus({ preventScroll: true })
      const top = row.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8
      scroller.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
    }
    // Rows opened by hand animate again from the next frame. Nothing animates
    // because of this render: no row changes size in it.
    requestAnimationFrame(() => setInstant(false))
  }

  if (!render || !current) return null
  const markers: Markers = Object.fromEntries(
    current.decisions.map((d, i) => [d.id, { n: i + 1, title: d.title }]),
  )
  // Portalled to <body> so the overlay can never be trapped by an ancestor
  // that creates a containing block for fixed positioning (a transform,
  // filter or contain), which would shrink it to that ancestor's box.
  return createPortal(
    <div
      className={`${chrome.root} p-3 sm:p-6`}
      onClick={onClose}
    >
      <div aria-hidden className={`${chrome.backdrop} bg-scrim`} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`${chrome.panel} w-full max-w-4xl max-h-[85vh] bg-surface-1 rounded-xl border border-gray-800 overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-gray-800 shrink-0">
          <span id={titleId} className="text-ink text-sm font-medium truncate">
            {current.project.name}: Architecture
          </span>
          <button
            onClick={onClose}
            data-ya="work.architecture.close"
            aria-label="Close architecture"
            className={dialogCloseButton}
          >
            ✕
          </button>
        </div>
        <div ref={scrollerRef} className="overflow-y-auto px-4 sm:px-5 py-4">
          <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-[36rem]">
            How this site is put together: everything a person, a search engine or an AI agent reads
            here comes from one set of data files. Click a number in the diagram to open the decision
            behind that part. The code is public, so each decision links to the files that back it, and
            the same decisions drive the{' '}
            <span className="text-accent-300">explain_decision</span> tool in my MCP server.
          </p>
          <ArchitectureDiagram markers={markers} onJump={jumpTo} />
          <p className="text-gray-400 text-xs font-medium uppercase tracking-wide mt-10 pb-1">
            Why it is built this way
          </p>
          <div className="divide-y divide-gray-800/60">
            {current.decisions.map((d, i) => (
              <DecisionRow
                key={d.id}
                d={d}
                marker={i + 1}
                evidenceBase={current.project.repoUrl}
                open={openIds.has(d.id)}
                onToggle={() => toggleRow(d.id)}
                animate={!instant}
                buttonRef={(el) => {
                  if (el) rowButtons.current.set(d.id, el)
                  else rowButtons.current.delete(d.id)
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

// Projects with an Architecture panel, by permanent id. A diagram is drawn by
// hand for one system, so this is a short explicit list rather than a flag in
// the data that would promise a panel no one has drawn.
const architectureFor = new Map<string, Decision[]>([['yananer-dev', siteDecisions]])

const Projects = () => {
  const repos = projects.filter((p) => p.kind === 'repo')
  const decisionsFor = (name: string) => hisarDecisions.filter((d) => d.repo === name.toLowerCase())
  const [demo, setDemo] = useState<{ url: string; title: string; id: string } | null>(null)
  const [decisionsModal, setDecisionsModal] = useState<{ title: string; items: Decision[] } | null>(null)
  const [architectureModal, setArchitectureModal] = useState<{ project: Project; decisions: Decision[] } | null>(null)

  return (
    <div className="pt-2">
      {/* This view has no visible page title -- the nav tab is the title, and
          it is a link, not a heading. So the h1 is spoken only: Now and
          Projects below are its sections, and without it they would sit under
          nothing. */}
      {/* tabIndex -1: App moves focus here when the visitor switches to this
          view, so a screen reader announces where they have landed. */}
      <h1 tabIndex={-1} className="sr-only">Work — {profile.name}</h1>
      {profile.now.length > 0 && (
        <div className="mb-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-ink mb-3 text-center flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse motion-reduce:animate-none" />
              Now
            </h2>
            <div className="h-0.5 w-8 mx-auto rounded-full bg-accent-500" />
          </div>
          {/* Four cards: two by two until there is room for a single row, so
              the fourth never sits alone under the other three. */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {profile.now.map((n, i) => (
              // The ring only where it is true. Two of these three entries have
              // no url and are completely inert, and they are otherwise
              // indistinguishable from the one that opens.
              <div
                key={i}
                className={`relative overflow-hidden bg-surface-2 rounded-lg p-4 border border-gray-800 group transition-all ${
                  n.url ? 'hover:ring-2 hover:ring-accent-500/20' : ''
                }`}
              >
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 left-0 w-96 h-96 bg-accent-500/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2" />
                  <div className="absolute bottom-0 right-0 w-64 h-64 bg-accent-500/3 rounded-full blur-2xl transform translate-x-1/2 translate-y-1/2" />
                </div>
                {n.url && (
                  <>
                    <a
                      data-ya="work.now"
                      data-ya-key={n.title}
                      href={n.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${n.title} (opens in a new tab)`}
                      className="absolute inset-0 z-10"
                    />
                    <svg
                      className="absolute top-3 right-3 w-4 h-4 text-gray-600 group-hover:text-accent-300 transition-colors pointer-events-none"
                      fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </>
                )}
                <div className="relative flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-medium text-accent-400 leading-tight">{n.title}</h4>
                    {n.badge && (
                      <Badge className={nowBadgeClass[n.badge] ?? 'bg-accent-500/10 text-accent-300 border-accent-500/20'}>
                        {n.badge}
                      </Badge>
                    )}
                    <ReleaseTag repo={n.releaseRepo} />
                  </div>
                  <p className="text-gray-300 text-sm">{n.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-ink mb-3 text-center">Projects</h2>
        <div className="h-0.5 w-8 mx-auto rounded-full bg-accent-500" />
      </div>
      <div className="grid grid-cols-1 min-[745px]:grid-cols-2 min-[1240px]:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        {repos.map((p) => (
          <ProjectCard
            key={p.name}
            p={p}
            onPlay={(proj) =>
              proj.liveDemoUrl && setDemo({ url: proj.liveDemoUrl, title: proj.name, id: proj.id })
            }
            hasDecisions={decisionsFor(p.name).length > 0}
            onDecisions={(proj) => setDecisionsModal({ title: proj.name, items: decisionsFor(proj.name) })}
            hasArchitecture={architectureFor.has(p.id)}
            onArchitecture={(proj) => {
              const decisions = architectureFor.get(proj.id)
              if (decisions) setArchitectureModal({ project: proj, decisions })
            }}
          />
        ))}
      </div>

      <DemoModal demo={demo} onClose={() => setDemo(null)} />
      <DecisionsModal data={decisionsModal} onClose={() => setDecisionsModal(null)} />
      <ArchitectureModal data={architectureModal} onClose={() => setArchitectureModal(null)} />
    </div>
  )
}

export default Projects
