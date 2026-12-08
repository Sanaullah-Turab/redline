import { desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { predictions, user } from '@/lib/db/schema'
import { getActiveSeason } from '@/lib/f1'
import { accuracy, getStandings, rankStandings } from './standings'

export type RoundPoints = { round: number; points: number }
export type SessionBreakdown = { sessionType: string; points: number; scored: number }

export type Profile = {
  id: string
  name: string
  joined: Date
  rank: number
  players: number
  points: number
  scored: number
  picks: number
  best: number
  average: number
  accuracy: number
  titles: number
  titleSeasons: number[]
  rounds: RoundPoints[]
  sessions: SessionBreakdown[]
  history: { round: number; sessionType: string; points: number; scored: boolean; positions: string[] }[]
}

export async function getProfile(id: string, options?: { scoredOnly?: boolean }): Promise<Profile | null> {
  const [account] = await db.select({ id: user.id, name: user.name, joined: user.createdAt }).from(user).where(eq(user.id, id))
  if (!account) return null

  const season = await getActiveSeason()
  const [standings, rows] = await Promise.all([
    getStandings(),
    db.select().from(predictions).where(sql`${predictions.userId} = ${id} and ${predictions.season} = ${season}`).orderBy(desc(predictions.round)),
  ])

  const scoredRows = rows.filter((row) => row.scored)
  const points = scoredRows.reduce((sum, row) => sum + row.points, 0)
  const byRound = new Map<number, number>()
  const bySession = new Map<string, SessionBreakdown>()
  for (const row of scoredRows) {
    byRound.set(row.round, (byRound.get(row.round) ?? 0) + row.points)
    const entry = bySession.get(row.sessionType) ?? { sessionType: row.sessionType, points: 0, scored: 0 }
    entry.points += row.points
    entry.scored += 1
    bySession.set(row.sessionType, entry)
  }

  const ranked = rankStandings(standings)
  const myRanked = ranked.find((row) => row.id === id)
  const historyRows = options?.scoredOnly ? scoredRows : rows

  return {
    id: account.id,
    name: account.name,
    joined: account.joined,
    rank: myRanked?.rank ?? ranked.length + 1,
    players: ranked.length,
    points,
    scored: scoredRows.length,
    picks: options?.scoredOnly ? scoredRows.length : rows.length,
    best: scoredRows.reduce((max, row) => Math.max(max, row.points), 0),
    average: scoredRows.length ? Math.round((points / scoredRows.length) * 10) / 10 : 0,
    accuracy: accuracy(points, scoredRows.length),
    titles: myRanked?.titles ?? 0,
    titleSeasons: myRanked?.titleSeasons ?? [],
    rounds: [...byRound].map(([round, pts]) => ({ round, points: pts })).sort((a, b) => a.round - b.round),
    sessions: [...bySession.values()],
    history: historyRows.map(({ round, sessionType, points: pts, scored, positions }) => ({ round, sessionType, points: pts, scored, positions })),
  }
}
