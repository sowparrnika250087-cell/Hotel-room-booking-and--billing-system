import { ROOMS } from './hotelConfig.js'
import { quoteBooking } from './pricing.js'

const STORAGE_KEY = 'gulmohar-bookings-v1'

function dateOffset(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString('en-CA')
}

function demoBooking({ id, name, email, phone, roomId, start, end, status, guests = 2, rooms = 1 }) {
  const checkIn = dateOffset(start)
  const checkOut = dateOffset(end)
  const room = ROOMS.find((item) => item.id === roomId)
  const quote = quoteBooking({ roomId, checkIn, checkOut, guests, rooms, services: {} })
  return {
    id,
    name,
    email,
    phone,
    userId: roomId === 'deluxe' ? 'namma-demo-customer' : undefined,
    roomId,
    roomName: room.name,
    checkIn,
    checkOut,
    guests,
    rooms,
    services: {},
    quote,
    status,
    createdAt: new Date().toISOString(),
  }
}

export function getDemoBookings() {
  return [
    demoBooking({ id: 'GUL-2408', name: 'Aarav Sharma', email: 'aarav@example.in', phone: '+91 98765 40128', roomId: 'deluxe', start: -1, end: 2, status: 'Checked in' }),
    demoBooking({ id: 'GUL-2407', name: 'Meera Iyer', email: 'meera@example.in', phone: '+91 98765 40162', roomId: 'suite', start: 5, end: 9, status: 'Confirmed', guests: 3 }),
    demoBooking({ id: 'GUL-2406', name: 'Kabir Singh', email: 'kabir@example.in', phone: '+91 98765 40134', roomId: 'standard', start: -12, end: -9, status: 'Checked out' }),
  ]
}

export function loadBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const bookings = saved ? JSON.parse(saved) : null
    return Array.isArray(bookings) ? bookings : getDemoBookings()
  } catch {
    return getDemoBookings()
  }
}

export function saveBookings(bookings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings))
  } catch {
    return false
  }
  return true
}