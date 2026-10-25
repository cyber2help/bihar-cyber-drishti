import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { RISK_COLORS, type District } from '@/lib/data/districts'
import { cn } from '@/lib/utils'
import { Panel } from '../ui'

export function DistrictRanking({
  districts,
  selected,
  onSelect,
}: {
  districts: District[]
  selected: string
  onSelect: (name: string) => void
}) {
  return (
    <Panel title="District Risk Ranking" description={`${districts.length} of 38 districts shown · select to inspect`} bodyClassName="p-0">
      <ol className="max-h-[540px] divide-y divide-border overflow-y-auto">
        {districts.map((d, i) => (
          <li key={d.name}>
            <button
              type="button"
              onClick={() => onSelect(d.name)}
              aria-pressed={d.name === selected}
              className={cn(
                'flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-accent/60',
                d.name === selected && 'bg-gold/10 shadow-[inset_3px_0_0_var(--gold)]',
              )}
            >
              <span className="w-6 font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
              <span className="size-2 shrink-0 rounded-full" style={{ background: RISK_COLORS[d.level] }} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{d.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{d.topVector}</span>
              </span>
              {d.trendPct >= 0 ? (
                <ArrowUpRight className="size-4 text-risk-critical" aria-label="Rising" />
              ) : (
                <ArrowDownRight className="size-4 text-risk-low" aria-label="Falling" />
              )}
              <span className="w-12 text-right font-mono text-sm font-semibold tabular-nums" style={{ color: RISK_COLORS[d.level] }}>
                {d.score.toFixed(1)}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
