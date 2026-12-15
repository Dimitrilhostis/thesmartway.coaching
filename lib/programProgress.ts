import type { Program } from '@/lib/types'

const DAY_MS = 86400000

/** Semaine en cours / total, calculées depuis start_date et week_count. */
export function getWeekProgress(program: Program, today = new Date()) {
  const total = program.week_count || program.weeks?.length || 0
  if (!program.start_date || !total) return { current: null as number | null, total: total || null, percent: 0, started: false }
  const start = new Date(program.start_date)
  const diff = Math.floor((today.getTime() - start.getTime()) / DAY_MS)
  if (diff < 0) return { current: 0, total, percent: 0, started: false }
  const current = Math.min(Math.floor(diff / 7) + 1, total)
  const percent = Math.min(100, Math.round((diff / (total * 7)) * 100))
  return { current, total, percent, started: true }
}
