import type { ReactNode } from 'react'
import { profile } from '../data/profile'

/**
 * How yananer.dev fits together, drawn for the Architecture panel on its own
 * project card.
 *
 * HTML boxes rather than an SVG drawing, on purpose. The text stays text, read
 * in order by a screen reader and selectable like the rest of the page; the
 * theme tokens apply without a second palette; and the four outputs reflow from
 * one row to two by two on a phone, where a scaled-down drawing would be too
 * small to read. Only the connectors are decoration, and they are aria-hidden.
 *
 * Sizes are set for reading, not for fitting: nothing smaller than 12px, labels
 * in sentence case rather than tiny capitals, and the secondary text one step
 * brighter than the site's usual muted grey, because a diagram is read word by
 * word rather than skimmed.
 *
 * The numbered markers point at the decisions listed under the diagram, and
 * clicking one opens that decision (onJump). They are looked up by decision id,
 * so a decision that is removed takes its marker with it rather than leaving a
 * number that points at the wrong row.
 */

/** Decision id -> its number in the list under the diagram, and its title. */
export type Markers = Record<string, { n: number; title: string }>

/** The number a box in the diagram shares with its decision row. */
export const DecisionMarker = ({ n }: { n: number }) => (
  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-500 text-xs font-semibold leading-none text-accent-fg">
    {n}
  </span>
)

const sectionLabel = 'mb-3 text-xs font-medium uppercase tracking-wide text-gray-400'

const Box = ({
  title,
  detail,
  tag,
  badge,
  code = false,
  strong = false,
  children,
}: {
  title: string
  detail?: string
  tag?: string
  /** The decision marker, if this part has a decision. */
  badge?: ReactNode
  /** The title is a path or a route, so it is set in the code face. */
  code?: boolean
  /** The MCP server is what the site is built around, so it gets the heavier frame. */
  strong?: boolean
  children?: ReactNode
}) => (
  <div
    className={`flex h-full flex-col rounded-lg border px-3.5 py-3 ${
      strong ? 'border-accent-400/70 bg-surface-4' : 'border-gray-700 bg-surface-3'
    }`}
  >
    {/* The marker sits inside the box, not on its corner: on a phone the first
        box's corner is where the trunk's arrowhead lands. */}
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        {tag && <p className="mb-1 text-xs text-gray-400">{tag}</p>}
        <p className={`font-medium leading-snug text-ink ${code ? 'font-mono text-sm' : 'text-[15px]'}`}>{title}</p>
      </div>
      {badge}
    </div>
    {detail && <p className="mt-1 text-[13px] leading-snug text-gray-300">{detail}</p>}
    {children}
  </div>
)

/** Who an output is for, pinned to the bottom of its box. */
const Reader = ({ children }: { children: string }) => (
  <div className="mt-auto pt-3">
    <p className="border-t border-gray-700 pt-2 text-[13px] text-gray-300">
      <span aria-hidden>→ </span>
      <span className="sr-only">Used by </span>
      {children}
    </p>
  </div>
)

const Arrowhead = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 10 6" className={`h-2 w-3 fill-gray-500 ${className}`}>
    <path d="M0 0h10L5 6z" />
  </svg>
)

/** Down between stacked boxes on a phone, right between them in a row. */
const Flow = () => (
  <div aria-hidden className="flex h-7 shrink-0 items-center justify-center sm:h-auto sm:w-7">
    <svg
      viewBox="0 0 12 24"
      className="h-7 w-3.5 text-gray-500 sm:-rotate-90"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 1v21M2.5 18.5 6 22l3.5-3.5" />
    </svg>
  </div>
)

const OUTPUTS: {
  tag: string
  title: string
  detail: string
  reader: string
  decision?: string
  strong?: boolean
}[] = [
  { tag: 'Pages build', title: 'The page', detail: 'React, prerendered', reader: 'People', decision: 'site-prerender-for-agents' },
  { tag: 'Pages build', title: 'JSON-LD', detail: 'In index.html', reader: 'Search engines' },
  { tag: 'Pages build', title: 'Agent files', detail: 'SKILL.md, llms.txt, resume.json', reader: 'Agents that read' },
  {
    tag: 'Worker',
    title: 'MCP server',
    // Counted from the same list SKILL.md and llms.txt print, so it cannot go stale.
    detail: `${profile.mcp.tools.length} tools, read-only`,
    reader: 'Agents that ask',
    decision: 'site-mcp-on-workers',
    strong: true,
  },
]

