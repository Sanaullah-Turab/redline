import { cache } from 'react'
import { getActiveSeason } from '@/lib/f1'
import { getChampionshipTitles, isSeasonComplete } from '@/lib/titles'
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

export const getChampionship = cache(async (): Promise<ChampionshipStatus> => {
  const season = await getActiveSeason()
  const [complete, standings, titles] = await Promise.all([isSeasonComplete(season), getStandings(), getChampionshipTitles()])
  const champions = complete ? topScorers(standings.map(({ id, name, points }) => ({ id, name, points }))) : []
  const previous = titles
    .filter((entry) => entry.season === season - 1)
    .map((entry) => ({ id: entry.userId, name: entry.userName, points: entry.points }))
  const reigning = champions.length
    ? { season, champions }
    : previous.length
      ? { season: season - 1, champions: previous }
      : null
  return { season, complete, champions, reigning }
})
