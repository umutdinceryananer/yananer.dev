import { useState, useEffect, useCallback, useId, useRef } from 'react'
import { profile } from '../../data/profile'
import type { TechItem, GrowthItem } from '../../data/profile'
import { useSwapTransition, swapClasses } from '../../lib/useSwapTransition'
import { useMediaQuery, PHONE } from '../../lib/useMediaQuery'
import { CollapsedTail, ShowMore } from '../ShowMore'

const VIEWS = [
  { id: 'skills', label: 'Skills' },
  { id: 'growth', label: 'Not Yet' },
] as const

/**
 * How many entries stand open on a phone before the rest go behind the button.
 *
 * Skills is a two-column grid, so eight is four rows — enough to read as a list
 * rather than a teaser. Not Yet is a single column of taller cards, so four
 * takes about the same amount of screen.
 */
const OPEN_ON_PHONE = { skills: 8, growth: 4 } as const

/** The Skills heart. One path, so the broken one below cannot drift from it. */
const HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'

/**
 * The same heart with a crack down the middle. Same path, size and flat fill,
 * so it sits with the other markers as one family. The crack is cut out with a
 * mask rather than painted on, so the card shows through it in either theme.
 */
const BrokenHeart = () => {
  // useId keeps the mask id unique and identical between the prerender and
  // the client. Its colons are dropped so the id is safe inside url(#...).
  const id = `crack${useId().replace(/:/g, '')}`
  return (
    <svg
      className="w-3 h-3 shrink-0 text-red-500"
      viewBox="0 0 24 24"
      fill="currentColor"
      role="img"
      aria-label="Broken heart"
    >
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <path
          d="M12 3.5L10.2 8.6L13.4 12.3L10.6 15.9L12.7 19L12 23"
          fill="none"
          stroke="#000"
          strokeWidth="2.2"
        />
      </mask>
      <path d={HEART} mask={`url(#${id})`} />
    </svg>
  )
}

const growthCard = (g: GrowthItem) => (
  <div
    key={g.area}
    className="bg-surface-1 p-3 rounded-lg border border-gray-800 hover:border-accent-500/50 transition-colors"
  >
    <div className="flex items-center gap-2">
      <span className="text-accent-300 text-sm">{g.area}</span>
      {g.brokenHeart && <BrokenHeart />}
    </div>
    <p className="text-gray-500 text-xs mt-1 leading-relaxed">{g.note}</p>
  </div>
)

