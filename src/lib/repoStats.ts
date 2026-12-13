// Stars, language and last push for the projects that name a `repo`.
//
// Fetched from GitHub at build time (scripts/repo-stats.ts) and written into
// the bundle by vite.config.ts, so a visitor's browser never asks GitHub for
// them. A repo whose lookup failed is simply missing, and its card shows the
// hand-written data alone.

export interface RepoStats {
  stars: number
  language: string | null
  /** ISO timestamp of the last push to any branch. */
  pushedAt: string
}

declare const __REPO_STATS__: Record<string, RepoStats | undefined>

export const repoStats = __REPO_STATS__
