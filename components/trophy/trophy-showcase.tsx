'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Award, Trophy } from 'lucide-react'
import { TitleCountBadge } from '@/components/champion-badges'
import type { ChampionshipTitleRecord, PlayerTitleHolder } from '@/lib/titles'
import { F1Trophy, type SeasonTitlesGroup } from './f1-trophy'

export function TrophyShowcase({
  titles,
  holders,
  activeSeason,
  meId,
}: {
  titles: ChampionshipTitleRecord[]
  holders: PlayerTitleHolder[]
  activeSeason: number
  meId?: string | null
}) {
  const groups = useMemo<SeasonTitlesGroup[]>(() => {
    const bySeason = new Map<number, ChampionshipTitleRecord[]>()
    for (const title of titles) {
      const list = bySeason.get(title.season) ?? []
      list.push(title)
      bySeason.set(title.season, list)
    }
    return Array.from(bySeason.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([season, champions]) => ({ season, champions }))
  }, [titles])

  const holderMap = useMemo(() => new Map(holders.map((h) => [h.userId, h])), [holders])
  const [selectedSeason, setSelectedSeason] = useState<number | null>(groups[0]?.season ?? null)

  const activeGroup = groups.find((g) => g.season === selectedSeason) ?? groups[0] ?? null
  const primaryChampion = activeGroup?.champions[0] ?? null
  const shared = (activeGroup?.champions.length ?? 0) > 1

  return (
    <div className="flex flex-col gap-12">
      <div className="trophy-stage">
        <div className="trophy-pedestal-card rise" style={{ '--i': 0 } as React.CSSProperties}>
          <div className="trophy-spotlights" aria-hidden="true">
            <span className="trophy-spot-beam trophy-spot-beam--left" />
            <span className="trophy-spot-beam trophy-spot-beam--right" />
            <span className="trophy-spot-core-beam trophy-spot-core-beam--left" />
            <span className="trophy-spot-core-beam trophy-spot-core-beam--right" />
            <span className="trophy-spot-core" />
          </div>
          <div className="trophy-red-table" aria-hidden="true">
            <div className="trophy-red-skirt" />
            <div className="trophy-red-top" />
            <span className="trophy-table-hotspot" />
            <span className="trophy-cast-shadow trophy-cast-shadow--left" />
            <span className="trophy-cast-shadow trophy-cast-shadow--right" />
          </div>
          <F1Trophy groups={groups} selectedSeason={activeGroup?.season ?? null} onSelectSeason={setSelectedSeason} />
          {groups.length > 0 && (
            <div className="trophy-year-pills" role="group" aria-label="Select championship year">
              {groups.map((group) => (
                <button
                  key={group.season}
                  type="button"
                  className="trophy-year-pill"
                  aria-pressed={group.season === activeGroup?.season}
                  onClick={() => setSelectedSeason(group.season)}
                >
                  {group.season}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="trophy-dossier rise" style={{ '--i': 1 } as React.CSSProperties}>
          {activeGroup && primaryChampion ? (
            <>
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow">
                    {activeGroup.season} WORLD {shared ? 'CHAMPIONS' : 'CHAMPION'}
                  </p>
                  <span className="trophy-season-chip">SEASON {activeGroup.season}</span>
                </div>

                <div className="flex flex-col gap-3">
                  {activeGroup.champions.map((champion) => {
                    const holder = holderMap.get(champion.userId)
                    return (
                      <div key={champion.id} className="trophy-signature-plate">
                        <span className="trophy-signature-word">{champion.userName}</span>
                        <svg viewBox="0 0 220 14" className="trophy-signature-stroke" aria-hidden="true">
                          <path
                            d="M4 10 Q75 2 155 8 T216 5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="mt-1 flex flex-wrap items-center gap-2.5">
                          <Link
                            href={`/profile/${champion.userId}`}
                            className="font-mono text-xl font-black uppercase italic text-white transition-colors hover:text-[var(--gold)]"
                          >
                            {champion.userName}
                          </Link>
                          {holder && <TitleCountBadge count={holder.count} seasons={holder.seasons} />}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {shared && (
                  <p className="text-sm text-muted-foreground">
                    Championship title shared on equal final points.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-5">
                <div className="trophy-dossier-stats">
                  <div className="trophy-dossier-metric">
                    <span>Points</span>
                    <strong>{primaryChampion.points}</strong>
                  </div>
                  <div className="trophy-dossier-metric">
                    <span>Scored</span>
                    <strong>{primaryChampion.scoredSessions || '-'}</strong>
                  </div>
                  <div className="trophy-dossier-metric">
                    <span>Rounds</span>
                    <strong>{primaryChampion.rounds || '-'}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <small className="text-xs text-muted-foreground">
                    Engraved {new Date(primaryChampion.awardedAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </small>
                  <div className="flex flex-wrap gap-2.5">
                    <Link href={`/profile/${primaryChampion.userId}`} className="button-secondary">
                      Champion profile <ArrowRight aria-hidden="true" />
                    </Link>
                    <Link href="/leaderboard" className="button-primary">
                      Leaderboard <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <p className="eyebrow">{activeSeason} CHAMPIONSHIP</p>
                <h2 className="font-mono text-3xl font-black uppercase italic text-white md:text-4xl">
                  Awaiting first engraving
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Once the final race of the {activeSeason} season is scored, the champion&apos;s signature, season year, and final points total are permanently engraved onto the trophy.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/leaderboard" className="button-primary">
                  View standings <ArrowRight aria-hidden="true" />
                </Link>
                <Link href="/calendar" className="button-secondary">
                  Race calendar <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {groups.length > 0 && (
        <section className="flex flex-col gap-4" aria-label="Championship archive by year">
          <div className="section-heading mt-0">
            <div>
              <p className="eyebrow">TITLE ARCHIVE</p>
              <h2>Champions by year</h2>
            </div>
            <span className="text-sm text-muted-foreground">
              {groups.length} {groups.length === 1 ? 'season engraved' : 'seasons engraved'}
            </span>
          </div>

          <div className="trophy-archive-grid">
            {groups.map((group) => {
              const selected = group.season === activeGroup?.season
              const first = group.champions[0]
              return (
                <button
                  key={group.season}
                  type="button"
                  className="trophy-archive-card"
                  data-selected={selected}
                  onClick={() => setSelectedSeason(group.season)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="trophy-season-chip">{group.season}</span>
                    <span className="font-mono text-sm font-bold text-white/90">{first.points} pts</span>
                  </div>
                  <span className="trophy-archive-sig">
                    {group.champions.map((c) => c.userName).join(' & ')}
                  </span>
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-white">
                      {group.champions.map((c) => c.userName).join(' & ')}
                    </span>
                    <span>{first.rounds ? `${first.rounds} rounds` : 'Season complete'}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="panel" aria-label="All-time title count">
        <div className="panel-heading">
          <div className="flex items-center gap-2.5">
            <Award className="text-[var(--gold)]" aria-hidden="true" />
            <h2>All-time title count</h2>
          </div>
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            {holders.length} {holders.length === 1 ? 'champion' : 'champions'}
          </span>
        </div>

        {holders.length > 0 ? (
          <ol className="flex flex-col">
            {holders.map((holder, index) => {
              const isMe = holder.userId === meId
              return (
                <li key={holder.userId} className="trophy-holders-row">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="rank">{index + 1}</span>
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                      <Link
                        href={`/profile/${holder.userId}`}
                        className="truncate font-semibold text-white transition-colors hover:text-[var(--gold)]"
                      >
                        {holder.userName}
                      </Link>
                      {isMe && (
                        <span className="pill" data-tone="live">
                          YOU
                        </span>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        {holder.seasons.map((yr) => (
                          <button
                            key={yr}
                            type="button"
                            className="trophy-season-chip"
                            onClick={() => setSelectedSeason(yr)}
                          >
                            {yr}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-lg font-extrabold text-[var(--gold)]">
                    <Trophy className="size-4" aria-hidden="true" />
                    <span>
                      {holder.count} {holder.count === 1 ? 'title' : 'titles'}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="text-muted-foreground">No championship titles saved yet.</p>
        )}
      </section>
    </div>
  )
}
