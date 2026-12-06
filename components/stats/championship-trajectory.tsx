'use client'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { curveBumpX, curveMonotoneX, line } from 'd3-shape'
import { ArrowDownRight, ArrowUpRight, Minus, TrendingUp, Trophy } from 'lucide-react'
import { ChampionTag, ReigningPlate } from '@/components/champion-badges'
import type { ChampionshipStatus, TrajectoryData, TrajectoryExtreme, TrajectorySeries } from '@/lib/stats'

type Mode = 'points' | 'position'

const PODIUM_TONES = ['#f5c542', '#c3c7cf', '#cd7f32']
const FIELD_TONES = ['#4cc9f0', '#a78bfa', '#f472b6', '#60a5fa', '#2dd4bf', '#fb923c']
const ME_TONE = '#ff2932'
const MUTED_TONE = '#5b5e6b'
const COLORED_LIMIT = 9
const PAD = { top: 18, right: 18, bottom: 28, left: 36 }
const READOUT_LIMIT = 5

function toneFor(index: number, isMe: boolean) {
  if (isMe) return ME_TONE
  if (index < PODIUM_TONES.length) return PODIUM_TONES[index]
  if (index < COLORED_LIMIT) return FIELD_TONES[(index - PODIUM_TONES.length) % FIELD_TONES.length]
  return MUTED_TONE
}

function pointsScale(max: number) {
  const raw = Math.max(1, max / 4)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 5, 10].find((m) => m * magnitude >= raw) ?? 10) * magnitude
  const top = Math.max(step, Math.ceil(max / step) * step)
  const ticks: number[] = []
  for (let value = 0; value <= top; value += step) ticks.push(value)
  return { top, ticks }
}

