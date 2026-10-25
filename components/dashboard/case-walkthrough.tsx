import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TabId } from './dashboard-app'

const STEPS: { n: number; title: string; detail: string; tab: TabId }[] = [
  { n: 1, title: 'Detect', detail: '3 complaints flag mule accounts', tab: 'network' },
  { n: 2, title: 'Trace', detail: 'Money trail to exit points', tab: 'network' },
  { n: 3, title: 'Explain', detail: 'Factor-level risk scores', tab: 'network' },
  { n: 4, title: 'Hotspot', detail: 'Nawada district risk', tab: 'overview' },
  { n: 5, title: 'Alert', detail: 'LEA action console', tab: 'investigation' },
  { n: 6, title: 'Report', detail: 'Download case report', tab: 'investigation' },
]

export function CaseWalkthrough({ current, onNavigate, caseId }: { current: TabId; onNavigate: (t: TabId) => void; caseId: string }) {
  return (
    <section aria-label="End-to-end demo case" className="rounded-xl border border-gold/25 bg-gradient-to-r from-gold/10 via-card/60 to-cyan/5 p-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <p className="shrink-0 px-1 font-mono text-[11px] uppercase tracking-widest text-gold">
          Demo case <span className="text-foreground">{caseId}</span>
        </p>
        <ol className="flex flex-1 gap-1 overflow-x-auto">
          {STEPS.map((s, i) => (
            <li key={s.n} className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => onNavigate(s.tab)}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition hover:bg-secondary',
                  current === s.tab && 'bg-secondary/80',
                )}
              >
                <span
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full font-mono text-[11px] font-bold',
                    current === s.tab ? 'bg-gold text-gold-foreground' : 'border border-gold/40 text-gold',
                  )}
                >
                  {s.n}
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-semibold text-foreground">{s.title}</span>
                  <span className="block text-[10px] text-muted-foreground">{s.detail}</span>
                </span>
              </button>
              {i < STEPS.length - 1 && <ChevronRight className="size-3.5 text-muted-foreground/50" aria-hidden="true" />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
