import Link from 'next/link'
import { Trophy } from 'lucide-react'
import { ReigningPlate, TitleCountBadge } from '@/components/champion-badges'
import type { ChampionshipStatus, RankedStanding } from '@/lib/stats'

const PODIUM_ORDER = [1, 0, 2]

export function Podium({ rows, championship }: { rows: RankedStanding[]; championship: ChampionshipStatus }) {
  if (rows.length < 3) return null
  const championIds = new Set(championship.champions.map((c) => c.id))
  const reigningIds = new Set(championship.reigning?.champions.map((c) => c.id) ?? [])
  return (
    <div className="podium">
      {PODIUM_ORDER.map((index) => {
        const row = rows[index]
        const isChampion = championIds.has(row.id)
        return (
          <Link
            key={row.id}
            href={`/profile/${row.id}`}
            className="podium-step rise"
            data-place={row.rank}
            data-champion={isChampion}
            style={{ '--i': index + 1 } as React.CSSProperties}
          >
            {isChampion && <Trophy className="podium-trophy" aria-label={`${championship.season} champion`} />}
            <span className="place">P{row.rank}</span>
            <span className="podium-name">
              <b>{row.name}</b>
              {!isChampion && reigningIds.has(row.id) && championship.reigning && <ReigningPlate season={championship.reigning.season} />}
              {row.titles > 0 && <TitleCountBadge count={row.titles} seasons={row.titleSeasons} />}
            </span>
            <strong>{row.points}</strong>
          </Link>
        )
      })}
    </div>
  )
}
