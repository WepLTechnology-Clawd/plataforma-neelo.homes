import { cookies } from 'next/headers'
import { supabaseAdmin } from './supabase'

const SESSION_COOKIE_NAME = 'neelo_session'
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days

// Simple hash function for password (using Web Crypto API compatible approach)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password + process.env.AUTH_SECRET || 'neelo-secret-key')
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password)
  return passwordHash === hash
}

export async function createSession(): Promise<string> {
  const sessionId = crypto.randomUUID()
  const expiry = Date.now() + SESSION_DURATION
  return Buffer.from(JSON.stringify({ sessionId, expiry })).toString('base64')
}

export async function validateSession(token: string): Promise<boolean> {
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString())
    return decoded.expiry > Date.now()
  } catch {
    return false
  }
}

export async function getSession(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE_NAME)?.value || null
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  })
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession()
  if (!session) return false
  return validateSession(session)
}

export async function getAppSettings() {
  const { data, error } = await supabaseAdmin
    .from('app_settings')
    .select('*')
    .limit(1)
    .single()

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching settings:', error)
  }

  return data
}

export async function initializeAppSettings(username: string, password: string, pin: string = '1234') {
  const passwordHash = await hashPassword(password)

  const { data, error } = await supabaseAdmin
    .from('app_settings')
    .insert({
      username,
      password_hash: passwordHash,
      charge_pin: pin,
    })
    .select()
    .single()

  if (error) {
    console.error('Error initializing settings:', error)
    throw error
  }

  return data
}

export async function updateCredentials(username: string, password: string) {
  const settings = await getAppSettings()
  if (!settings) throw new Error('Settings not found')

  const passwordHash = await hashPassword(password)

  const { error } = await supabaseAdmin
    .from('app_settings')
    .update({
      username,
      password_hash: passwordHash,
      updated_at: new Date().toISOString(),
    })
    .eq('id', settings.id)

  if (error) throw error
}

export async function updatePin(pin: string) {
  const settings = await getAppSettings()
  if (!settings) throw new Error('Settings not found')

  const { error } = await supabaseAdmin
    .from('app_settings')
    .update({
      charge_pin: pin,
      updated_at: new Date().toISOString(),
    })
    .eq('id', settings.id)

  if (error) throw error
}
