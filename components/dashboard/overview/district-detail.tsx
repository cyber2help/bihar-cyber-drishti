import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react'
import { RISK_COLORS, type District } from '@/lib/data/districts'
import { formatLakh } from '@/lib/format'
import { EvidenceChip, LevelTag, Panel, ScoreBadge } from '../ui'

export function DistrictDetail({ district }: { district: District }) {
  const max = district.factors[0]?.points ?? 1
  return (
    <Panel
      title={`${district.name} — Explainable risk score`}
      description={`${district.division} Division · Each factor below adds weighted points to the risk index`}
      actions={
        <div className="flex items-center gap-2">
          <LevelTag level={district.level} />
          <ScoreBadge score={district.score} level={district.level} className="text-sm" />
        </div>
      }
    >
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Complaints 30d" value={String(district.complaints30d)} />
        <Stat label="Reported loss" value={formatLakh(district.lossLakh)} />
        <Stat label="Flagged mule a/c" value={String(district.muleAccounts)} />
        <Stat
          label="Trend"
          value={
            <span className={district.trendPct >= 0 ? 'text-risk-critical' : 'text-risk-low'}>
              {district.trendPct >= 0 ? <ArrowUpRight className="inline size-4" /> : <ArrowDownRight className="inline size-4" />}
              {Math.abs(district.trendPct)}%
            </span>
          }
        />
      </dl>

      <ol className="mt-5 space-y-4">
        {district.factors.map((f) => (
          <li key={f.key}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium text-foreground">{f.label}</p>
              <p className="shrink-0 font-mono text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">+{f.points}</span> pts · w {f.weight}
              </p>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full" style={{ width: `${(f.points / max) * 100}%`, background: RISK_COLORS[district.level] }} />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">{f.detail}</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {f.evidence.map((e) => (
                <EvidenceChip key={e} id={e} />
              ))}
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-5 flex gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0 text-cyan" aria-hidden="true" />
        Score = Σ (weight × normalised signal × 100). Weights are transparent demo values, not a trained model. Evidence IDs reference synthetic records.
      </p>
    </Panel>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-2.5">
      <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-mono text-base font-semibold text-foreground">{value}</dd>
    </div>
  )
}
