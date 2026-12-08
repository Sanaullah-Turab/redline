'use client'
import { useId } from 'react'
import type { ChampionshipTitleRecord } from '@/lib/titles'

export type SeasonTitlesGroup = {
  season: number
  champions: ChampionshipTitleRecord[]
}

const BAND_COUNT = 6
const BAND_Y_START = 188
const BAND_HEIGHT = 33
const CROWN_TICKS = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx * Math.PI) / 6
  const x1 = 230 + Math.cos(angle) * 35
  const y1 = 72 + Math.sin(angle) * 35
  const x2 = 230 + Math.cos(angle) * 38.5
  const y2 = 72 + Math.sin(angle) * 38.5
  return { x1, y1, x2, y2 }
})

function formatBandName(champions: ChampionshipTitleRecord[]): string {
  if (champions.length === 1) return champions[0].userName
  return champions.map((c) => c.userName.split(' ')[0]).join(' & ')
}

function bandSignatureSize(text: string): number {
  if (text.length > 20) return 14
  if (text.length > 14) return 17
  return 20
}

function plinthSignatureSize(text: string): number {
  if (text.length > 20) return 23
  if (text.length > 14) return 27
  return 31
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
  const ribbonInnerId = `${uid}-ribbon-in`
  const goldTrimId = `${uid}-gold-trim`
  const plinthGradId = `${uid}-plinth`
  const crimsonBounceId = `${uid}-crimson-bounce`
  const spotHaloId = `${uid}-spot-halo`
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
        viewBox="0 0 460 578"
        className="trophy-svg"
        role="img"
        aria-label={activeGroup ? `${activeGroup.season} Redline World Championship Trophy` : 'Redline World Championship Trophy'}
      >
        <defs>
          <linearGradient id={silverCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#40454f" />
            <stop offset="14%" stopColor="#aeb6c4" />
            <stop offset="30%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#949cab" />
            <stop offset="72%" stopColor="#e4e8f0" />
            <stop offset="88%" stopColor="#7c8391" />
            <stop offset="100%" stopColor="#31353e" />
          </linearGradient>

          <linearGradient id={goldCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6c4d0d" />
            <stop offset="16%" stopColor="#e5b842" />
            <stop offset="34%" stopColor="#fff4b8" />
            <stop offset="56%" stopColor="#c7921e" />
            <stop offset="80%" stopColor="#f5c542" />
            <stop offset="100%" stopColor="#5c4009" />
          </linearGradient>

          <linearGradient id={goldTrimId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7a560f" />
            <stop offset="25%" stopColor="#f5c542" />
            <stop offset="48%" stopColor="#fff7cc" />
            <stop offset="74%" stopColor="#d49a21" />
            <stop offset="100%" stopColor="#5e4109" />
          </linearGradient>

          <linearGradient id={ribbonLeftId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#d4dae4" />
            <stop offset="68%" stopColor="#79808e" />
            <stop offset="100%" stopColor="#343943" />
          </linearGradient>

          <linearGradient id={ribbonRightId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#dce1eb" />
            <stop offset="68%" stopColor="#7f8694" />
            <stop offset="100%" stopColor="#343943" />
          </linearGradient>

          <linearGradient id={ribbonInnerId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#555b68" />
            <stop offset="50%" stopColor="#dce1eb" />
            <stop offset="100%" stopColor="#464b57" />
          </linearGradient>

          <linearGradient id={plinthGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#07080c" />
            <stop offset="26%" stopColor="#1b1e28" />
            <stop offset="50%" stopColor="#2a2e3b" />
            <stop offset="76%" stopColor="#151720" />
            <stop offset="100%" stopColor="#06070a" />
          </linearGradient>

          <linearGradient id={crimsonBounceId} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#ed1b24" stopOpacity="0.4" />
            <stop offset="55%" stopColor="#ed1b24" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ed1b24" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={spotHaloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6d6" stopOpacity="0.26" />
            <stop offset="48%" stopColor="#f5c542" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#f5c542" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={sheenCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(0 0 0 / 0.28)" />
            <stop offset="22%" stopColor="rgb(255 255 255 / 0.24)" />
            <stop offset="44%" stopColor="rgb(255 255 255 / 0.02)" />
            <stop offset="74%" stopColor="rgb(255 255 255 / 0.14)" />
            <stop offset="100%" stopColor="rgb(0 0 0 / 0.36)" />
          </linearGradient>
        </defs>

        <circle cx="230" cy="108" r="106" fill={`url(#${spotHaloId})`} />
        <ellipse cx="230" cy="560" rx="164" ry="11" fill="rgb(16 0 2 / 0.85)" />

        <path
          d="M196 176 C126 150 92 98 108 46 C118 18 150 10 184 22 C148 32 134 58 140 90 C146 122 172 148 208 164 Z"
          fill={`url(#${ribbonLeftId})`}
          stroke="rgb(255 255 255 / 0.42)"
          strokeWidth="0.9"
        />
        <path
          d="M264 176 C334 150 368 98 352 46 C342 18 310 10 276 22 C312 32 326 58 320 90 C314 122 288 148 252 164 Z"
          fill={`url(#${ribbonRightId})`}
          stroke="rgb(255 255 255 / 0.42)"
          strokeWidth="0.9"
        />

        <path
          d="M202 168 C160 144 142 110 150 74 C156 48 176 30 202 24 C182 40 172 62 174 88 C176 118 190 144 212 164 Z"
          fill={`url(#${ribbonInnerId})`}
          opacity="0.9"
        />
        <path
          d="M258 168 C300 144 318 110 310 74 C304 48 284 30 258 24 C278 40 288 62 286 88 C284 118 270 144 248 164 Z"
          fill={`url(#${ribbonInnerId})`}
          opacity="0.9"
        />

        <path
          d="M188 172 C156 140 146 104 154 68 C160 42 182 24 206 20"
          fill="none"
          stroke={`url(#${goldTrimId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M272 172 C304 140 314 104 306 68 C300 42 278 24 254 20"
          fill="none"
          stroke={`url(#${goldTrimId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        <circle cx="230" cy="72" r="45" fill="none" stroke={`url(#${silverCylId})`} strokeWidth="9.5" />
        <circle cx="230" cy="72" r="39.5" fill="none" stroke={`url(#${goldTrimId})`} strokeWidth="2.2" />
        <circle cx="230" cy="72" r="50.5" fill="none" stroke={`url(#${goldTrimId})`} strokeWidth="1.4" />
        <circle cx="230" cy="72" r="34" fill="rgb(8 9 13 / 0.84)" stroke="rgb(245 197 66 / 0.35)" strokeWidth="1" />

        {CROWN_TICKS.map((tick, idx) => (
          <line
            key={idx}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="rgb(245 197 66 / 0.55)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ))}

        <path
          d="M210 78 L223 64 L230 71 L237 64 L250 78 L230 69 Z"
          fill={`url(#${goldTrimId})`}
        />
        <path
          d="M214 64 L230 53 L246 64 L230 60 Z"
          fill={`url(#${goldTrimId})`}
          opacity="0.9"
        />
        <circle cx="230" cy="76" r="3.5" fill="#ed1b24" stroke="#f5c542" strokeWidth="1.2" />

        <path d="M230 123 L230 168" stroke={`url(#${silverCylId})`} strokeWidth="24" strokeLinecap="butt" />
        <path d="M198 158 L262 158 L278 172 L182 172 Z" fill={`url(#${silverCylId})`} />
        <rect x="154" y="172" width="152" height="7" rx="3" fill={`url(#${goldTrimId})`} />
        <rect x="158" y="179" width="144" height="6" fill={`url(#${silverCylId})`} />
        <rect x="160" y="185" width="140" height="3" fill="rgb(20 22 28 / 0.5)" />

        <rect x="160" y="188" width="140" height={BAND_COUNT * BAND_HEIGHT} fill={`url(#${silverCylId})`} />

        {Array.from({ length: BAND_COUNT }, (_, idx) => {
          const y = BAND_Y_START + idx * BAND_HEIGHT
          const group = visibleGroups[idx] ?? null
          const isActive = Boolean(group && activeGroup && group.season === activeGroup.season)
          const label = group ? formatBandName(group.champions) : ''
          const tilt = idx % 2 === 0 ? -3 : 2.5

          if (!group) {
            return (
              <g key={idx}>
                <rect x="160" y={y} width="140" height={BAND_HEIGHT} fill="transparent" />
                <path
                  d={`M160 ${y + BAND_HEIGHT} Q230 ${y + BAND_HEIGHT + 5} 300 ${y + BAND_HEIGHT}`}
                  fill="none"
                  stroke="rgb(20 22 28 / 0.42)"
                  strokeWidth="1.1"
                />
                <line x1="186" y1={y + 18} x2="274" y2={y + 18} stroke="rgb(32 36 46 / 0.25)" strokeDasharray="3 4" strokeWidth="1" />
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
                x="160"
                y={y}
                width="140"
                height={BAND_HEIGHT}
                fill={isActive ? `url(#${goldCylId})` : 'transparent'}
                opacity={isActive ? 0.94 : 1}
              />
              <path
                d={`M160 ${y + BAND_HEIGHT} Q230 ${y + BAND_HEIGHT + 5} 300 ${y + BAND_HEIGHT}`}
                fill="none"
                stroke="rgb(20 22 28 / 0.52)"
                strokeWidth="1.1"
              />
              <text x="168" y={y + 13} className="trophy-band-year">
                {group.season}
              </text>
              <text
                x="236"
                y={y + 23}
                textAnchor="middle"
                className="trophy-band-sig"
                style={{ fontSize: `${bandSignatureSize(label)}px` }}
                transform={`rotate(${tilt} 236 ${y + 20})`}
              >
                {label}
              </text>
              <path
                d={`M196 ${y + 27} Q236 ${y + 24} 276 ${y + 26}`}
                fill="none"
                stroke={isActive ? 'rgb(95 63 4 / 0.62)' : 'rgb(36 39 48 / 0.34)'}
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </g>
          )
        })}

        <rect
          x="160"
          y="188"
          width="140"
          height={BAND_COUNT * BAND_HEIGHT}
          fill={`url(#${sheenCylId})`}
          pointerEvents="none"
        />
        <rect
          x="160"
          y="286"
          width="140"
          height="100"
          fill={`url(#${crimsonBounceId})`}
          pointerEvents="none"
        />

        <rect x="156" y="386" width="148" height="7" rx="2" fill={`url(#${silverCylId})`} />
        <rect x="150" y="393" width="160" height="8" rx="3" fill={`url(#${goldTrimId})`} />

        <path d="M144 401 L316 401 L332 418 L128 418 Z" fill={`url(#${plinthGradId})`} stroke="rgb(245 197 66 / 0.42)" strokeWidth="1" />
        <rect x="120" y="418" width="220" height="12" rx="3" fill={`url(#${plinthGradId})`} stroke="rgb(255 255 255 / 0.12)" strokeWidth="1" />

        <path d="M106 430 L354 430 L368 540 L92 540 Z" fill={`url(#${plinthGradId})`} stroke="rgb(255 255 255 / 0.14)" strokeWidth="1" />

        <rect x="120" y="442" width="220" height="84" rx="6" fill="#08090d" stroke={`url(#${goldTrimId})`} strokeWidth="1.8" />
        <rect x="124" y="446" width="212" height="2.2" rx="1" fill="#ed1b24" />

        <text x="230" y="463" textAnchor="middle" className="trophy-plinth-kicker">
          REDLINE WORLD CHAMPION
        </text>
        <text
          x="230"
          y="495"
          textAnchor="middle"
          className="trophy-plinth-sig"
          style={{ fontSize: `${plinthSignatureSize(plinthSigText)}px` }}
          transform="rotate(-2 230 492)"
        >
          {plinthSigText}
        </text>
        <path
          d="M170 501 Q230 495 290 500"
          fill="none"
          stroke="rgb(245 197 66 / 0.6)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <text x="230" y="517" textAnchor="middle" className="trophy-plinth-meta">
          {plinthMetaText}
        </text>

        <rect x="80" y="540" width="300" height="13" rx="4" fill={`url(#${plinthGradId})`} stroke="rgb(245 197 66 / 0.45)" strokeWidth="1.1" />
        <rect x="72" y="553" width="316" height="5" rx="2.5" fill="#06070a" stroke="rgb(237 27 36 / 0.32)" strokeWidth="0.8" />
      </svg>
    </div>
  )
}
