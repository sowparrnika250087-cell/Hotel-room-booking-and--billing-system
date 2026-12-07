const ACTIVITIES_KEY = 'namma-stay-activities-v1'
const ACTIVITY_BOOKINGS_KEY = 'namma-stay-activity-bookings-v1'
const PAYMENTS_KEY = 'namma-stay-simulated-payments-v1'
const FOOD_ORDERS_KEY = 'namma-stay-food-orders-v1'

function readArray(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null')
    return Array.isArray(value) ? value : fallback
  } catch {
    return fallback
  }
}

function writeArray(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const loadActivities = (defaults) => {
  const saved = readArray(ACTIVITIES_KEY)
  return saved.length ? saved : defaults
}
export const saveActivities = (activities) => writeArray(ACTIVITIES_KEY, activities)
export const loadActivityBookings = () => readArray(ACTIVITY_BOOKINGS_KEY)
export const saveActivityBookings = (bookings) => writeArray(ACTIVITY_BOOKINGS_KEY, bookings)
export const loadPayments = () => readArray(PAYMENTS_KEY)
export const savePayments = (payments) => writeArray(PAYMENTS_KEY, payments)
export const loadFoodOrders = () => readArray(FOOD_ORDERS_KEY)
export const saveFoodOrders = (orders) => writeArray(FOOD_ORDERS_KEY, orders)