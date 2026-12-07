import { EXPERIENCES, DEMO_ACTIVITY_DATE_DAYS } from './experienceConfig.js'

export function getDateAfterDays(days, from = new Date()) {
  const date = new Date(from)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString('en-CA')
}

export function getActivity(activityId) {
  return EXPERIENCES.find((activity) => activity.id === activityId)
}

export function activityAvailability(activity, date, reservations = []) {
  if (!activity || activity.available === false) return []
  const today = getDateAfterDays(0)
  const latestDate = getDateAfterDays(DEMO_ACTIVITY_DATE_DAYS)
  if (!date || date < today || date > latestDate) return []
  if (activity.availableDates?.length && !activity.availableDates.includes(date)) return []
  return activity.slots.map((time) => {
    const activeBookings = reservations.filter((booking) => booking.activityId === activity.id && booking.date === date && booking.time === time && booking.status !== 'Cancelled')
    const participants = activeBookings.reduce((total, booking) => total + Number(booking.participants || 0), 0)
    return { time, remaining: Math.max(0, activity.maxParticipants - participants) }
  }).filter((slot) => slot.remaining > 0)
}

export function validateActivityBooking({ activityId, activity: activityOverride, date, time, participants, youngestAge, userId, reservations = [] }) {
  const activity = activityOverride || getActivity(activityId)
  const count = Number(participants)
  if (!activity || activity.available === false) return { valid: false, error: 'This experience is not currently available.' }
  if (!date || activityAvailability(activity, date, reservations).length === 0) return { valid: false, error: 'Choose an available date within the next 90 days.' }
  if (!Number.isInteger(count) || count < 1) return { valid: false, error: 'Choose at least one participant.' }
  if (count > activity.maxParticipants) return { valid: false, error: `This experience allows up to ${activity.maxParticipants} participants per slot.` }
  if (youngestAge !== undefined && Number(youngestAge) < activity.minAge) return { valid: false, error: `All participants must meet the minimum age of ${activity.minAge}.` }
  const duplicate = reservations.some((booking) => booking.userId === userId && booking.activityId === activityId && booking.date === date && booking.time === time && booking.status !== 'Cancelled')
  if (duplicate) return { valid: false, error: 'You already have an active booking for this experience and time.' }
  const slot = activityAvailability(activity, date, reservations).find((item) => item.time === time)
  if (!slot || count > slot.remaining) return { valid: false, error: `Only ${slot?.remaining || 0} participant places remain in this time slot.` }
  return { valid: true, activity, total: activity.price * count }
}