// Build-time lookup of live GitHub data for the project cards.
//
// vite.config.ts calls this, and a build loads that config twice: once for the
// site, once for the prerender bundle. The one-hour file cache is what keeps
// both on the same numbers and GitHub at one request per repo per hour on this
// machine. Failures are cached too, for the same reason: an API that has just
// said no should not be asked again by the second half of the same build.
//
// Nothing here may fail the build. Every problem ends as a missing entry, and
// the card falls back to its hand-written data.

import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { dirname, resolve } from 'path'
import type { RepoStats } from '../src/lib/repoStats'

const CACHE = resolve('node_modules/.cache/repo-stats.json')
const MAX_AGE_MS = 60 * 60 * 1000
const TIMEOUT_MS = 3000

type Cache = Record<string, { at: number; stats: RepoStats | null } | undefined>

function readCache(): Cache {
  try {
    return (JSON.parse(readFileSync(CACHE, 'utf8')) as Cache | null) ?? {}
  } catch {
    return {}
  }
}

function writeCache(cache: Cache) {
  try {
    mkdirSync(dirname(CACHE), { recursive: true })
    writeFileSync(CACHE, JSON.stringify(cache))
  } catch {
    console.warn('GitHub stats: could not write the cache; the next build will ask again.')
  }
}

const request = (repo: string, token?: string) =>
  fetch(`https://api.github.com/repos/${repo}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'yananer.dev-build',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })

async function lookup(repo: string, token?: string): Promise<RepoStats | null> {
  try {
    let res = await request(repo, token)
    if (res.status === 401 && token) {
      console.warn(`GitHub stats: GITHUB_TOKEN was rejected for ${repo}; retrying without it.`)
      res = await request(repo)
    }
    if (!res.ok) {
      console.warn(`GitHub stats: ${repo} answered ${res.status}; its card goes without.`)
      return null
    }
    const d = (await res.json()) as Record<string, unknown>
    // A date that does not parse would throw in the card, so it counts as a failure.
    if (typeof d.stargazers_count !== 'number' || typeof d.pushed_at !== 'string' || !Date.parse(d.pushed_at)) {
      console.warn(`GitHub stats: ${repo} answered in an unexpected shape; its card goes without.`)
      return null
    }
    return {
      stars: d.stargazers_count,
      language: typeof d.language === 'string' ? d.language : null,
      pushedAt: d.pushed_at,
    }
  } catch (e) {
    // The name only, never the message: for a malformed token, fetch quotes the
    // whole Authorization header in it.
    console.warn(`GitHub stats: ${repo} failed (${e instanceof Error ? e.name : 'error'}); its card goes without.`)
    return null
  }
}

export async function getRepoStats(repos: string[], token?: string): Promise<Record<string, RepoStats>> {
  const cached = readCache()
  const now = Date.now()
  const entries = await Promise.all(
    repos.map(async (repo) => {
      const hit = cached[repo]
      const fresh = hit && now - hit.at < MAX_AGE_MS
      return [repo, fresh ? hit : { at: now, stats: await lookup(repo, token) }] as const
    }),
  )
  writeCache(Object.fromEntries(entries))
  return Object.fromEntries(entries.flatMap(([repo, { stats }]) => (stats ? [[repo, stats]] : [])))
}
