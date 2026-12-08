'use client'
import { useId } from 'react'
import type { ChampionshipTitleRecord } from '@/lib/titles'

export type SeasonTitlesGroup = {
  season: number
  champions: ChampionshipTitleRecord[]
}

const BAND_COUNT = 6
const BAND_Y_START = 188
const BAND_HEIGHT = 34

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
            <stop offset="0%" stopColor="#454a54" />
            <stop offset="14%" stopColor="#b9c0cc" />
            <stop offset="30%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#9aa2b0" />
            <stop offset="72%" stopColor="#e6eaf2" />
            <stop offset="88%" stopColor="#848b99" />
            <stop offset="100%" stopColor="#353942" />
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
            <stop offset="30%" stopColor="#d4dae4" />
            <stop offset="68%" stopColor="#7d8492" />
            <stop offset="100%" stopColor="#393e48" />
          </linearGradient>

          <linearGradient id={ribbonRightId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#dce1eb" />
            <stop offset="68%" stopColor="#838a98" />
            <stop offset="100%" stopColor="#383d47" />
          </linearGradient>

          <linearGradient id={ribbonInnerId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5c6270" />
            <stop offset="50%" stopColor="#d7dce6" />
            <stop offset="100%" stopColor="#4c515d" />
          </linearGradient>

          <linearGradient id={plinthGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#07080c" />
            <stop offset="26%" stopColor="#1b1e28" />
            <stop offset="50%" stopColor="#2b2f3c" />
            <stop offset="76%" stopColor="#161821" />
            <stop offset="100%" stopColor="#06070a" />
          </linearGradient>

          <linearGradient id={crimsonBounceId} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#ed1b24" stopOpacity="0.44" />
            <stop offset="55%" stopColor="#ed1b24" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ed1b24" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={spotHaloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4cb" stopOpacity="0.32" />
            <stop offset="48%" stopColor="#f5c542" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f5c542" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={sheenCylId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(0 0 0 / 0.28)" />
            <stop offset="22%" stopColor="rgb(255 255 255 / 0.26)" />
            <stop offset="44%" stopColor="rgb(255 255 255 / 0.02)" />
            <stop offset="74%" stopColor="rgb(255 255 255 / 0.16)" />
            <stop offset="100%" stopColor="rgb(0 0 0 / 0.38)" />
          </linearGradient>
        </defs>

        <circle cx="230" cy="112" r="108" fill={`url(#${spotHaloId})`} />
        <ellipse cx="230" cy="560" rx="172" ry="12" fill="rgb(16 0 2 / 0.85)" />

        <path
          d="M192 178 C122 154 88 100 104 48 C114 20 148 12 182 22 C146 32 132 58 138 92 C144 124 170 148 206 164 Z"
          fill={`url(#${ribbonLeftId})`}
          stroke="rgb(255 255 255 / 0.45)"
          strokeWidth="1"
        />
        <path
          d="M268 178 C338 154 372 100 356 48 C346 20 312 12 278 22 C314 32 328 58 322 92 C316 124 290 148 254 164 Z"
          fill={`url(#${ribbonRightId})`}
          stroke="rgb(255 255 255 / 0.45)"
          strokeWidth="1"
        />

        <path
          d="M198 168 C156 146 138 112 146 74 C152 48 172 30 198 24 C178 40 168 62 170 88 C172 118 186 144 210 164 Z"
          fill={`url(#${ribbonInnerId})`}
          opacity="0.88"
        />
        <path
          d="M262 168 C304 146 322 112 314 74 C308 48 288 30 262 24 C282 40 292 62 290 88 C288 118 274 144 250 164 Z"
          fill={`url(#${ribbonInnerId})`}
          opacity="0.88"
        />

        <path
          d="M184 174 C152 142 142 104 150 68 C156 42 178 24 204 20"
          fill="none"
          stroke={`url(#${goldTrimId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M276 174 C308 142 318 104 310 68 C304 42 282 24 256 20"
          fill="none"
          stroke={`url(#${goldTrimId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        <circle cx="230" cy="72" r="46" fill="none" stroke={`url(#${silverCylId})`} strokeWidth="11" />
        <circle cx="230" cy="72" r="40" fill="none" stroke={`url(#${goldTrimId})`} strokeWidth="2.4" />
        <circle cx="230" cy="72" r="52" fill="none" stroke={`url(#${goldTrimId})`} strokeWidth="1.5" />
        <circle cx="230" cy="72" r="34" fill="rgb(10 11 16 / 0.78)" stroke="rgb(245 197 66 / 0.42)" strokeWidth="1" />

        <path
          d="M206 72 L222 56 L230 64 L238 56 L254 72 L238 88 L230 80 L222 88 Z"
          fill={`url(#${goldTrimId})`}
          opacity="0.95"
        />
        <circle cx="230" cy="72" r="6" fill="#0b0c10" stroke="#f5c542" strokeWidth="1.6" />

        <path d="M230 124 L230 170" stroke={`url(#${silverCylId})`} strokeWidth="26" strokeLinecap="butt" />
        <path d="M196 160 L264 160 L280 174 L180 174 Z" fill={`url(#${silverCylId})`} />
        <rect x="148" y="174" width="164" height="8" rx="3" fill={`url(#${goldTrimId})`} />
        <rect x="152" y="182" width="156" height="6" fill={`url(#${silverCylId})`} />

        <rect x="154" y="188" width="152" height={BAND_COUNT * BAND_HEIGHT} fill={`url(#${silverCylId})`} />

        {Array.from({ length: BAND_COUNT }, (_, idx) => {
          const y = BAND_Y_START + idx * BAND_HEIGHT
          const group = visibleGroups[idx] ?? null
          const isActive = Boolean(group && activeGroup && group.season === activeGroup.season)
          const label = group ? formatBandName(group.champions) : ''
          const tilt = idx % 2 === 0 ? -3 : 2.5

          if (!group) {
            return (
              <g key={idx}>
                <rect x="154" y={y} width="152" height={BAND_HEIGHT} fill="transparent" />
                <path
                  d={`M154 ${y + BAND_HEIGHT} Q230 ${y + BAND_HEIGHT + 5} 306 ${y + BAND_HEIGHT}`}
                  fill="none"
                  stroke="rgb(20 22 28 / 0.45)"
                  strokeWidth="1.2"
                />
                <line x1="182" y1={y + 19} x2="278" y2={y + 19} stroke="rgb(32 36 46 / 0.28)" strokeDasharray="3 4" strokeWidth="1" />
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
                x="154"
                y={y}
                width="152"
                height={BAND_HEIGHT}
                fill={isActive ? `url(#${goldCylId})` : 'transparent'}
                opacity={isActive ? 0.94 : 1}
              />
              <path
                d={`M154 ${y + BAND_HEIGHT} Q230 ${y + BAND_HEIGHT + 5} 306 ${y + BAND_HEIGHT}`}
                fill="none"
                stroke="rgb(20 22 28 / 0.55)"
                strokeWidth="1.2"
              />
              <text x="164" y={y + 14} className="trophy-band-year">
                {group.season}
              </text>
              <text
                x="238"
                y={y + 24}
                textAnchor="middle"
                className="trophy-band-sig"
                style={{ fontSize: `${bandSignatureSize(label)}px` }}
                transform={`rotate(${tilt} 238 ${y + 21})`}
              >
                {label}
              </text>
              <path
                d={`M196 ${y + 28} Q238 ${y + 25} 282 ${y + 27}`}
                fill="none"
                stroke={isActive ? 'rgb(95 63 4 / 0.65)' : 'rgb(36 39 48 / 0.35)'}
                strokeWidth="0.95"
                strokeLinecap="round"
              />
            </g>
          )
        })}

        <rect
          x="154"
          y="188"
          width="152"
          height={BAND_COUNT * BAND_HEIGHT}
          fill={`url(#${sheenCylId})`}
          pointerEvents="none"
        />
        <rect
          x="154"
          y="290"
          width="152"
          height="102"
          fill={`url(#${crimsonBounceId})`}
          pointerEvents="none"
        />

        <rect x="150" y="392" width="160" height="7" rx="2" fill={`url(#${silverCylId})`} />
        <rect x="144" y="399" width="172" height="9" rx="3" fill={`url(#${goldTrimId})`} />

        <path d="M138 408 L322 408 L338 424 L122 424 Z" fill={`url(#${plinthGradId})`} stroke="rgb(245 197 66 / 0.42)" strokeWidth="1" />
        <rect x="114" y="424" width="232" height="12" rx="3" fill={`url(#${plinthGradId})`} stroke="rgb(255 255 255 / 0.12)" strokeWidth="1" />

        <path d="M100 436 L360 436 L374 544 L86 544 Z" fill={`url(#${plinthGradId})`} stroke="rgb(255 255 255 / 0.14)" strokeWidth="1" />

        <rect x="114" y="448" width="232" height="84" rx="6" fill="#08090d" stroke={`url(#${goldTrimId})`} strokeWidth="2" />
        <rect x="118" y="452" width="224" height="2.5" rx="1" fill="#ed1b24" />

        <text x="230" y="469" textAnchor="middle" className="trophy-plinth-kicker">
          REDLINE WORLD CHAMPION
        </text>
        <text
          x="230"
          y="501"
          textAnchor="middle"
          className="trophy-plinth-sig"
          style={{ fontSize: `${plinthSignatureSize(plinthSigText)}px` }}
          transform="rotate(-2 230 498)"
        >
          {plinthSigText}
        </text>
        <path
          d="M168 507 Q230 501 292 506"
          fill="none"
          stroke="rgb(245 197 66 / 0.62)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <text x="230" y="523" textAnchor="middle" className="trophy-plinth-meta">
          {plinthMetaText}
        </text>

        <rect x="74" y="544" width="312" height="14" rx="4" fill={`url(#${plinthGradId})`} stroke="rgb(245 197 66 / 0.48)" strokeWidth="1.2" />
        <rect x="66" y="558" width="328" height="6" rx="3" fill="#06070a" stroke="rgb(237 27 36 / 0.35)" strokeWidth="0.8" />
      </svg>
    </div>
  )
}
