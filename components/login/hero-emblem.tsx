import Image from 'next/image'
import { cn } from '@/lib/utils'

export function HeroEmblem({ className }: { className?: string }) {
  return (
    <div className={cn('relative mx-auto aspect-square w-56 sm:w-72', className)}>
      <div className="animate-glow-pulse absolute inset-6 rounded-full bg-gold/25 blur-3xl" aria-hidden="true" />
      <svg viewBox="0 0 200 200" className="animate-ring-spin absolute inset-0 size-full text-gold/50" aria-hidden="true">
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 6" />
        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="40 14 4 14" />
      </svg>
      <svg viewBox="0 0 200 200" className="animate-ring-spin-reverse absolute inset-3 size-[calc(100%-1.5rem)] text-cyan/40" aria-hidden="true">
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="1 4" />
        <circle cx="100" cy="100" r="84" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="60 30" />
      </svg>
      <div className="animate-emblem-rise absolute inset-[14%] overflow-hidden rounded-full">
        <Image
          src="/images/police-emblem-placeholder.png"
          alt="Gold police emblem (placeholder for the authorized Bihar Police emblem)"
          fill
          priority
          sizes="(min-width: 640px) 288px, 224px"
          className="scale-[1.7] object-contain drop-shadow-[0_0_30px_rgba(212,175,55,0.45)]"
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-light-sweep" aria-hidden="true" />
      </div>
    </div>
  )
}
