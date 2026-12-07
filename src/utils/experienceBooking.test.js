import assert from 'node:assert/strict'
import test from 'node:test'
import { activityAvailability, getDateAfterDays, validateActivityBooking } from './experienceBooking.js'
import { EXPERIENCES } from './experienceConfig.js'

const rafting = EXPERIENCES.find((activity) => activity.id === 'rafting-rishikesh')
const date = getDateAfterDays(5)

test('activity slots have configured capacity and respect unavailable dates', () => {
  assert.equal(activityAvailability(rafting, date, [])[0].remaining, rafting.maxParticipants)
  assert.deepEqual(activityAvailability(rafting, getDateAfterDays(-1), []), [])
  assert.deepEqual(activityAvailability({ ...rafting, available: false }, date, []), [])
})

test('activity booking validates age, capacity, duplicates and total', () => {
  const base = { activityId: rafting.id, date, time: rafting.slots[0], userId: 'customer-1', reservations: [] }
  assert.equal(validateActivityBooking({ ...base, participants: 2 }).total, rafting.price * 2)
  assert.match(validateActivityBooking({ ...base, participants: 0 }).error, /at least one/)
  assert.match(validateActivityBooking({ ...base, participants: rafting.maxParticipants + 1 }).error, /up to/)
  assert.match(validateActivityBooking({ ...base, participants: 2, youngestAge: 13 }).error, /minimum age/)
  assert.match(validateActivityBooking({ ...base, participants: 2, reservations: [{ ...base, participants: 2, status: 'Confirmed' }] }).error, /already have/)
  assert.match(validateActivityBooking({ ...base, participants: 11, reservations: [{ ...base, userId: 'customer-2', participants: 2, status: 'Confirmed' }] }).error, /places remain/)
})