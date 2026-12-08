import { cache } from 'react'
import { and, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { eventResults, predictions, user } from '@/lib/db/schema'
import { getActiveSeason, getSchedule } from '@/lib/f1'
import { getStandings } from './standings'

export type ChampionEntry = { id: string; name: string; points: number }

export type ChampionshipStatus = {
  season: number
  complete: boolean
  champions: ChampionEntry[]
  reigning: { season: number; champions: ChampionEntry[] } | null
}

function topScorers(rows: ChampionEntry[]): ChampionEntry[] {
  const top = rows[0]?.points ?? 0
  if (top <= 0) return []
  return rows.filter((row) => row.points === top)
}

async function isSeasonComplete(season: number): Promise<boolean> {
  const schedule = await getSchedule(season)
  if (!schedule.length) return false
  const finalRound = Math.max(...schedule.map((race) => race.round))
  const [row] = await db
    .select({ id: eventResults.id })
    .from(eventResults)
    .where(and(eq(eventResults.season, season), eq(eventResults.round, finalRound), eq(eventResults.sessionType, 'race')))
    .limit(1)
  return Boolean(row)
}

async function getSeasonChampions(season: number): Promise<ChampionEntry[]> {
  const total = sql<number>`coalesce(sum(${predictions.points}), 0)::int`
  const rows = await db
    .select({ id: user.id, name: user.name, points: total })
    .from(predictions)
    .innerJoin(user, eq(predictions.userId, user.id))
    .where(and(eq(predictions.season, season), eq(predictions.scored, true)))
    .groupBy(user.id, user.name)
    .orderBy(desc(total), user.name)
  return topScorers(rows)
}

export const getChampionship = cache(async (): Promise<ChampionshipStatus> => {
  const season = await getActiveSeason()
  const [complete, standings, previous] = await Promise.all([isSeasonComplete(season), getStandings(), getSeasonChampions(season - 1)])
  const champions = complete ? topScorers(standings.map(({ id, name, points }) => ({ id, name, points }))) : []
  const reigning = champions.length
    ? { season, champions }
    : previous.length
      ? { season: season - 1, champions: previous }
      : null
  return { season, complete, champions, reigning }
})
