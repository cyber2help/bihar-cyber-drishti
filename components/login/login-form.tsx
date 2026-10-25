'use client'

import { useActionState, useRef, useState } from 'react'
import Image from 'next/image'
import { Eye, EyeOff, KeyRound, Loader2, Lock, User } from 'lucide-react'
import { login, type LoginState } from '@/app/actions/auth'

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {})
  const [showPassword, setShowPassword] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const fillDemo = () => {
    if (emailRef.current) emailRef.current.value = 'analyst@demo.test'
    if (passwordRef.current) passwordRef.current.value = 'Demo@12345'
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-gold/25 bg-[oklch(0.14_0.025_258/0.82)] p-6 shadow-[0_0_60px_-15px_rgba(212,175,55,0.35)] backdrop-blur-xl sm:p-8">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden="true" />
      <div className="flex items-center gap-3">
        <Image
          src="/images/bihar-cyber-drishti-logo.jpg"
          alt="Bihar Cyber Drishti logo"
          width={48}
          height={48}
          className="size-12 rounded-full border border-cyan/30 object-cover"
        />
        <div>
          <h2 className="text-xl font-semibold text-foreground">Secure officer sign-in</h2>
          <p className="text-sm text-muted-foreground">Authorized personnel only. All access is logged.</p>
        </div>
      </div>

      <form action={action} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Officer ID / Email
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              defaultValue={state.email}
              placeholder="officer@demo.test"
              className="h-11 w-full rounded-lg border border-input bg-black/40 pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-2 focus:ring-gold/30 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              ref={passwordRef}
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              className="h-11 w-full rounded-lg border border-input bg-black/40 pr-11 pl-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-2 focus:ring-gold/30 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {state.error && (
          <p role="alert" className="rounded-md border border-risk-critical/40 bg-risk-critical/10 px-3 py-2 text-sm text-risk-critical">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-[oklch(0.85_0.13_85)] to-[oklch(0.7_0.13_75)] text-sm font-semibold text-gold-foreground shadow-[0_0_24px_-6px_rgba(212,175,55,0.7)] transition hover:brightness-110 disabled:opacity-70"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <KeyRound className="size-4" aria-hidden="true" />}
          {pending ? 'Verifying credentials…' : 'Secure sign-in'}
        </button>
      </form>

      <div className="mt-5 rounded-lg border border-dashed border-cyan/30 bg-cyan/5 p-3">
        <p className="font-mono text-[11px] uppercase tracking-widest text-cyan">Demo credentials</p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          analyst@demo.test <span className="text-muted-foreground/50">/</span> Demo@12345
        </p>
        <button type="button" onClick={fillDemo} className="mt-2 text-xs font-medium text-gold hover:underline">
          Fill demo credentials
        </button>
      </div>
    </div>
  )
}
