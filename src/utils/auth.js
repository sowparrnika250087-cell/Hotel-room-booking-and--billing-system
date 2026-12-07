const USERS_KEY = 'namma-stay-users-v1'
const SESSION_KEY = 'namma-stay-session-v1'

export const DEMO_ACCOUNTS = [
  { id: 'namma-demo-customer', name: 'Aarav Sharma', email: 'customer@namma.in', phone: '+919876540128', password: 'Stay@123', role: 'customer', city: 'Jaipur', state: 'Rajasthan' },
  { id: 'namma-demo-reception', name: 'Meera Nair', email: 'reception@namma.in', phone: '+919876540162', password: 'Desk@123', role: 'receptionist', city: 'Jaipur', state: 'Rajasthan' },
  { id: 'namma-demo-admin', name: 'Namma Administrator', email: 'admin@namma.in', phone: '+919876540199', password: 'Admin@123', role: 'admin', city: 'Jaipur', state: 'Rajasthan' },
]

function readUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

function normalizeIdentifier(identifier) {
  const value = identifier.trim().toLowerCase()
  return value.includes('@') ? value : value.replace(/[^\d+]/g, '')
}

function cleanUser(user) {
  return Object.fromEntries(Object.entries(user).filter(([key]) => key !== 'passwordHash' && key !== 'passwordSalt' && key !== 'password'))
}

async function passwordHash(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Password hashing needs a secure browser context (HTTPS or localhost).')
  const bytes = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function newSalt() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export async function initializeAuth() {
  const users = readUsers()
  for (const account of DEMO_ACCOUNTS) {
    if (!users.some((user) => user.id === account.id)) {
      const passwordSalt = newSalt()
      const profile = Object.fromEntries(Object.entries(account).filter(([key]) => key !== 'password'))
      users.push({ ...profile, passwordSalt, passwordHash: await passwordHash(account.password, passwordSalt), demo: true })
    }
  }
  writeUsers(users.map((user) => {
    const storedUser = { ...user }
    delete storedUser.password
    return storedUser
  }))
  return getSessionUser()
}

export function getSessionUser() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null')
    return readUsers().map(cleanUser).find((user) => user.id === session?.userId) || null
  } catch {
    return null
  }
}

export async function login(identifier, password, remember = true) {
  const users = readUsers()
  const normalized = normalizeIdentifier(identifier)
  const user = users.find((item) => normalizeIdentifier(item.email) === normalized || normalizeIdentifier(item.phone) === normalized)
  if (!user || await passwordHash(password, user.passwordSalt) !== user.passwordHash) {
    throw new Error('Those details do not match an account. Check them and try again.')
  }
  const session = JSON.stringify({ userId: user.id, createdAt: new Date().toISOString() })
  if (remember) {
    localStorage.setItem(SESSION_KEY, session)
    sessionStorage.removeItem(SESSION_KEY)
  } else {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.setItem(SESSION_KEY, session)
  }
  return cleanUser(user)
}

export async function register(profile) {
  const users = readUsers()
  const email = profile.email.trim().toLowerCase()
  const phone = `+91${profile.phone.replace(/\D/g, '').replace(/^91/, '')}`
  if (users.some((user) => user.email === email || user.phone === phone)) {
    throw new Error('An account already uses that email or mobile number.')
  }
  const passwordSalt = newSalt()
  const user = {
    id: `customer-${crypto.randomUUID()}`,
    name: profile.name.trim(),
    email,
    phone,
    city: profile.city.trim(),
    state: profile.state.trim(),
    role: 'customer',
    demo: false,
    passwordSalt,
    passwordHash: '',
    createdAt: new Date().toISOString(),
  }
  user.passwordHash = await passwordHash(profile.password, passwordSalt)
  users.push(user)
  writeUsers(users)
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, createdAt: new Date().toISOString() }))
  return cleanUser(user)
}

export async function resetDemoPassword(identifier, password) {
  const normalized = normalizeIdentifier(identifier)
  const users = readUsers()
  const index = users.findIndex((user) => normalizeIdentifier(user.email) === normalized || normalizeIdentifier(user.phone) === normalized)
  if (index < 0) throw new Error('No account was found with those details.')
  const passwordSalt = newSalt()
  users[index] = { ...users[index], passwordSalt, passwordHash: await passwordHash(password, passwordSalt) }
  writeUsers(users)
}

export function updateProfile(userId, changes) {
  const users = readUsers()
  const index = users.findIndex((user) => user.id === userId)
  if (index < 0) throw new Error('Account not found.')
  const email = changes.email.trim().toLowerCase()
  const phone = `+91${changes.phone.replace(/\D/g, '').replace(/^91/, '')}`
  if (users.some((user, userIndex) => userIndex !== index && (user.email === email || user.phone === phone))) {
    throw new Error('Another account uses that email or mobile number.')
  }
  users[index] = { ...users[index], name: changes.name.trim(), email, phone, city: changes.city.trim(), state: changes.state.trim() }
  writeUsers(users)
  return cleanUser(users[index])
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

export function listUsers() {
  return readUsers().map(cleanUser)
}