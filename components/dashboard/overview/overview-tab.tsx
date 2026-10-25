'use client'

import { useState } from 'react'
import { AlertTriangle, Download, FileWarning, IndianRupee, MapPinned, Users } from 'lucide-react'
import { DISTRICTS_BY_NAME, DIVISIONS, RANKED_DISTRICTS, RISK_LABEL, type District, type RiskLevel } from '@/lib/data/districts'
import { downloadFile, formatLakh, toCSV } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useAudit } from '../audit-context'
import { GhostButton, Panel } from '../ui'
import { BiharRiskMap } from './bihar-risk-map'
import { DistrictDetail } from './district-detail'
import { DistrictRanking } from './district-ranking'
import { ForecastTable } from './forecast-table'
import { ThreatVectors, TrendChart, vectorsFor } from './trend-and-vectors'

const LEVELS: RiskLevel[] = ['critical', 'high', 'medium', 'low']

export function OverviewTab() {
  const { log } = useAudit()
  const [selected, setSelected] = useState('Nawada')
  const [division, setDivision] = useState('All')
  const [levels, setLevels] = useState<Set<RiskLevel>>(new Set(LEVELS))

  const isVisible = (d: District) => (division === 'All' || d.division === division) && levels.has(d.level)
  const visible = RANKED_DISTRICTS.filter(isVisible)

  const district = DISTRICTS_BY_NAME.get(selected) ?? RANKED_DISTRICTS[0]

  const kpis = {
    complaints: visible.reduce((s, d) => s + d.complaints30d, 0),
    loss: visible.reduce((s, d) => s + d.lossLakh, 0),
    mules: visible.reduce((s, d) => s + d.muleAccounts, 0),
    critical: visible.filter((d) => d.level === 'critical').length,
    avg: visible.length ? visible.reduce((s, d) => s + d.score, 0) / visible.length : 0,
  }

  const selectDistrict = (name: string) => {
    setSelected(name)
    log('VIEW_DISTRICT', name)
  }

  const toggleLevel = (level: RiskLevel) =>
    setLevels((prev) => {
      const next = new Set(prev)
      if (next.has(level) && next.size > 1) next.delete(level)
      else next.add(level)
      return next
    })

  const exportCSV = () => {
    const rows = visible.map((d) => ({
      district: d.name,
      code: d.code,
      division: d.division,
      risk_score: d.score,
      risk_level: RISK_LABEL[d.level],
      complaints_30d: d.complaints30d,
      reported_loss_lakh: d.lossLakh,
      trend_pct: d.trendPct,
      forecast_7d: d.forecast7d,
      confidence_pct: d.confidence,
      flagged_mule_accounts: d.muleAccounts,
      top_vector: d.topVector,
      primary_driver: `${d.factors[0].label} (+${d.factors[0].points})`,
      data_notice: 'SYNTHETIC DEMO DATA',
    }))
    downloadFile(`bihar-district-risk-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows), 'text/csv;charset=utf-8')
    log('EXPORT_CSV', `${rows.length} districts (${division}, ${[...levels].join('/')})`)
  }

  return (
    <div className="space-y-4 md:space-y-5">
      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-5">
        <Kpi icon={FileWarning} label="Complaints (30d)" value={kpis.complaints.toLocaleString('en-IN')} sub="+18.4% vs prior 30d" tone="critical" />
        <Kpi icon={IndianRupee} label="Reported loss (30d)" value={formatLakh(kpis.loss)} sub="victim-declared amount" />
        <Kpi icon={MapPinned} label="Avg district risk" value={kpis.avg.toFixed(1)} sub={`${kpis.critical} critical districts`} tone="high" />
        <Kpi icon={Users} label="Flagged mule a/c" value={kpis.mules.toLocaleString('en-IN')} sub="pass-through pattern" />
        <Kpi icon={AlertTriangle} label="Active LEA alerts" value="6" sub="awaiting action" tone="critical" className="col-span-2 lg:col-span-1" />
      </ul>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 p-3">
        <label htmlFor="division" className="text-xs text-muted-foreground">
          Division
        </label>
        <select
          id="division"
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          className="h-8 rounded-md border border-input bg-secondary px-2 text-xs text-foreground"
        >
          <option>All</option>
          {DIVISIONS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
        <span className="text-xs text-muted-foreground">Risk level</span>
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => toggleLevel(l)}
            aria-pressed={levels.has(l)}
            className={cn(
              'rounded-full border px-2.5 py-1 text-xs transition',
              levels.has(l) ? 'border-gold/50 bg-gold/15 text-foreground' : 'border-border text-muted-foreground',
            )}
          >
            {RISK_LABEL[l]}
          </button>
        ))}
        <GhostButton onClick={exportCSV} className="ml-auto">
          <Download className="size-3.5" aria-hidden="true" /> Export visible ({visible.length}) CSV
        </GhostButton>
      </div>

      <div className="grid gap-4 md:gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Bihar District Risk Heatmap" description="Predicted 7-day cybercrime risk index · 38 districts · click a district to inspect">
          <BiharRiskMap selected={district.name} onSelect={selectDistrict} isVisible={isVisible} />
        </Panel>
        <DistrictRanking districts={visible} selected={district.name} onSelect={selectDistrict} />
      </div>

      <div className="grid gap-4 md:gap-5 xl:grid-cols-[1.2fr_1fr]">
        <DistrictDetail district={district} />
        <div className="grid gap-4 md:gap-5">
          <TrendChart />
          <ThreatVectors vectors={vectorsFor(visible)} scope={division === 'All' ? 'Bihar (visible districts)' : `${division} Division`} />
        </div>
      </div>

      <ForecastTable
        districts={visible}
        onSelect={selectDistrict}
        actions={
          <GhostButton onClick={exportCSV}>
            <Download className="size-3.5" aria-hidden="true" /> CSV
          </GhostButton>
        }
      />
    </div>
  )
}

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  tone,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  sub: string
  tone?: 'critical' | 'high'
  className?: string
}) {
  return (
    <li className={cn('rounded-xl border border-border bg-card/80 p-4', className)}>
      <div className="flex items-start justify-between">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <Icon className="size-4 text-gold" aria-hidden="true" />
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold text-foreground tabular-nums">{value}</p>
      <p className={cn('mt-1 text-xs', tone === 'critical' ? 'text-risk-critical' : tone === 'high' ? 'text-risk-high' : 'text-muted-foreground')}>{sub}</p>
    </li>
  )
}
