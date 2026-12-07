import { HOTEL, ROOMS, SEASONS, SERVICES } from './hotelConfig.js'

const ROOM_RATES_KEY = 'namma-stay-room-rates-v1'
const ROOM_INVENTORY_KEY = 'namma-stay-room-inventory-v1'

function readOverrides(key) {
  try {
    const value = JSON.parse(globalThis.localStorage?.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

export function getRoomRates() {
  return readOverrides(ROOM_RATES_KEY)
}

export function saveRoomRates(rates) {
  globalThis.localStorage?.setItem(ROOM_RATES_KEY, JSON.stringify(rates))
}

export function getRoomRate(roomId) {
  const room = ROOMS.find((item) => item.id === roomId)
  const override = Number(getRoomRates()[roomId])
  return Number.isFinite(override) && override > 0 ? override : room?.price || 0
}

export function getRoomInventory() {
  return { ...HOTEL.inventory, ...readOverrides(ROOM_INVENTORY_KEY) }
}

export function saveRoomInventory(inventory) {
  globalThis.localStorage?.setItem(ROOM_INVENTORY_KEY, JSON.stringify(inventory))
}

export function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  const start = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)
  const nights = Math.round((end - start) / 86_400_000)
  return Number.isFinite(nights) && nights > 0 ? nights : 0
}

export function getSeason(date) {
  const monthDay = date.slice(5)
  return Object.entries(SEASONS).find(([, season]) =>
    season.ranges.some(({ start, end }) => monthDay >= start && monthDay <= end),
  )?.[0] ?? 'normal'
}

export function quoteBooking({ roomId, checkIn, checkOut, guests = 1, rooms = 1, services = {} }) {
  const room = ROOMS.find((item) => item.id === roomId)
  const baseRate = room ? getRoomRate(room.id) : 0
  const nights = calculateNights(checkIn, checkOut)
  if (!room || nights < 1) return null

  const seasonTotals = { peak: 0, normal: 0, off: 0 }
  const seasonNights = { peak: 0, normal: 0, off: 0 }
  const cursor = new Date(`${checkIn}T00:00:00`)
  for (let index = 0; index < nights; index += 1) {
    const date = new Date(cursor)
    date.setDate(cursor.getDate() + index)
    const key = date.toLocaleDateString('en-CA')
    const season = getSeason(key)
    seasonNights[season] += 1
    seasonTotals[season] += baseRate * SEASONS[season].multiplier * rooms
  }

  const roomBase = baseRate * nights * rooms
  const roomTotal = Object.values(seasonTotals).reduce((sum, value) => sum + value, 0)
  const serviceLines = SERVICES.flatMap((service) => {
    const quantity = Number(services[service.id] || 0)
    if (quantity <= 0) return []
    const factor = service.multiplier === 'guestNight' ? guests * nights
      : service.multiplier === 'roomNight' ? rooms * nights
        : service.multiplier === 'guest' ? guests : 1
    return [{ ...service, quantity, total: service.price * quantity * factor }]
  })
  const serviceTotal = serviceLines.reduce((sum, line) => sum + line.total, 0)
  const subtotal = roomTotal + serviceTotal
  const tax = subtotal * HOTEL.taxRate

  return {
    nights,
    roomBase,
    baseRate,
    roomTotal,
    seasonalAdjustment: roomTotal - roomBase,
    seasonTotals,
    seasonNights,
    serviceLines,
    serviceTotal,
    subtotal,
    tax,
    total: subtotal + tax,
  }
}

export function roomAvailability({ roomId, checkIn, checkOut, rooms = 1, bookings = [], inventory = {} }) {
  if (!roomId || !checkIn || !checkOut || checkOut <= checkIn) return { available: false, remaining: 0 }
  const capacity = Number(inventory[roomId] || 0)
  const occupied = bookings
    .filter((booking) => booking.roomId === roomId && booking.status !== 'Cancelled' && booking.checkIn < checkOut && booking.checkOut > checkIn)
    .reduce((sum, booking) => sum + Number(booking.rooms || 1), 0)
  const remaining = Math.max(0, capacity - occupied)
  return { available: Number(rooms) <= remaining, remaining }
}