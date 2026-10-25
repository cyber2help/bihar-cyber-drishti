'use server'

import { redirect } from 'next/navigation'
import { createSession, destroySession } from '@/lib/session'

// Demo officer directory for the hackathon prototype. Replace with a real identity provider.
const DEMO_USERS = [{ email: 'analyst@demo.test', password: 'Demo@12345', name: 'Demo Analyst', role: 'Analyst' as const }]

export type LoginState = { error?: string; email?: string }

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) return { error: 'Enter your Officer ID / email and password.', email }
  if (email.length > 120 || password.length > 128) return { error: 'Invalid credentials.', email }

  await new Promise((r) => setTimeout(r, 400))
  const user = DEMO_USERS.find((u) => u.email === email && u.password === password)
  if (!user) {
    console.log(`[audit] failed sign-in attempt for ${email.replace(/(.{2}).+(@.+)/, '$1***$2')}`)
    return { error: 'Invalid credentials. Access attempt has been logged.', email }
  }

  await createSession({ email: user.email, name: user.name, role: user.role })
  console.log(`[audit] sign-in success for ${user.email}`)
  redirect('/dashboard')
}

export async function logout() {
  await destroySession()
  redirect('/')
}