function rankTicks(count: number) {
  if (count <= 8) return Array.from({ length: count }, (_, i) => i + 1)
  const step = Math.ceil((count - 1) / 5)
  const ticks: number[] = []
  for (let rank = 1; rank < count; rank += step) ticks.push(rank)
  if (count - ticks[ticks.length - 1] < step / 2) ticks.pop()
  ticks.push(count)
  return ticks
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function pts(value: number) {
  return `${value} ${value === 1 ? 'pt' : 'pts'}`
}

export function ChampionshipTrajectory({
  data,
  meId,
  championship,
}: {
  data: TrajectoryData
  meId?: string | null
  championship: ChampionshipStatus
}) {
  const { rounds, series } = data
  const containerRef = useRef<HTMLDivElement>(null)
  const filterId = `traj-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [width, setWidth] = useState(0)
  const [mode, setMode] = useState<Mode>('points')
  const [scrub, setScrub] = useState<number | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const hasMe = Boolean(meId && series.some((s) => s.id === meId))
  const [focusId, setFocusId] = useState<string | null>(hasMe ? meId! : series[0]?.id ?? null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const championIds = useMemo(() => new Set(championship.champions.map((c) => c.id)), [championship.champions])
  const reigningIds = useMemo(() => new Set(championship.reigning?.champions.map((c) => c.id) ?? []), [championship.reigning])
  const tones = useMemo(() => new Map(series.map((s, i) => [s.id, toneFor(i, s.id === meId)])), [series, meId])

  const compact = width > 0 && width < 560
  const height = compact ? 250 : 320
  const n = rounds.length
  const innerW = Math.max(1, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom

  const geometry = useMemo(() => {
    const x = (i: number) => PAD.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW)
    const maxTotal = Math.max(0, ...series.map((s) => s.points))
    const scale = pointsScale(maxTotal)
    const count = series.length
    const y =
      mode === 'points'
        ? (s: TrajectorySeries, i: number) => PAD.top + innerH - (s.path[i].total / scale.top) * innerH
        : (s: TrajectorySeries, i: number) =>
            PAD.top + (count <= 1 ? innerH / 2 : ((s.path[i].rank - 1) / (count - 1)) * innerH)
    const yTicks =
      mode === 'points'
        ? scale.ticks.map((value) => ({ label: String(value), y: PAD.top + innerH - (value / scale.top) * innerH }))
        : rankTicks(count).map((rank) => ({
            label: `P${rank}`,
            y: PAD.top + (count <= 1 ? innerH / 2 : ((rank - 1) / (count - 1)) * innerH),
          }))
    const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(innerW / 34))))
    const xTicks = rounds.flatMap((r, i) => ((n - 1 - i) % every === 0 ? [{ label: `R${r.round}`, x: x(i) }] : []))
    const generator = line<number>().curve(mode === 'points' ? curveMonotoneX : curveBumpX)
    const paths = new Map(
      series.map((s) => [s.id, generator.x((i) => x(i)).y((i) => y(s, i))(s.path.map((_, i) => i)) ?? ''])
    )
    return { x, y, yTicks, xTicks, paths }
  }, [series, rounds, mode, n, innerW, innerH])

  if (!n || !series.length) {
    return (
      <div className="panel">
        <div className="panel-heading"><h2>Championship trajectory</h2></div>
        <div className="empty-grid"><TrendingUp /><p>The trajectory appears once the first round is scored.</p></div>
      </div>
    )
  }

  const activeId = hoverId ?? focusId
  const active = series.find((s) => s.id === activeId) ?? series[0]
  const readIndex = scrub ?? n - 1
  const leader = series[0]
  const ordered = [...series].sort((a, b) => Number(a.id === active.id || a.id === meId) - Number(b.id === active.id || b.id === meId))

  const standingsAt = [...series].sort((a, b) => a.path[readIndex].rank - b.path[readIndex].rank || a.name.localeCompare(b.name))
  const readout = standingsAt.filter(
    (s, i) => i < READOUT_LIMIT || s.id === meId || s.id === active.id
  )

  function indexFromPointer(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - rect.left
    return n <= 1 ? 0 : clamp(Math.round(((px - PAD.left) / innerW) * (n - 1)), 0, n - 1)
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const delta = event.key === 'ArrowLeft' ? -1 : 1
      setScrub((prev) => clamp((prev ?? n - 1) + delta, 0, n - 1))
    } else if (event.key === 'Escape') {
      setScrub(null)
    }
  }

  const markers = buildMarkers(active, mode, rounds)

  return (
    <div className="panel traj-panel">
      <div className="panel-heading">
        <div>
          <h2>Championship trajectory</h2>
          <p className="stats-chart-Sub">
            {mode === 'points' ? 'Cumulative points after every scored round' : 'Championship position after every scored round'}
          </p>
        </div>
        <div className="stats-mode-switch traj-switch" role="tablist" aria-label="Trajectory metric">
          <button type="button" role="tab" aria-selected={mode === 'points'} className="stats-mode-btn" onClick={() => setMode('points')}>
            POINTS
          </button>
          <button type="button" role="tab" aria-selected={mode === 'position'} className="stats-mode-btn" onClick={() => setMode('position')}>
            POSITION
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="traj-chart"
        style={{ height }}
        tabIndex={0}
        role="group"
        onKeyDown={handleKey}
        aria-label="Use left and right arrow keys to scrub through rounds"
      >
        {width > 0 && (
          <>
            <svg
              width={width}
              height={height}
              role="img"
              aria-label={`Championship trajectory over ${n} ${n === 1 ? 'round' : 'rounds'}. ${leader.name} leads with ${pts(leader.points)}.`}
              onPointerDown={(event) => setScrub(indexFromPointer(event))}
              onPointerMove={(event) => setScrub(indexFromPointer(event))}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') {
                  setScrub(null)
                  setHoverId(null)
                }
              }}
            >
              <defs>
                <filter id={filterId} filterUnits="userSpaceOnUse" x={-24} y={-24} width={width + 48} height={height + 48}>
                  <feGaussianBlur stdDeviation="4" />
                </filter>
              </defs>

              {geometry.yTicks.map((tick) => (
                <g key={tick.label} className="traj-grid">
                  <line x1={PAD.left} x2={width - PAD.right} y1={tick.y} y2={tick.y} />
                  <text x={PAD.left - 8} y={tick.y} dy="0.32em" textAnchor="end">{tick.label}</text>
                </g>
              ))}
              {geometry.xTicks.map((tick) => (
                <text key={tick.label} className="traj-axis" x={tick.x} y={height - 8} textAnchor="middle">{tick.label}</text>
              ))}

              {scrub !== null && (
                <line className="traj-crosshair" x1={geometry.x(scrub)} x2={geometry.x(scrub)} y1={PAD.top - 6} y2={PAD.top + innerH} />
              )}

              <g key={mode}>
                {ordered.map((s) => {
                  const isMe = s.id === meId
                  const emphasized = s.id === active.id || isMe
                  const dimmed = hoverId !== null && !emphasized
                  const tone = tones.get(s.id)
                  const d = geometry.paths.get(s.id)
                  return (
                    <g
                      key={s.id}
                      className="traj-series"
                      data-emphasized={emphasized}
                      data-dimmed={dimmed}
                      data-me={isMe}
                      data-champion={championIds.has(s.id)}
                      style={{ '--tone': tone } as React.CSSProperties}
                    >
                      {(isMe || championIds.has(s.id)) && n > 1 && (
                        <path className="traj-glow" d={d} pathLength={1} filter={`url(#${filterId})`} />
                      )}
                      {n > 1 && <path className="traj-line" d={d} pathLength={1} />}
                      {n > 1 && (
                        <path
                          className="traj-hit"
                          d={d}
                          onPointerEnter={(event) => event.pointerType === 'mouse' && setHoverId(s.id)}
                          onPointerLeave={(event) => event.pointerType === 'mouse' && setHoverId(null)}
                          onClick={() => setFocusId(s.id)}
                        />
                      )}
                      <circle
                        className="traj-dot"
                        cx={geometry.x(scrub ?? n - 1)}
                        cy={geometry.y(s, scrub ?? n - 1)}
                        r={isMe ? 4.5 : emphasized ? 4 : 3}
                      />
                    </g>
                  )
                })}
              </g>

              {markers.map((marker) => (
                <circle
                  key={marker.kind}
                  className="traj-marker"
                  data-kind={marker.tone}
                  cx={geometry.x(marker.index)}
                  cy={geometry.y(active, marker.index)}
                  r={6}
                />
              ))}
            </svg>

            {markers.map((marker) => {
              const top = geometry.y(active, marker.index)
              const hasTrophyAtEnd = championship.complete && championIds.has(active.id) && marker.index === n - 1
              const trophyBelow = hasTrophyAtEnd && top < 42
              const below = hasTrophyAtEnd ? !trophyBelow : marker.tone === 'low' ? top < height - 60 : top < 44
              return (
                <span
                  key={marker.kind}
                  className="traj-flag"
                  data-kind={marker.tone}
                  data-below={below}
                  style={{ left: clamp(geometry.x(marker.index), 44, width - 44), top }}
                >
                  {marker.short}
                </span>
              )
            })}

            {championship.complete &&
              series
                .filter((s) => championIds.has(s.id))
                .map((s) => {
                  const top = geometry.y(s, n - 1)
                  return (
                    <span
                      key={s.id}
                      className="traj-trophy"
                      data-below={top < 42}
                      style={{ left: geometry.x(n - 1), top }}
                      title={`${championship.season} champion: ${s.name}`}
                    >
                      <Trophy aria-hidden="true" />
                    </span>
                  )
                })}
          </>
        )}
      </div>

      <div className="traj-readout" aria-live="polite">
        <p className="traj-readout__title">
          <b>{scrub === null ? 'Latest' : `R${rounds[readIndex].round}`}</b>
          <span>{rounds[readIndex].raceName}</span>
          {scrub !== null && (
            <button type="button" className="traj-reset" onClick={() => setScrub(null)}>
              Reset
            </button>
          )}
        </p>
        <ol>
          {readout.map((s) => {
            const point = s.path[readIndex]
            const prev = readIndex > 0 ? s.path[readIndex - 1].rank : point.rank
            const delta = prev - point.rank
            return (
              <li key={s.id} data-me={s.id === meId}>
                <span className="traj-readout__pos">P{point.rank}</span>
                <i className="traj-swatch" style={{ background: tones.get(s.id) }} />
                <span className="traj-readout__name">{s.name}</span>
                <span className="traj-readout__delta" data-dir={delta > 0 ? 'up' : delta < 0 ? 'down' : 'even'}>
                  {delta > 0 ? <ArrowUpRight aria-hidden="true" /> : delta < 0 ? <ArrowDownRight aria-hidden="true" /> : <Minus aria-hidden="true" />}
                  {delta !== 0 && Math.abs(delta)}
                </span>
                <span className="traj-readout__gain">{point.played ? `+${point.gained}` : 'No entry'}</span>
                <b className="traj-readout__total">{point.total}</b>
              </li>
            )
          })}
        </ol>
      </div>

      <FocusSummary
        series={active}
        rounds={rounds}
        tone={tones.get(active.id) ?? ME_TONE}
        isMe={active.id === meId}
        isChampion={championship.complete && championIds.has(active.id)}
        reigningSeason={!championIds.has(active.id) && reigningIds.has(active.id) ? championship.reigning?.season ?? null : null}
        season={championship.season}
      />

      <ul className="traj-legend" aria-label="Participants">
        {series.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className="traj-chip"
              aria-pressed={s.id === focusId}
              data-me={s.id === meId}
              onClick={() => setFocusId(s.id)}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setHoverId(s.id)}
              onPointerLeave={(event) => event.pointerType === 'mouse' && setHoverId(null)}
            >
              <i className="traj-swatch" style={{ background: tones.get(s.id) }} />
              <span className="traj-chip__pos">P{s.rank}</span>
              <span className="traj-chip__name">{s.name}</span>
              {championship.complete && championIds.has(s.id) && <Trophy className="traj-chip__trophy" aria-label="Champion" />}
              {!championIds.has(s.id) && reigningIds.has(s.id) && championship.reigning && (
                <ReigningPlate season={championship.reigning.season} />
              )}
              {s.id === meId && <span className="pill" data-tone="live">YOU</span>}
              <span className="traj-chip__pts">{s.points}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

