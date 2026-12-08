import { cache } from 'react'
import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { championshipTitles, eventResults, predictions, user } from '@/lib/db/schema'
import { getSchedule } from '@/lib/f1'

export type ChampionshipTitleRecord = {
  id: number
  season: number
  userId: string
  userName: string
  points: number
  scoredSessions: number
  rounds: number
  awardedAt: Date
}

export type PlayerTitleHolder = {
  userId: string
  userName: string
  count: number
  seasons: number[]
  totalPoints: number
}

export async function isSeasonComplete(season: number): Promise<boolean> {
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

export async function refreshSeasonTitles(season: number): Promise<void> {
  const schedule = await getSchedule(season)
  if (!schedule.length) return
  const finalRound = Math.max(...schedule.map((race) => race.round))
  const [finalRace] = await db
    .select({ id: eventResults.id })
    .from(eventResults)
    .where(and(eq(eventResults.season, season), eq(eventResults.round, finalRound), eq(eventResults.sessionType, 'race')))
    .limit(1)
  if (!finalRace) return

  const totalPoints = sql<number>`coalesce(sum(${predictions.points}), 0)::int`
  const scoredCount = sql<number>`count(*)::int`
  const rows = await db
    .select({
      userId: user.id,
      userName: user.name,
      points: totalPoints,
      scoredSessions: scoredCount,
    })
    .from(predictions)
    .innerJoin(user, eq(predictions.userId, user.id))
    .where(and(eq(predictions.season, season), eq(predictions.scored, true)))
    .groupBy(user.id, user.name)
    .orderBy(desc(totalPoints), asc(user.name))

  const topPoints = rows[0]?.points ?? 0
  if (topPoints <= 0) return

  const winners = rows.filter((row) => row.points === topPoints)
  await db.transaction(async (tx) => {
    await tx.delete(championshipTitles).where(eq(championshipTitles.season, season))
    await tx.insert(championshipTitles).values(
      winners.map((winner) => ({
        season,
        userId: winner.userId,
        userName: winner.userName,
        points: winner.points,
        scoredSessions: winner.scoredSessions,
        rounds: schedule.length,
        awardedAt: new Date(),
      }))
    )
  })
}

const syncMissingSeasonTitles = cache(async (): Promise<void> => {
  const [resultSeasons, recordedSeasons] = await Promise.all([
    db.selectDistinct({ season: eventResults.season }).from(eventResults).where(eq(eventResults.sessionType, 'race')),
    db.selectDistinct({ season: championshipTitles.season }).from(championshipTitles),
  ])
  const recorded = new Set(recordedSeasons.map((row) => row.season))
  const missing = resultSeasons.map((row) => row.season).filter((season) => !recorded.has(season))
  for (const season of missing) {
    await refreshSeasonTitles(season)
  }
})

export const getChampionshipTitles = cache(async (): Promise<ChampionshipTitleRecord[]> => {
  await syncMissingSeasonTitles()
  const resolvedName = sql<string>`coalesce(${user.name}, ${championshipTitles.userName})`
  const rows = await db
    .select({
      id: championshipTitles.id,
      season: championshipTitles.season,
      userId: championshipTitles.userId,
      userName: resolvedName,
      points: championshipTitles.points,
      scoredSessions: championshipTitles.scoredSessions,
      rounds: championshipTitles.rounds,
      awardedAt: championshipTitles.awardedAt,
    })
    .from(championshipTitles)
    .leftJoin(user, eq(championshipTitles.userId, user.id))
    .orderBy(desc(championshipTitles.season), asc(resolvedName))
  return rows
})

export const getPlayerTitleCounts = cache(async (): Promise<Map<string, number[]>> => {
  const titles = await getChampionshipTitles()
  const byUser = new Map<string, number[]>()
  for (const title of titles) {
    const list = byUser.get(title.userId) ?? []
    list.push(title.season)
    byUser.set(title.userId, list)
  }
  for (const seasons of byUser.values()) {
    seasons.sort((a, b) => a - b)
  }
  return byUser
})

export const getTitleLeaderboard = cache(async (): Promise<PlayerTitleHolder[]> => {
  const titles = await getChampionshipTitles()
  const byUser = new Map<string, PlayerTitleHolder>()
  for (const title of titles) {
    const existing = byUser.get(title.userId)
    if (existing) {
      existing.count += 1
      existing.seasons.push(title.season)
      existing.totalPoints += title.points
      existing.userName = title.userName
    } else {
      byUser.set(title.userId, {
        userId: title.userId,
        userName: title.userName,
        count: 1,
        seasons: [title.season],
        totalPoints: title.points,
      })
    }
  }
  return Array.from(byUser.values())
    .map((entry) => ({ ...entry, seasons: [...entry.seasons].sort((a, b) => b - a) }))
    .sort((a, b) => b.count - a.count || b.totalPoints - a.totalPoints || a.userName.localeCompare(b.userName))
})
