import { Suspense, lazy, useRef, useState } from 'react'
import { profile } from '../data/profile'

// Lazy, because the notice and its text are ~5KB that every visitor would
// otherwise download so that roughly none of them can read it. It is one click
// behind a footer link; a fetch at that moment is imperceptible.
const PrivacyModal = lazy(() => import('./PrivacyModal'))

const Footer = ({ className = '' }: { className?: string }) => {
  const [privacyOpen, setPrivacyOpen] = useState(false)
  // Sisyphus pushes while the pointer is on him. When it leaves, he finishes the
  // turn he is in and stops where the loop starts, on his resting pose, instead
  // of snapping back to it mid-step. CSS alone can only stop at once, so the
  // stop waits here for the animation to report the end of a loop.
  const [pushing, setPushing] = useState(false)
  const stopAtLoopEnd = useRef(false)

  return (
    <footer className={`w-full bg-surface-0 py-6 ${className}`}>
      <div className="w-full max-w-[1400px] mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-400 text-sm">
          <p className="text-center sm:text-left flex items-center gap-2 sm:flex-1">
            <span>
              {new Date().getFullYear()} {profile.name}.
            </span>
            {/* Deliberately understated. The obligation is that someone looking
                for this can find it, not that everyone is made to read it. */}
            <button
              data-ya="footer.privacy"
              onClick={() => setPrivacyOpen(true)}
              className="text-gray-500 hover:text-gray-300 underline underline-offset-2 decoration-gray-700 transition-colors"
            >
              Privacy
            </button>
          </p>
          {/* Sisyphus; the drawing and its hover animation live in index.css.
              The two halves of the line share the rest of it equally, so the
              drawing sits exactly in the middle. On a phone the line stacks, and
              the drawing goes last. Keep the space before the ${...}: Tailwind
              reads class names out of this file as plain text, and a class glued
              to the placeholder is never generated. */}
          <div
            aria-hidden="true"
            className={`sisyphus shrink-0 order-last sm:order-none ${pushing ? 'is-pushing' : ''}`}
            onPointerEnter={() => {
              stopAtLoopEnd.current = false
              setPushing(true)
            }}
            onPointerLeave={() => {
              stopAtLoopEnd.current = true
            }}
            onAnimationIteration={() => {
              if (stopAtLoopEnd.current) setPushing(false)
            }}
          />
          <div className="flex items-center gap-2 sm:flex-1 sm:justify-end">
            <span>Source code available on</span>
            <a
              data-ya="footer.source"
              href={profile.sourceRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Source code on GitHub (opens in a new tab)"
              className="text-accent-400 hover:text-accent-300 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.239 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </div>
      {/* No fallback: the dialog animates itself in, and a spinner for a
          same-origin chunk would flash and leave. */}
      <Suspense fallback={null}>
        {privacyOpen && <PrivacyModal open onClose={() => setPrivacyOpen(false)} />}
      </Suspense>
    </footer>
  )
}

export default Footer
