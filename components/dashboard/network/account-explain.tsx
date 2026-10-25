import { Info } from 'lucide-react'
import { ANALYSES } from '@/lib/data/case'
import { RISK_COLORS } from '@/lib/data/districts'
import { formatINR } from '@/lib/format'
import { EvidenceChip, LevelTag, Panel, ScoreBadge } from '../ui'

export function AccountExplain({ accountId }: { accountId: string }) {
  const a = ANALYSES.get(accountId)
  if (!a) return null
  const { account } = a
  const isVictim = account.role === 'victim'
  const isControl = account.role === 'merchant'

  return (
    <Panel
      title={`${account.label} · ${account.masked}`}
      description={`${account.bank} · ${account.district} · role: ${account.role}`}
      actions={
        !isVictim && (
          <div className="flex items-center gap-2">
            <LevelTag level={a.level} />
            <ScoreBadge score={a.score} level={a.level} className="text-sm" />
          </div>
        )
      }
    >
      <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <Fact label="Inflow" value={formatINR(a.inflow)} />
        <Fact label="Outflow" value={formatINR(a.outflow)} />
        <Fact label="Fan-in / out" value={`${a.fanIn} / ${a.fanOut}`} />
        <Fact label="Median hold" value={a.medianHoldMinutes === null ? '—' : `${Math.round(a.medianHoldMinutes)} min`} />
      </dl>

      {isVictim ? (
        <p className="mt-4 rounded-lg border border-cyan/30 bg-cyan/5 p-3 text-sm text-foreground">
          Complainant account. Not scored — it is the source of the money trail. Linked complaint: <EvidenceChip id={account.linkedComplaints[0]} />
        </p>
      ) : (
        <>
          <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Why this score?</h3>
          <ol className="mt-2 space-y-3">
            {a.factors.map((f) => (
              <li key={f.label}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className={f.points > 0 ? 'text-foreground' : 'text-muted-foreground'}>{f.label}</span>
                  <span className="shrink-0 font-mono text-xs">
                    <span className="font-semibold text-foreground">+{f.points}</span>
                    <span className="text-muted-foreground"> / {f.max}</span>
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${(f.points / f.max) * 100}%`, background: RISK_COLORS[a.level] }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{f.detail}</p>
                {f.evidence.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {f.evidence.map((e) => (
                      <EvidenceChip key={e} id={e} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
          {isControl && (
            <p className="mt-3 text-xs text-risk-low">Control node: legitimate low-value payment, correctly scored low by the same rules.</p>
          )}
        </>
      )}

      <p className="mt-4 flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-3 shrink-0 text-cyan" aria-hidden="true" />
        Heuristic, rule-weighted score computed from the synthetic transaction graph. Decision support only — an officer must verify before any freeze or legal action.
      </p>
    </Panel>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-muted/30 p-2">
      <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground">{value}</dd>
    </div>
  )
}
