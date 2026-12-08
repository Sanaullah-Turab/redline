import { notFound } from 'next/navigation'
import { History } from 'lucide-react'
import { BarChart } from '@/components/bar-chart'
import { ChampionTag, ReigningPlate, TitleCountBadge } from '@/components/champion-badges'
import { WeekendPicksExplorer } from '@/components/picks/weekend-picks-explorer'
import { SiteHeader } from '@/components/site-header'
import { StatCard } from '@/components/stat-card'
import { sessionLabel, type SessionType } from '@/lib/f1'
import { getSession } from '@/lib/session'
import { getChampionship, getProfile, getUserWeekendPicks, MAX_POINTS_PER_SESSION } from '@/lib/stats'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const profile = await getProfile(id)
  return { title: profile ? profile.name : 'Profile' }
}

export default async function Page({ params }: Props) {
  const [{ id }, session] = await Promise.all([params, getSession()])
  const isOwner = session?.user?.id === id
  const [profile, weekendPicks, championship] = await Promise.all([
    getProfile(id, { scoredOnly: !isOwner }),
    getUserWeekendPicks(id, { scoredOnly: !isOwner }),
    getChampionship(),
  ])
  if (!profile) notFound()

  const joined = profile.joined.toLocaleDateString('en', { month: 'short', year: 'numeric' })
  const isChampion = championship.complete && championship.champions.some((c) => c.id === id)
  const isReigning = !isChampion && Boolean(championship.reigning?.champions.some((c) => c.id === id))

  return (
    <>
      <SiteHeader />
      <main>
        <section className="race-hero">
          <div className="racing-stripes" aria-hidden="true"><span /><span /><span /></div>
          <div className="profile-hero relative mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <div className="profile-avatar" aria-hidden="true">{profile.name.charAt(0).toUpperCase()}</div>
            <div className="min-w-0 flex-1">
              <p className="eyebrow">RANK {profile.rank} OF {profile.players} · JOINED {joined.toUpperCase()}</p>
              <div className="mt-2 flex items-center gap-3 max-sm:flex-col max-sm:items-start max-sm:gap-2">
                <h1 className="wrap-anywhere font-mono text-4xl font-black uppercase italic sm:text-5xl md:text-7xl">{profile.name}</h1>
                {isChampion ? (
                  <ChampionTag season={championship.season} />
                ) : (
                  isReigning && championship.reigning && <ReigningPlate season={championship.reigning.season} />
                )}
                {profile.titles > 0 && <TitleCountBadge count={profile.titles} seasons={profile.titleSeasons} />}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-10 lg:px-8">
          <div className="stat-grid">
            <StatCard index={0} label="Total points" value={profile.points} hint={`P${profile.rank} overall`} />
            <StatCard index={1} label="Accuracy" value={`${profile.accuracy}%`} hint={`of ${profile.scored * MAX_POINTS_PER_SESSION} possible`} />
            <StatCard index={2} label="Avg per session" value={profile.average} hint={`${profile.scored} scored`} />
            <StatCard index={3} label="Best session" value={profile.best} hint="highest single score" />
            <StatCard index={4} label="Entries" value={profile.picks} hint="predictions saved" />
            <StatCard
              index={5}
              label="Titles"
              value={profile.titles}
              hint={profile.titleSeasons.length ? profile.titleSeasons.join(', ') : 'no titles yet'}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.4fr_.6fr]">
            <div className="panel">
              <div className="panel-heading"><h2>Points by round</h2></div>
              {profile.rounds.length ? <BarChart data={profile.rounds.map((r) => ({ label: `R${r.round}`, value: r.points }))} /> : <div className="empty-grid"><History /><p>No scored rounds yet.</p></div>}
            </div>
            <div className="panel">
              <div className="panel-heading"><h2>By session</h2></div>
              <div className="flex flex-col gap-4">
                {profile.sessions.length ? profile.sessions.map((s) => {
                  const pct = Math.round((s.points / (s.scored * MAX_POINTS_PER_SESSION)) * 100)
                  return (
                    <div key={s.sessionType} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-sm font-bold"><span>{sessionLabel(s.sessionType as SessionType) ?? s.sessionType}</span><span className="font-mono">{s.points} pts · {pct}%</span></div>
                      <div className="meter"><div style={{ width: `${pct}%` }} /></div>
                    </div>
                  )
                }) : <p className="text-muted-foreground">Nothing to show yet.</p>}
              </div>
            </div>
          </div>

          <WeekendPicksExplorer
            weekends={weekendPicks}
            heading={`${profile.name}'s weekend picks`}
            eyebrow="PREDICTION LOG"
            emptyMessage={isOwner ? undefined : 'No scored predictions yet.'}
          />
        </section>
      </main>
    </>
  )
}
