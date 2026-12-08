import Link from 'next/link'
import { ArrowRight, Trophy } from 'lucide-react'
import type { ChampionshipStatus } from '@/lib/stats'

export function ReigningPlate({ season }: { season: number }) {
  return (
    <span className="champ-plate" title={`Reigning champion (${season})`} aria-label={`Reigning champion ${season}`}>
      #1
    </span>
  )
}

export function ChampionTag({ season }: { season: number }) {
  return (
    <span className="champ-tag" title={`${season} champion`}>
      <Trophy aria-hidden="true" />
      <span className="champ-tag__label">Champion</span>
    </span>
  )
}

export function TitleCountBadge({ count, seasons = [] }: { count: number; seasons?: number[] }) {
  if (count <= 0) return null
  const years = seasons.length ? ` (${seasons.join(', ')})` : ''
  const label = `${count} ${count === 1 ? 'championship title' : 'championship titles'}${years}`
  return (
    <span className="title-badge" title={label} aria-label={label}>
      <Trophy aria-hidden="true" />
      <span>{count}x</span>
    </span>
  )
}

export function ChampionBanner({ status }: { status: ChampionshipStatus }) {
  if (!status.complete || !status.champions.length) return null
  const shared = status.champions.length > 1
  const points = status.champions[0].points
  return (
    <section className="champion-banner rise" aria-label={`${status.season} champion`}>
      <span className="champion-banner__flag" aria-hidden="true" />
      <span className="champion-banner__trophy" aria-hidden="true">
        <Trophy />
      </span>
      <div className="champion-banner__body">
        <p className="eyebrow">
          {status.season} Redline World {shared ? 'Champions' : 'Champion'}
        </p>
        <div className="champion-banner__names">
          {status.champions.map((champion) => (
            <Link key={champion.id} href={`/profile/${champion.id}`}>
              {champion.name}
            </Link>
          ))}
        </div>
        <small>
          {points} {points === 1 ? 'point' : 'points'}
          {shared ? ' · title shared on equal points' : ' · season complete'}
        </small>
      </div>
      <Link href="/titles" className="button-secondary champion-banner__link">
        View titles <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  )
}
