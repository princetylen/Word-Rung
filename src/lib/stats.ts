export type Stats = {
  played: number
  solved: number
  streak: number
  best: number
  perfect: number
  lastSolvedDay: string | null
}

export type Progress = {
  dayKey: string
  chain: string[]
  done: boolean
}

const STATS_KEY = "word-rung-stats"
const PROGRESS_KEY = "word-rung-progress"

const DEFAULT_STATS: Stats = {
  played: 0,
  solved: 0,
  streak: 0,
  best: 0,
  perfect: 0,
  lastSolvedDay: null,
}

export function loadStats(): Stats {
  try {
    const saved = localStorage.getItem(STATS_KEY)

    if (!saved) {
      return { ...DEFAULT_STATS }
    }

    return {
      ...DEFAULT_STATS,
      ...JSON.parse(saved),
    }
  } catch {
    return { ...DEFAULT_STATS }
  }
}

function saveStats(stats: Stats) {
  localStorage.setItem(
    STATS_KEY,
    JSON.stringify(stats)
  )
}

function previousDay(dayKey: string) {
  const date = new Date(`${dayKey}T00:00:00Z`)

  date.setUTCDate(
    date.getUTCDate() - 1
  )

  return date.toISOString().slice(0, 10)
}

export function recordDailySolve(
  dayKey: string,
  moves: number,
  par: number
) {
  const stats = loadStats()

  // Don't count the same daily puzzle twice.
  if (stats.lastSolvedDay === dayKey) {
    return stats
  }

  const yesterday = previousDay(dayKey)

  const newStreak =
    stats.lastSolvedDay === yesterday
      ? stats.streak + 1
      : 1

  const updated: Stats = {
    played: stats.played + 1,
    solved: stats.solved + 1,
    streak: newStreak,
    best: Math.max(
      stats.best,
      newStreak
    ),
    perfect:
      stats.perfect +
      (moves <= par ? 1 : 0),
    lastSolvedDay: dayKey,
  }

  saveStats(updated)

  return updated
}

export function recordDailyPlayed(
  dayKey: string
) {
  const stats = loadStats()

  if (stats.lastSolvedDay === dayKey) {
    return stats
  }

  const updated: Stats = {
    ...stats,
    played: stats.played + 1,
  }

  saveStats(updated)

  return updated
}

export function loadProgress(
  dayKey: string
): Progress | null {
  try {
    const saved = localStorage.getItem(
      PROGRESS_KEY
    )

    if (!saved) {
      return null
    }

    const progress = JSON.parse(saved) as Progress

    if (progress.dayKey !== dayKey) {
      return null
    }

    return progress
  } catch {
    return null
  }
}

export function saveProgress(
  progress: Progress
) {
  localStorage.setItem(
    PROGRESS_KEY,
    JSON.stringify(progress)
  )
}

export function clearProgress() {
  localStorage.removeItem(
    PROGRESS_KEY
  )
}