type Marker = { kind: string; tone: 'high' | 'low'; index: number; short: string }

function buildMarkers(s: TrajectorySeries, mode: Mode, rounds: TrajectoryData['rounds']): Marker[] {
  const make = (kind: string, tone: Marker['tone'], extreme: TrajectoryExtreme | null, label: (e: TrajectoryExtreme) => string) =>
    extreme ? [{ kind, tone, index: extreme.index, short: `R${rounds[extreme.index].round} ${label(extreme)}` }] : []
  if (mode === 'points') {
    const best = s.bestRound && s.bestRound.value > 0 ? s.bestRound : null
    return [...make('best', 'high', best, (e) => `+${e.value}`), ...make('worst', 'low', best ? s.worstRound : null, (e) => `+${e.value}`)]
  }
  return [...make('peak', 'high', s.peakRank, (e) => `P${e.value}`), ...make('low', 'low', s.lowRank, (e) => `P${e.value}`)]
}

function FocusSummary({
  series,
  rounds,
  tone,
  isMe,
  isChampion,
  reigningSeason,
  season,
}: {
  series: TrajectorySeries
  rounds: TrajectoryData['rounds']
  tone: string
  isMe: boolean
  isChampion: boolean
  reigningSeason: number | null
  season: number
}) {
  const at = (e: TrajectoryExtreme) => `R${rounds[e.index].round} · ${rounds[e.index].raceName}`
  const scoredBest = series.bestRound && series.bestRound.value > 0 ? series.bestRound : null
  const items = [
    {
      label: 'Best round',
      tone: 'high',
      value: scoredBest ? `+${scoredBest.value}` : '-',
      hint: scoredBest ? at(scoredBest) : 'No points scored yet',
    },
    {
      label: 'Worst round',
      tone: 'low',
      value: scoredBest && series.worstRound ? `+${series.worstRound.value}` : '-',
      hint: scoredBest && series.worstRound ? at(series.worstRound) : scoredBest ? 'Same haul every round' : 'No points scored yet',
    },
    {
      label: 'Peak position',
      tone: 'high',
      value: series.peakRank ? `P${series.peakRank.value}` : '-',
      hint: series.peakRank ? `First reached after ${at(series.peakRank)}` : 'No rounds entered',
    },
    {
      label: 'Lowest position',
      tone: 'low',
      value: series.lowRank ? `P${series.lowRank.value}` : series.peakRank ? `P${series.peakRank.value}` : '-',
      hint: series.lowRank ? `After ${at(series.lowRank)}` : series.peakRank ? 'Never dropped from it' : 'No rounds entered',
    },
  ]

  return (
    <div className="traj-focus" style={{ '--tone': tone } as React.CSSProperties}>
      <p className="traj-focus__title">
        <i className="traj-swatch" />
        <b>{series.name}</b>
        {isChampion ? (
          <ChampionTag season={season} />
        ) : (
          reigningSeason !== null && <ReigningPlate season={reigningSeason} />
        )}
        {isMe && <span className="pill" data-tone="live">YOU</span>}
        <span>P{series.rank} · {pts(series.points)}</span>
      </p>
      <dl className="traj-focus__grid">
        {items.map((item) => (
          <div key={item.label} data-kind={item.tone}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
            <small>{item.hint}</small>
          </div>
        ))}
      </dl>
    </div>
  )
}
