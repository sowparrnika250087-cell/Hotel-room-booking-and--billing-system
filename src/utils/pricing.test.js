import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateNights, getSeason, quoteBooking, roomAvailability } from './pricing.js'

test('calculates nights with checkout as an exclusive date', () => {
  assert.equal(calculateNights('2026-12-20', '2026-12-23'), 3)
  assert.equal(calculateNights('2026-12-20', '2026-12-20'), 0)
  assert.equal(calculateNights('', '2026-12-23'), 0)
})

test('classifies Jaipur winter, summer and monsoon dates', () => {
  assert.equal(getSeason('2026-12-14'), 'peak')
  assert.equal(getSeason('2026-05-20'), 'off')
  assert.equal(getSeason('2026-08-14'), 'normal')
})

test('applies seasonal adjustment, add-ons and tax consistently', () => {
  const quote = quoteBooking({
    roomId: 'standard',
    checkIn: '2026-09-30',
    checkOut: '2026-10-03',
    guests: 2,
    rooms: 1,
    services: { breakfast: 1, laundry: 2 },
  })

  assert.equal(quote.nights, 3)
  assert.equal(quote.seasonNights.normal, 1)
  assert.equal(quote.seasonNights.peak, 2)
  assert.ok(Math.abs(quote.roomBase + quote.seasonalAdjustment - quote.roomTotal) < 0.001)
  assert.equal(quote.serviceTotal, 4500)
  assert.ok(Math.abs(quote.total - (quote.subtotal + quote.tax)) < 0.001)
})

test('prevents overlapping room reservations from exceeding inventory', () => {
  const existing = [{ roomId: 'standard', checkIn: '2026-12-10', checkOut: '2026-12-13', rooms: 2, status: 'Confirmed' }]
  assert.deepEqual(roomAvailability({ roomId: 'standard', checkIn: '2026-12-12', checkOut: '2026-12-14', rooms: 2, bookings: existing, inventory: { standard: 3 } }), { available: false, remaining: 1 })
  assert.equal(roomAvailability({ roomId: 'standard', checkIn: '2026-12-13', checkOut: '2026-12-15', rooms: 2, bookings: existing, inventory: { standard: 3 } }).available, true)
})