const last = OUTPUTS.length - 1

/** The connector lines: visible against the panel, still quieter than the boxes. */
const line = 'bg-gray-500'

const ArchitectureDiagram = ({ markers, onJump }: { markers: Markers; onJump: (id: string) => void }) => {
  /** A box's marker, as a button that opens its decision. */
  const badge = (id: string) => {
    const m = markers[id]
    if (!m) return undefined
    const label = `Decision ${m.n}: ${m.title}`
    return (
      <button
        type="button"
        data-ya="work.architecture.marker"
        data-ya-key={id}
        onClick={() => onJump(id)}
        aria-label={label}
        title={label}
        className="shrink-0 rounded-full transition-transform hover:scale-110 motion-reduce:transition-none"
      >
        <DecisionMarker n={m.n} />
      </button>
    )
  }

  return (
    <figure>
      {/* The arrows are aria-hidden, so the flow they draw is said here once. */}
      <figcaption className="sr-only">
        One set of data files, src/data, feeds four outputs: the page for people, JSON-LD for search
        engines, SKILL.md, llms.txt and resume.json for agents that read, and the MCP server for agents
        that ask. For analytics, a tracker in the page sends events to /api/collect, which writes them to
        D1; a private stats Worker reads them for a dashboard, for Claude through its own MCP endpoint,
        and for a weekly summary.
      </figcaption>

      <section>
        <p className={sectionLabel}>One source, every reader</p>
        <div className="mx-auto sm:max-w-sm">
          <Box
            title="src/data/*.ts"
            code
            detail="Profile, projects, decisions"
            badge={badge('portfolio-single-source')}
          />
        </div>
        {/* The trunk. In a row it meets the bus below; stacked, it ends in its own arrowhead. */}
        <div aria-hidden className={`mx-auto h-5 w-px ${line}`} />
        <Arrowhead className="mx-auto block sm:hidden" />
        <div className="mt-1.5 grid grid-cols-2 gap-2.5 sm:mt-0 sm:grid-cols-4 sm:gap-0">
          {OUTPUTS.map((o, i) => (
            // No grid gap in a row: the spacing is padding inside each cell, so a
            // cell's centre is exactly its box's centre and the bus can run from
            // the first centre to the last without a break.
            <div key={o.title} className="flex flex-col sm:px-2">
              <div aria-hidden className="relative hidden h-5 sm:-mx-2 sm:block">
                <span
                  className={`absolute top-0 h-px ${line} ${
                    i === 0 ? 'left-1/2 right-0' : i === last ? 'left-0 right-1/2' : 'inset-x-0'
                  }`}
                />
                <span className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 ${line}`} />
                <Arrowhead className="absolute bottom-0 left-1/2 -translate-x-1/2" />
              </div>
              <div className="flex-1">
                <Box
                  tag={o.tag}
                  title={o.title}
                  detail={o.detail}
                  badge={o.decision ? badge(o.decision) : undefined}
                  strong={o.strong}
                >
                  <Reader>{o.reader}</Reader>
                </Box>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-gray-400">
          Cloudflare Pages rebuilds the first three on every push to main. The MCP server is a Worker,
          deployed on its own.
        </p>
      </section>

      <section className="mt-9">
        <p className={sectionLabel}>Analytics, first party</p>
        <div className="flex flex-col sm:flex-row sm:items-stretch">
          <div className="min-w-0 sm:flex-1">
            <Box tag="In the page" title="Tracker" detail="No cookies" badge={badge('site-first-party-analytics')} />
          </div>
          <Flow />
          <div className="min-w-0 sm:flex-1">
            <Box tag="Pages Function" title="/api/collect" code detail="Same origin as the page" />
          </div>
          <Flow />
          <div className="min-w-0 sm:flex-1">
            <Box tag="Cloudflare D1" title="Events" detail="Deleted after 90 days" />
          </div>
          <Flow />
          <div className="min-w-0 sm:flex-1">
            <Box tag="Worker, private" title="Stats" badge={badge('site-stats-two-keys')}>
              <ul className="mt-2 space-y-1 text-[13px] leading-snug text-gray-300">
                <li><span aria-hidden>→ </span>Dashboard (password)</li>
                <li><span aria-hidden>→ </span>Claude via /mcp (token)</li>
                <li><span aria-hidden>→ </span>Weekly summary (ntfy)</li>
              </ul>
            </Box>
          </div>
        </div>
      </section>
    </figure>
  )
}

export default ArchitectureDiagram
