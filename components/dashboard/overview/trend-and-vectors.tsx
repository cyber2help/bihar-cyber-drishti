'use client'

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { District } from '@/lib/data/districts'
import { stateTrend } from '@/lib/data/districts'
import { Panel } from '../ui'

const TREND = stateTrend()

export function TrendChart() {
  return (
    <Panel title="State Complaint Trend" description="Daily complaints vs AI-flagged suspicious transactions · last 30 days (synthetic)">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={TREND} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="g-complaints" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="g-flagged" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--risk-critical)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--risk-critical)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
            <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: 'var(--foreground)' }}
            />
            <Area type="monotone" dataKey="complaints" name="Complaints" stroke="var(--gold)" strokeWidth={2} fill="url(#g-complaints)" />
            <Area type="monotone" dataKey="flagged" name="Flagged txns" stroke="var(--risk-critical)" strokeWidth={2} fill="url(#g-flagged)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}

export function ThreatVectors({ vectors, scope }: { vectors: { name: string; count: number }[]; scope: string }) {
  const max = vectors[0]?.count ?? 1
  const total = vectors.reduce((s, v) => s + v.count, 0)
  return (
    <Panel title="Threat Vector Breakdown" description={`${scope} · last 30 days by crime category`}>
      <ul className="space-y-3">
        {vectors.map((v) => (
          <li key={v.name}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-foreground">{v.name}</span>
              <span className="font-mono text-xs text-muted-foreground">
                <span className="text-foreground">{v.count}</span> · {Math.round((v.count / total) * 100)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan to-gold" style={{ width: `${(v.count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function vectorsFor(districts: District[]) {
  const totals = new Map<string, number>()
  for (const d of districts) for (const v of d.vectors) totals.set(v.name, (totals.get(v.name) ?? 0) + v.count)
  return Array.from(totals, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}
