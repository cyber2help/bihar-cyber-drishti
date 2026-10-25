import { Landmark, ShieldAlert } from 'lucide-react'

export function GovBar({ right }: { right?: React.ReactNode }) {
  return (
    <div className="relative z-20 border-b border-gold/15 bg-black/70 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-2 md:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gradient-to-b from-gold/25 to-gold/5 text-gold"
            title="Placeholder — replace with the authorized Government of Bihar emblem"
          >
            <Landmark className="size-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-xs font-medium text-gold">बिहार सरकार</p>
            <p className="text-sm font-semibold tracking-wide text-foreground">GOVERNMENT OF BIHAR</p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Emblem placeholder</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {right}
          <span className="hidden items-center gap-1.5 rounded border border-risk-high/40 bg-risk-high/10 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-risk-high sm:inline-flex">
            <ShieldAlert className="size-3" aria-hidden="true" />
            Hackathon prototype · Not an official portal
          </span>
        </div>
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
    </div>
  )
}
