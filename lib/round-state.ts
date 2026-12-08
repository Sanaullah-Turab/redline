import { isSprint, sessionStart, type Race, type SessionType } from '@/lib/f1'

export function weekendSessions(race: Race): SessionType[] {
  return isSprint(race) ? ['sprint-qualifying', 'sprint', 'qualifying', 'race'] : ['qualifying', 'race']
}

export function sessionLocked(race: Race, type: SessionType, now: Date = new Date()): boolean {
  const start = sessionStart(race, type)
  return Number.isNaN(start.getTime()) || now >= start
}

export function allPredictionsLocked(race: Race, now: Date = new Date()): boolean {
  return weekendSessions(race).every((type) => sessionLocked(race, type, now))
}

export const WEEKEND_LEAD_MS = 3 * 24 * 60 * 60 * 1000

export type WeekendStatus = 'upcoming' | 'open' | 'locked'

export function weekendOpensAt(race: Race): Date {
  return new Date(new Date(`${race.date}T00:00:00Z`).getTime() - WEEKEND_LEAD_MS)
}

export function weekendStatus(race: Race, now: Date = new Date()): WeekendStatus {
  if (allPredictionsLocked(race, now)) return 'locked'
  return now >= weekendOpensAt(race) ? 'open' : 'upcoming'
}
