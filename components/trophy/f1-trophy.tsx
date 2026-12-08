'use client'
import { useId } from 'react'
import type { ChampionshipTitleRecord } from '@/lib/titles'

export type SeasonTitlesGroup = {
  season: number
  champions: ChampionshipTitleRecord[]
}

const BAND_COUNT = 6
const BAND_Y_START = 190
const BAND_HEIGHT = 36

function formatBandName(champions: ChampionshipTitleRecord[]): string {
  if (champions.length === 1) return champions[0].userName
  return champions.map((c) => c.userName.split(' ')[0]).join(' & ')
}

function bandSignatureSize(text: string): number {
  if (text.length > 20) return 15
  if (text.length > 14) return 18
  return 21
}

function plinthSignatureSize(text: string): number {
  if (text.length > 20) return 24
  if (text.length > 14) return 28
  return 32
}

export function F1Trophy({
  groups,
  selectedSeason,
  onSelectSeason,
}: {
  groups: SeasonTitlesGroup[]
  selectedSeason: number | null
  onSelectSeason?: (season: number) => void
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const silverCylId = `${uid}-silver-cyl`
  const goldCylId = `${uid}-gold-cyl`
  const ribbonLeftId = `${uid}-ribbon-l`
  const ribbonRightId = `${uid}-ribbon-r`
  const goldTrimId = `${uid}-gold-trim`
  const plinthGradId = `${uid}-plinth`
  const sheenCylId = `${uid}-sheen-cyl`

  const activeGroup = groups.find((g) => g.season === selectedSeason) ?? groups[0] ?? null
  let visibleGroups = groups.slice(0, BAND_COUNT)
  if (activeGroup && !visibleGroups.some((g) => g.season === activeGroup.season)) {
    visibleGroups = [activeGroup, ...groups.filter((g) => g.season !== activeGroup.season).slice(0, BAND_COUNT - 1)]
  }
  visibleGroups = [...visibleGroups].sort((a, b) => b.season - a.season)

  const plinthSigText = activeGroup ? formatBandName(activeGroup.champions) : 'Unclaimed'
  const plinthPoints = activeGroup?.champions[0]?.points ?? 0
  const plinthMetaText = activeGroup
    ? `${activeGroup.season} · ${plinthSigText.toUpperCase()} · ${plinthPoints} PTS`
    : 'AWAITING FINAL ROUND'

  return (
    <div className="trophy-svg-wrap">
      <svg
        viewBox="0 0 420 616"
        className="trophy-svg"
        role="img"
        aria-label={activeGroup ? `${activeGroup.season} Redline World Championship Trophy` : 'Redline World Championship Trophy'}
      >
        <defs>
          <linearGradient id={silverCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5a606c" />
            <stop offset="16%" stopColor="#c5cbd6" />
            <stop offset="34%" stopColor="#f4f6fa" />
            <stop offset="52%" stopColor="#adb4c0" />
            <stop offset="78%" stopColor="#dfe3eb" />
            <stop offset="100%" stopColor="#464b55" />
          </linearGradient>

          <linearGradient id={goldCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7a5912" />
            <stop offset="18%" stopColor="#e5b842" />
            <stop offset="38%" stopColor="#fff0a6" />
            <stop offset="58%" stopColor="#cf9b26" />
            <stop offset="82%" stopColor="#f5c542" />
            <stop offset="100%" stopColor="#6b4d0e" />
          </linearGradient>

          <linearGradient id={goldTrimId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#825e12" />
            <stop offset="28%" stopColor="#f5c542" />
            <stop offset="50%" stopColor="#fff3b8" />
            <stop offset="72%" stopColor="#d9a126" />
            <stop offset="100%" stopColor="#694b0c" />
          </linearGradient>

          <linearGradient id={ribbonLeftId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#c9cfd9" />
            <stop offset="75%" stopColor="#7f8592" />
            <stop offset="100%" stopColor="#484d58" />
          </linearGradient>

          <linearGradient id={ribbonRightId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#d4d9e2" />
            <stop offset="75%" stopColor="#868d9b" />
            <stop offset="100%" stopColor="#464b56" />
          </linearGradient>

          <linearGradient id={plinthGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#090a0e" />
            <stop offset="28%" stopColor="#1b1d25" />
            <stop offset="52%" stopColor="#262934" />
            <stop offset="80%" stopColor="#15171e" />
            <stop offset="100%" stopColor="#08090c" />
          </linearGradient>

          <linearGradient id={sheenCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(0 0 0 / 0.25)" />
            <stop offset="24%" stopColor="rgb(255 255 255 / 0.22)" />
            <stop offset="44%" stopColor="rgb(255 255 255 / 0.02)" />
            <stop offset="76%" stopColor="rgb(255 255 255 / 0.14)" />
            <stop offset="100%" stopColor="rgb(0 0 0 / 0.34)" />
          </linearGradient>
        </defs>

        <ellipse cx="210" cy="596" rx="164" ry="12" fill="rgb(0 0 0 / 0.65)" />

        <path
          d="M174 178 C118 158 84 112 96 64 C104 34 134 22 162 28 C134 38 120 62 126 92 C132 122 156 146 188 164 Z"
          fill={`url(#${ribbonLeftId})`}
          stroke="rgb(255 255 255 / 0.35)"
          strokeWidth="1"
        />
        <path
          d="M246 178 C302 158 336 112 324 64 C316 34 286 22 258 28 C286 38 300 62 294 92 C288 122 264 146 232 164 Z"
          fill={`url(#${ribbonRightId})`}
          stroke="rgb(255 255 255 / 0.35)"
          strokeWidth="1"
        />

        <path
          d="M168 176 C140 144 128 110 136 74 C142 46 164 30 188 26"
          fill="none"
          stroke={`url(#${goldTrimId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M252 176 C280 144 292 110 284 74 C278 46 256 30 232 26"
          fill="none"
          stroke={`url(#${goldTrimId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        <circle cx="210" cy="78" r="46" fill="none" stroke={`url(#${silverCylId})`} strokeWidth="11" />
        <circle cx="210" cy="78" r="40" fill="none" stroke={`url(#${goldTrimId})`} strokeWidth="2.5" />
        <circle cx="210" cy="78" r="51" fill="none" stroke={`url(#${goldTrimId})`} strokeWidth="1.6" />
        <circle cx="210" cy="78" r="32" fill="rgb(11 12 16 / 0.68)" stroke="rgb(245 197 66 / 0.35)" strokeWidth="1" />

        <path
          d="M188 78 L203 63 L210 70 L217 63 L232 78 L217 93 L210 86 L203 93 Z"
          fill={`url(#${goldTrimId})`}
          opacity="0.9"
        />
        <circle cx="210" cy="78" r="6" fill="#0b0c10" stroke="#f5c542" strokeWidth="1.5" />

        <path d="M210 129 L210 172" stroke={`url(#${silverCylId})`} strokeWidth="24" strokeLinecap="butt" />
        <path d="M180 162 L240 162 L254 176 L166 176 Z" fill={`url(#${silverCylId})`} />
        <rect x="132" y="176" width="156" height="8" rx="3" fill={`url(#${goldTrimId})`} />
        <rect x="136" y="184" width="148" height="6" fill={`url(#${silverCylId})`} />

        <rect x="138" y="190" width="144" height={BAND_COUNT * BAND_HEIGHT} fill={`url(#${silverCylId})`} />

        {Array.from({ length: BAND_COUNT }, (_, idx) => {
          const y = BAND_Y_START + idx * BAND_HEIGHT
          const group = visibleGroups[idx] ?? null
          const isActive = Boolean(group && activeGroup && group.season === activeGroup.season)
          const label = group ? formatBandName(group.champions) : ''
          const tilt = idx % 2 === 0 ? -3 : 2.5

          if (!group) {
            return (
              <g key={idx}>
                <rect x="138" y={y} width="144" height={BAND_HEIGHT} fill="transparent" />
                <line x1="138" y1={y + BAND_HEIGHT} x2="282" y2={y + BAND_HEIGHT} stroke="rgb(20 22 28 / 0.45)" strokeWidth="1.2" />
                <line x1="164" y1={y + 20} x2="256" y2={y + 20} stroke="rgb(32 36 46 / 0.28)" strokeDasharray="3 4" strokeWidth="1" />
              </g>
            )
          }

          return (
            <g
              key={group.season}
              className="trophy-band"
              data-active={isActive}
              onClick={() => onSelectSeason?.(group.season)}
              role="button"
              tabIndex={0}
              aria-label={`Select ${group.season} champion ${label}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelectSeason?.(group.season)
                }
              }}
            >
              <rect
                x="138"
                y={y}
                width="144"
                height={BAND_HEIGHT}
                fill={isActive ? `url(#${goldCylId})` : 'transparent'}
                opacity={isActive ? 0.92 : 1}
              />
              <line x1="138" y1={y + BAND_HEIGHT} x2="282" y2={y + BAND_HEIGHT} stroke="rgb(20 22 28 / 0.55)" strokeWidth="1.2" />
              <text x="148" y={y + 14} className="trophy-band-year">
                {group.season}
              </text>
              <text
                x="218"
                y={y + 25}
                textAnchor="middle"
                className="trophy-band-sig"
                style={{ fontSize: `${bandSignatureSize(label)}px` }}
                transform={`rotate(${tilt} 218 ${y + 22})`}
              >
                {label}
              </text>
              <path
                d={`M176 ${y + 29} Q218 ${y + 26} 262 ${y + 28}`}
                fill="none"
                stroke={isActive ? 'rgb(112 76 8 / 0.55)' : 'rgb(36 39 48 / 0.35)'}
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </g>
          )
        })}

        <rect
          x="138"
          y="190"
          width="144"
          height={BAND_COUNT * BAND_HEIGHT}
          fill={`url(#${sheenCylId})`}
          pointerEvents="none"
        />

        <rect x="134" y="406" width="152" height="7" rx="2" fill={`url(#${silverCylId})`} />
        <rect x="128" y="413" width="164" height="9" rx="3" fill={`url(#${goldTrimId})`} />

        <path d="M120 422 L300 422 L316 440 L104 440 Z" fill={`url(#${plinthGradId})`} stroke="rgb(245 197 66 / 0.38)" strokeWidth="1" />
        <rect x="92" y="440" width="236" height="14" rx="3" fill={`url(#${plinthGradId})`} stroke="rgb(255 255 255 / 0.1)" strokeWidth="1" />

        <path d="M76 454 L344 454 L356 566 L64 566 Z" fill={`url(#${plinthGradId})`} stroke="rgb(255 255 255 / 0.12)" strokeWidth="1" />

        <rect x="92" y="466" width="236" height="88" rx="6" fill="#090a0e" stroke={`url(#${goldTrimId})`} strokeWidth="2" />
        <rect x="96" y="470" width="228" height="2.5" rx="1" fill="#ed1b24" />

        <text x="210" y="487" textAnchor="middle" className="trophy-plinth-kicker">
          REDLINE WORLD CHAMPION
        </text>
        <text
          x="210"
          y="521"
          textAnchor="middle"
          className="trophy-plinth-sig"
          style={{ fontSize: `${plinthSignatureSize(plinthSigText)}px` }}
          transform="rotate(-2 210 518)"
        >
          {plinthSigText}
        </text>
        <path
          d="M148 527 Q210 521 272 526"
          fill="none"
          stroke="rgb(245 197 66 / 0.55)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <text x="210" y="544" textAnchor="middle" className="trophy-plinth-meta">
          {plinthMetaText}
        </text>

        <rect x="50" y="566" width="320" height="16" rx="4" fill={`url(#${plinthGradId})`} stroke="rgb(245 197 66 / 0.35)" strokeWidth="1" />
        <rect x="42" y="582" width="336" height="10" rx="4" fill="#07080b" stroke="rgb(255 255 255 / 0.1)" strokeWidth="1" />
      </svg>
    </div>
  )
}
