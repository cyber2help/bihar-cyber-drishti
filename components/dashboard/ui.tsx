import { cn } from '@/lib/utils'
import { RISK_LABEL, type RiskLevel } from '@/lib/data/districts'

export function Panel({
  title,
  description,
  actions,
  className,
  bodyClassName,
  children,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
  bodyClassName?: string
  children: React.ReactNode
}) {
  return (
    <section className={cn('flex min-w-0 flex-col rounded-xl border border-border bg-card/80 backdrop-blur', className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 md:px-5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground md:text-base">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className={cn('min-w-0 flex-1 p-4 md:p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

const LEVEL_STYLES: Record<RiskLevel, string> = {
  critical: 'bg-risk-critical text-white',
  high: 'bg-risk-high text-black',
  medium: 'bg-risk-medium text-black',
  low: 'bg-risk-low text-black',
}

export function ScoreBadge({ score, level, className }: { score: number; level: RiskLevel; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-12 justify-center rounded px-1.5 py-0.5 font-mono text-xs font-bold tabular-nums', LEVEL_STYLES[level], className)}>
      {score.toFixed(1)}
    </span>
  )
}

export function LevelTag({ level }: { level: RiskLevel }) {
  const text: Record<RiskLevel, string> = {
    critical: 'text-risk-critical',
    high: 'text-risk-high',
    medium: 'text-risk-medium',
    low: 'text-risk-low',
  }
  return <span className={cn('text-xs font-medium', text[level])}>{RISK_LABEL[level]}</span>
}

export function GhostButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:border-gold/40 hover:bg-secondary disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export function GoldButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-gold-foreground transition hover:brightness-110',
        className,
      )}
      {...props}
    />
  )
}

export function EvidenceChip({ id }: { id: string }) {
  return <code className="rounded border border-cyan/25 bg-cyan/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan">{id}</code>
}
