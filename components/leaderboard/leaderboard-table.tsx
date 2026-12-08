import Link from 'next/link'
import { Trophy } from 'lucide-react'
import { ChampionTag, ReigningPlate, TitleCountBadge } from '@/components/champion-badges'
import type { ChampionshipStatus, RankedStanding } from '@/lib/stats'

function formatGap(row: RankedStanding): string {
  if (row.isLeader) return '-'
  if (row.gap === 0) return '0'
  return `-${row.gap}`
}

export function LeaderboardTable({
  rows,
  meId,
  championship,
}: {
  rows: RankedStanding[]
  meId?: string
  championship: ChampionshipStatus
}) {
  if (!rows.length) {
    return (
      <div className="empty-grid">
        <Trophy />
        <p>No contenders yet. Create an account to take the first grid slot.</p>
      </div>
    )
  }

  const leaderPoints = rows[0].points
  const championIds = new Set(championship.champions.map((c) => c.id))
  const reigningIds = new Set(championship.reigning?.champions.map((c) => c.id) ?? [])

  return (
    <div className="leaderboard">
      <div className="lb-grid lb-head" aria-hidden="true">
        <span>POS</span>
        <span>PLAYER</span>
        <span className="lb-num lb-titles">TITLES</span>
        <span className="lb-num">POINTS</span>
        <span className="lb-num">GAP</span>
        <span className="lb-num">ACCURACY</span>
      </div>
      <ol>
        {rows.map((row, index) => {
          const share = leaderPoints > 0 ? Math.round((row.points / leaderPoints) * 100) : 0
          const isChampion = championIds.has(row.id)
          const isReigning = !isChampion && reigningIds.has(row.id) && Boolean(championship.reigning)
          const isMe = row.id === meId
          const hasTitles = row.titles > 0
          const hasTags = isChampion || isReigning || isMe || hasTitles
          return (
            <li key={row.id}>
              <Link
                href={`/profile/${row.id}`}
                className="lb-grid lb-row rise"
                data-leader={row.isLeader}
                data-me={isMe}
                data-rank={row.rank}
                style={{ '--i': Math.min(index, 12), '--share': `${share}%` } as React.CSSProperties}
              >
                <span className="lb-rank">{row.rank}</span>
                <span className="lb-player">
                  <span className="lb-name">
                    <b>{row.name}</b>
                    {hasTags && (
                      <span className="lb-tags">
                        {isChampion ? (
                          <ChampionTag season={championship.season} />
                        ) : (
                          isReigning && championship.reigning && <ReigningPlate season={championship.reigning.season} />
                        )}
                        {isMe && (
                          <span className="pill lb-you-pill" data-tone="live">
                            YOU
                          </span>
                        )}
                        {hasTitles && (
                          <span className="lb-titles-mobile">
                            <TitleCountBadge count={row.titles} seasons={row.titleSeasons} />
                          </span>
                        )}
                      </span>
                    )}
                  </span>
                  <small className="lb-sessions">
                    {row.scored} scored {row.scored === 1 ? 'session' : 'sessions'}
                  </small>
                </span>
                <span
                  className="lb-num lb-metric lb-titles"
                  data-has-titles={hasTitles}
                  title={row.titleSeasons.length ? `Titles won: ${row.titleSeasons.join(', ')}` : 'No titles yet'}
                >
                  {row.titles}
                </span>
                <span className="lb-num lb-metric lb-points">{row.points}</span>
                <span className="lb-num lb-metric lb-gap">{formatGap(row)}</span>
                <span className="lb-num lb-metric lb-accuracy">{row.accuracy}%</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
