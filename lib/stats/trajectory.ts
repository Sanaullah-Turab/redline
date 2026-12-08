import { cache } from 'react'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { predictions } from '@/lib/db/schema'
import { getActiveSeason, getSchedule } from '@/lib/f1'
import { getStandings } from './standings'

export type TrajectoryRound = { round: number; raceName: string }

export type TrajectoryPoint = { gained: number; total: number; rank: number; played: boolean }

export type TrajectoryExtreme = { index: number; value: number }

export type TrajectorySeries = {
  id: string
  name: string
  rank: number
  points: number
  path: TrajectoryPoint[]
  bestRound: TrajectoryExtreme | null
  worstRound: TrajectoryExtreme | null
  peakRank: TrajectoryExtreme | null
  lowRank: TrajectoryExtreme | null
}

export type TrajectoryData = { rounds: TrajectoryRound[]; series: TrajectorySeries[] }

function competitionRanks(totals: number[]): number[] {
  const order = totals.map((total, index) => ({ total, index })).sort((a, b) => b.total - a.total)
  const ranks = new Array<number>(totals.length)
  order.forEach((entry, position) => {
    ranks[entry.index] = position > 0 && entry.total === order[position - 1].total ? ranks[order[position - 1].index] : position + 1
  })
  return ranks
}

function extreme(values: { index: number; value: number }[], pick: (a: number, b: number) => boolean): TrajectoryExtreme | null {
  let found: TrajectoryExtreme | null = null
  for (const entry of values) if (!found || pick(entry.value, found.value)) found = entry
  return found
}

export const getTrajectory = cache(async (): Promise<TrajectoryData> => {
  const season = await getActiveSeason()
  const [standings, schedule, rows] = await Promise.all([
    getStandings(),
    getSchedule(),
    db
      .select({
        userId: predictions.userId,
        round: predictions.round,
        points: sql<number>`coalesce(sum(${predictions.points}), 0)::int`,
      })
      .from(predictions)
      .where(and(eq(predictions.season, season), eq(predictions.scored, true)))
      .groupBy(predictions.userId, predictions.round),
  ])

  const participants = standings.filter((row) => row.scored > 0)
  const roundNumbers = [...new Set(rows.map((row) => row.round))].sort((a, b) => a - b)
  if (!participants.length || !roundNumbers.length) return { rounds: [], series: [] }

  const raceNames = new Map(schedule.map((race) => [race.round, race.name]))
  const rounds = roundNumbers.map((round) => ({ round, raceName: raceNames.get(round) ?? `Round ${round}` }))
  const roundIndex = new Map(roundNumbers.map((round, index) => [round, index]))
  const userIndex = new Map(participants.map((row, index) => [row.id, index]))

  const gained = participants.map(() => new Array<number | null>(roundNumbers.length).fill(null))
  for (const row of rows) {
    const u = userIndex.get(row.userId)
    const r = roundIndex.get(row.round)
    if (u !== undefined && r !== undefined) gained[u][r] = row.points
  }

  const running = new Array<number>(participants.length).fill(0)
  const paths: TrajectoryPoint[][] = participants.map(() => [])
  for (let r = 0; r < roundNumbers.length; r++) {
    for (let u = 0; u < participants.length; u++) running[u] += gained[u][r] ?? 0
    const ranks = competitionRanks(running)
    for (let u = 0; u < participants.length; u++) {
      paths[u].push({ gained: gained[u][r] ?? 0, total: running[u], rank: ranks[u], played: gained[u][r] !== null })
    }
  }

  const finalRanks = competitionRanks(running)
  const series = participants.map((row, u) => {
    const path = paths[u]
    const firstPlayed = path.findIndex((point) => point.played)
    const played = path.flatMap((point, index) => (point.played ? [{ index, value: point.gained }] : []))
    const active = firstPlayed < 0 ? [] : path.slice(firstPlayed).map((point, offset) => ({ index: firstPlayed + offset, value: point.rank }))
    const bestRound = extreme(played, (a, b) => a > b)
    const worstRound = extreme(played, (a, b) => a < b)
    const peakRank = extreme(active, (a, b) => a < b)
    const lowRank = extreme(active, (a, b) => a > b)
    return {
      id: row.id,
      name: row.name,
      rank: finalRanks[u],
      points: running[u],
      path,
      bestRound,
      worstRound: worstRound && bestRound && worstRound.value === bestRound.value ? null : worstRound,
      peakRank,
      lowRank: lowRank && peakRank && lowRank.value === peakRank.value ? null : lowRank,
    }
  })

  series.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
  return { rounds, series }
})
