import { SiteHeader } from '@/components/site-header'
import { TrophyShowcase } from '@/components/trophy/trophy-showcase'
import { getActiveSeason } from '@/lib/f1'
import { getSession } from '@/lib/session'
import { getChampionshipTitles, getTitleLeaderboard } from '@/lib/titles'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Trophy' }

export default async function Page() {
  const [titles, holders, activeSeason, session] = await Promise.all([
    getChampionshipTitles(),
    getTitleLeaderboard(),
    getActiveSeason(),
    getSession(),
  ])

  return (
    <>
      <SiteHeader />
      <main>
        <section className="race-hero">
          <div className="racing-stripes" aria-hidden="true"><span /><span /><span /></div>
          <div className="relative mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <p className="eyebrow">HALL OF CHAMPIONS</p>
            <h1 className="mt-3 font-mono text-5xl font-black uppercase italic md:text-7xl">The Trophy</h1>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Every season champion is engraved by name and year on the Redline World Championship Trophy.
            </p>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
          <TrophyShowcase
            titles={titles}
            holders={holders}
            activeSeason={activeSeason}
            meId={session?.user?.id}
          />
        </section>
      </main>
    </>
  )
}