const TechStack = () => {
  const technologies = profile.tech
  const growth = profile.growth
  const isPhone = useMediaQuery(PHONE)
  const [expanded, setExpanded] = useState(false)
  const [view, setView] = useState<'skills' | 'growth'>('skills')
  // Which marker has been tapped open. Hover still works on its own; this is
  // the path for anyone without a pointer to hover with.
  const [openTip, setOpenTip] = useState<number | null>(null)
  // Cards whose tooltip opens below them instead of above. Kept per card, so a
  // tooltip fading out does not jump sides when the pointer moves on.
  const [tipBelow, setTipBelow] = useState<ReadonlySet<number>>(() => new Set())

  // The pill answers the click straight away while the list underneath fades,
  // so `view` drives the toggle and `rendered` drives the content.
  const { rendered, shown } = useSwapTransition(view)

  // On anything wider the card is a fixed-height scroller and everything is
  // already reachable inside it, so there is nothing to hold back.
  const items: readonly (TechItem | GrowthItem)[] = rendered === 'skills' ? technologies : growth
  const cut = isPhone ? OPEN_ON_PHONE[rendered] : items.length
  const shownItems = items.slice(0, cut)
  const restItems = items.slice(cut)

  /** One skill card. Takes the index it has in the full list, not the slice —
      the tooltip state is keyed by it and must survive the split. */
  const techCard = (tech: TechItem, index: number) => {
    // Every marker on a card explains itself in the one tooltip above it. Two
    // tooltips would open in the same spot and sit on top of each other.
    const tips = [tech.hasTooltip && 'Used in this portfolio', tech.certification].filter(
      (t): t is string => Boolean(t),
    )
    const tipOpen = openTip === index
    const toggleTip = () => setOpenTip((cur) => (cur === index ? null : index))
    const below = tipBelow.has(index)

    return (
      <div
        key={tech.name}
        onPointerEnter={tips.length > 0 ? (e) => placeTip(index, e.currentTarget) : undefined}
        onFocus={tips.length > 0 ? (e) => placeTip(index, e.currentTarget) : undefined}
        className="bg-surface-1 p-3 rounded-lg flex items-center border border-gray-800 hover:border-accent-500/50 transition-colors relative group"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-accent-300 text-sm">{tech.name}</span>
            {tech.hasTooltip && (
              // The dot was an 8px mystery: what it meant lived in a hover
              // tooltip, so on a phone it meant nothing at all and to a screen
              // reader it was not there. As a button it carries its own name,
              // answers a tap, and takes focus -- with a 32px hit area pulled
              // back in by a negative margin so the row does not shift.
              // The skill is in the name because five of these sit in one list,
              // and tabbing through them a screen reader said the same four
              // words five times.
              <button
                type="button"
                data-ya="about.tech.tooltip"
                aria-label={`${tech.name}: used in this portfolio`}
                aria-expanded={tipOpen}
                onClick={toggleTip}
                className="-m-2.5 grid h-8 w-8 place-items-center rounded-full"
              >
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse motion-reduce:animate-none" />
              </button>
            )}
            {tech.hasHeart && (
              // Named like its twin in Not Yet, which already says "Broken
              // heart". Without a name it told a screen reader nothing.
              <svg
                className="w-3 h-3 shrink-0 text-red-500"
                viewBox="0 0 24 24"
                fill="currentColor"
                role="img"
                aria-label="Heart"
              >
                <path d={HEART} />
              </svg>
            )}
            {tech.certification && (
              // The same marker as the blue dot, in amber and holding still. A
              // drawn badge was tried first; at this size its scalloped edge and
              // check mark smeared into one blur. The tooltip carries the name.
              <button
                type="button"
                data-ya="about.tech.cert"
                aria-label={tech.certification}
                aria-expanded={tipOpen}
                onClick={toggleTip}
                className="-m-2.5 grid h-8 w-8 place-items-center rounded-full"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
              </button>
            )}
          </div>
          <span className="text-gray-500 text-xs">{tech.description}</span>
        </div>
        {tips.length > 0 && (
          // Never wider than the card, and it grows upwards. The list is a
          // scroller, which clips sideways as well as down, so a one-line
          // tooltip wider than a left-column card lost its first few letters;
          // this one wraps instead, and a second line pushes up into the card
          // above rather than down over the name it is explaining. Where there
          // is no card above to grow into, it opens below (see placeTip).
          <div
            aria-hidden
            data-tip
            className={`absolute ${below ? 'top-[calc(100%-10px)]' : 'bottom-[calc(100%-10px)]'} left-1/2 -translate-x-1/2 w-max max-w-full text-center bg-surface-2 text-xs text-gray-300 px-3 py-2 rounded-lg border border-gray-800 transition-opacity z-10 pointer-events-none ${
              tipOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100'
            }`}
          >
            {tips.map((t) => (
              <div key={t}>{t}</div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const scrollerRef = useRef<HTMLDivElement>(null)
  const topFadeRef = useRef<HTMLDivElement>(null)
  const bottomFadeRef = useRef<HTMLDivElement>(null)
  const fadeFrame = useRef<number | null>(null)

  /**
   * Picks the side a card's tooltip opens on, when the pointer arrives or
   * focus lands, before it fades in.
   *
   * Above is the default, but a card at the top of the visible list has
   * nothing above it to grow into. On wider screens the scroller's top edge
   * cut the tooltip off (and once scrolled, the top fade covered it); on a
   * phone it sat over the Skills / Not Yet toggle. There it opens below.
   */
  const placeTip = (index: number, card: HTMLElement) => {
    const tip = card.querySelector<HTMLElement>('[data-tip]')
    const list = scrollerRef.current
    if (!tip || !list) return
    const fade = topFadeRef.current
    const fadeHeight = fade?.style.opacity === '1' ? fade.offsetHeight : 0
    const room = card.getBoundingClientRect().top - (list.getBoundingClientRect().top + fadeHeight)
    // The tooltip overlaps its own card by 10px, so it needs that much less.
    const below = room < tip.offsetHeight - 10
    setTipBelow((cur) => {
      if (cur.has(index) === below) return cur
      const next = new Set(cur)
      if (below) next.add(index)
      else next.delete(index)
      return next
    })
  }

  /** Paint the scroll-fade overlays from where the list is sitting right now. */
  const syncFades = useCallback(() => {
    fadeFrame.current = null
    const el = scrollerRef.current
    if (!el) return
    const atTop = el.scrollTop <= 5
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 5
    if (topFadeRef.current) topFadeRef.current.style.opacity = atTop ? '0' : '1'
    if (bottomFadeRef.current) bottomFadeRef.current.style.opacity = atBottom ? '0' : '1'
  }, [])

  // A finger drag fires scroll far more often than the screen refreshes, and
  // the old handler answered every single one with two document-wide id
  // lookups and a fresh read of scrollHeight. Coalescing to one update per
  // frame does the same work at the only rate it can actually be seen at --
  // and inside rAF the reads land before the browser's own layout pass rather
  // than in the middle of the gesture.
  const handleScroll = useCallback(() => {
    if (fadeFrame.current === null) fadeFrame.current = requestAnimationFrame(syncFades)
  }, [syncFades])

  useEffect(() => () => {
    if (fadeFrame.current !== null) cancelAnimationFrame(fadeFrame.current)
  }, [])

  // The list remounts on a view swap and comes back scrolled to the top, so the
  // overlays have to be told. Measuring beats assuming: a short list that does
  // not scroll at all should show neither fade, and the old code hardcoded the
  // bottom one on.
  useEffect(() => {
    syncFades()
    // The indices belong to the list that just left; carrying one over would
    // open a tooltip on whatever happens to sit in that slot now.
    setOpenTip(null)
    // Likewise the open state: Not Yet should not arrive already unfolded
    // because Skills was.
    setExpanded(false)
  }, [rendered, syncFades])

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <div className="flex justify-center mb-3">
          {/* The sliding pill shows which list is up only to those who can see
              it. aria-pressed says the same out loud: "Skills, pressed". Toggle
              buttons rather than tabs, so Tab still reaches both and every
              switch is a click the tracker counts. */}
          <div
            role="group"
            aria-label="Which list to show"
            className="relative inline-grid grid-cols-2 bg-surface-2 border border-gray-800 rounded-full p-0.5"
          >
            {/* Same sliding highlight as the top nav: equal grid columns mean a
                whole-width translate always lands on the other segment. */}
            <span
              aria-hidden
              className="absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-full bg-accent-500 will-change-transform transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(${VIEWS.findIndex((v) => v.id === view) * 100}%)` }}
            />
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                data-ya="about.tech.view"
                data-ya-key={v.id}
                aria-pressed={view === v.id}
                onClick={() => setView(v.id)}
                className={`relative z-10 inline-flex items-center justify-center px-4 py-2 rounded-full text-sm font-medium leading-none transition-colors duration-300 ${
                  view === v.id ? 'text-accent-fg' : 'text-gray-400 hover:text-ink'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-0.5 w-8 mx-auto rounded-full bg-accent-500" />
      </div>

      {/* Same as Work Experience: below 745px the card is the width of the
          screen, so the list stops being a scroller and grows to its content.
          What that content is depends on the button below it. */}
      <div className="flex-1 relative min-[745px]:min-h-[400px] md:min-h-[600px] lg:min-h-0">
        <div
          key={rendered}
          ref={scrollerRef}
          className={`min-[745px]:absolute min-[745px]:inset-0 min-[745px]:overflow-y-auto card-scroll scroll-smooth ${swapClasses(shown)}`}
          onScroll={handleScroll}
        >
          {rendered === 'skills' ? (
            <>
              <div className="grid grid-cols-2 gap-3 pr-2 min-[745px]:pb-3">
                {shownItems.map((t, i) => techCard(t as TechItem, i))}
              </div>
              {restItems.length > 0 && (
                <CollapsedTail open={expanded}>
                  {/* pt-3 stands in for the gap-3 that no longer reaches across
                      the seam between the two grids. */}
                  <div className="grid grid-cols-2 gap-3 pt-3 pr-2">
                    {restItems.map((t, i) => techCard(t as TechItem, i + OPEN_ON_PHONE.skills))}
                  </div>
                </CollapsedTail>
              )}
            </>
          ) : (
            <>
              <div className="space-y-2 pr-2 min-[745px]:pb-3">
                {shownItems.map((g) => growthCard(g as GrowthItem))}
              </div>
              {restItems.length > 0 && (
                <CollapsedTail open={expanded}>
                  <div className="space-y-2 pt-2 pr-2">
                    {restItems.map((g) => growthCard(g as GrowthItem))}
                  </div>
                </CollapsedTail>
              )}
            </>
          )}
          {restItems.length > 0 && (
            <ShowMore
              name="tech-stack"
              open={expanded}
              hidden={restItems.length}
              onToggle={() => setExpanded((v) => !v)}
            />
          )}
        </div>
        <div ref={topFadeRef} className="hidden min-[745px]:block absolute top-0 left-0 right-2 h-12 bg-surface-1 edge-fade-top pointer-events-none transition-opacity duration-500 opacity-0" />
        <div ref={bottomFadeRef} className="hidden min-[745px]:block absolute bottom-0 left-0 right-2 h-12 bg-surface-1 edge-fade-bottom pointer-events-none transition-opacity duration-500" />
      </div>
    </div>
  )
}

export default TechStack
