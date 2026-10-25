'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

const BOOT_LINES = [
  'Initialising secure command channel…',
  'Loading 38 district risk models (synthetic)…',
  'Mounting fraud network graph engine…',
  'Access control: officer authentication required',
]

export function IntroOverlay() {
  const [phase, setPhase] = useState<'playing' | 'leaving' | 'done'>('playing')
  const [lines, setLines] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done')
      return
    }
    const timers = BOOT_LINES.map((_, i) => setTimeout(() => setLines(i + 1), 500 + i * 450))
    timers.push(setTimeout(() => setPhase('leaving'), 2900))
    timers.push(setTimeout(() => setPhase('done'), 3600))
    return () => timers.forEach(clearTimeout)
  }, [])

  if (phase === 'done') return null

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-700',
        phase === 'leaving' && 'pointer-events-none opacity-0',
      )}
      role="presentation"
    >
      <div className="animate-emblem-rise relative size-40 sm:size-48">
        <div className="animate-glow-pulse absolute inset-0 rounded-full bg-cyan/30 blur-3xl" aria-hidden="true" />
        <Image src="/images/bihar-cyber-drishti-logo.jpg" alt="" fill priority sizes="192px" className="rounded-full object-cover" />
      </div>
      <p className="animate-fade-up mt-8 text-center text-lg font-semibold tracking-[0.35em] text-gold sm:text-2xl [animation-delay:600ms]">
        BIHAR CYBER DRISHTI
      </p>
      <ul className="mt-6 h-24 w-72 space-y-1 font-mono text-[11px] text-cyan/80 sm:w-96">
        {BOOT_LINES.slice(0, lines).map((line) => (
          <li key={line} className="animate-fade-up">
            {'> '}
            {line}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setPhase('done')}
        className="absolute bottom-8 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
      >
        Skip intro
      </button>
    </div>
  )
}
