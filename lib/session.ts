import 'server-only'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'bcd_session'
const SESSION_TTL_SECONDS = 60 * 60 * 8

// Demo-only fallback so the prototype runs without configuration. Set SESSION_SECRET in production.
const secret = process.env.SESSION_SECRET ?? 'bcd-demo-secret-replace-before-any-real-deployment'

export type Session = { email: string; name: string; role: 'Analyst' | 'Supervisor'; issuedAt: number; expiresAt: number }

const encoder = new TextEncoder()

function base64url(bytes: Uint8Array) {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64url(input: string) {
  const bin = atob(input.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return base64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(data))))
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function createSession(user: Pick<Session, 'email' | 'name' | 'role'>) {
  const now = Math.floor(Date.now() / 1000)
  const payload: Session = { ...user, issuedAt: now, expiresAt: now + SESSION_TTL_SECONDS }
  const body = base64url(encoder.encode(JSON.stringify(payload)))
  const token = `${body}.${await hmac(body)}`
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  const [body, sig] = token.split('.')
  if (!body || !sig || !timingSafeEqual(sig, await hmac(body))) return null
  try {
    const session = JSON.parse(new TextDecoder().decode(fromBase64url(body))) as Session
    if (session.expiresAt < Math.floor(Date.now() / 1000)) return null
    return session
  } catch {
    return null
  }
}

export async function destroySession() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}
