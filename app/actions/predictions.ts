'use server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { predictions } from '@/lib/db/schema'
import { getRoundDrivers } from '@/lib/drivers/round-drivers'
import { getActiveSeason, getSchedule, isSprint, sessionStart, type SessionType } from '@/lib/f1'
import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

const VALID_TYPES: SessionType[] = ['qualifying', 'race', 'sprint-qualifying', 'sprint']

async function getUser() { const session = await getSession(); if (!session?.user) throw new Error('Please sign in'); return { id: session.user.id, name: session.user.name } }

export async function savePrediction(round: number, type: SessionType, positions: string[]) {
  const { id, name: userName } = await getUser()
  if (!Number.isInteger(round) || !VALID_TYPES.includes(type)) throw new Error('Invalid prediction')
  const season = await getActiveSeason()
  const [schedule, drivers] = await Promise.all([getSchedule(season), getRoundDrivers(season, round)])
  const event = schedule.find((race) => race.round === round)
  if (!event) throw new Error('Predictions are locked for this session')
  if ((type === 'sprint' || type === 'sprint-qualifying') && !isSprint(event)) throw new Error('This round is not a sprint weekend')
  const start = sessionStart(event, type)
  if (Number.isNaN(start.getTime()) || new Date() >= start) throw new Error('Predictions are locked for this session')
  const valid = new Set(drivers.map((driver) => driver.id))
  if (positions.length !== 10 || new Set(positions).size !== 10 || positions.some((position) => !valid.has(position))) throw new Error('Choose 10 unique drivers')
  await db.insert(predictions).values({ userId: id, userName, season, round, sessionType: type, positions, updatedAt: new Date() }).onConflictDoUpdate({ target: [predictions.userId, predictions.season, predictions.round, predictions.sessionType], set: { positions, userName, points: 0, scored: false, updatedAt: new Date() } })
  revalidatePath(`/predict/${round}`); revalidatePath('/')
  return { ok: true }
}

export async function getMyPrediction(round: number, type: SessionType) {
  const { id } = await getUser()
  const season = await getActiveSeason()
  const row = await db.query.predictions.findFirst({
    where: and(eq(predictions.userId, id), eq(predictions.season, season), eq(predictions.round, round), eq(predictions.sessionType, type)),
  })
  return row ?? null
}
