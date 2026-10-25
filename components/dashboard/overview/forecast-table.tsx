import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { District } from '@/lib/data/districts'
import { formatLakh } from '@/lib/format'
import { LevelTag, Panel, ScoreBadge } from '../ui'

export function ForecastTable({
  districts,
  onSelect,
  actions,
}: {
  districts: District[]
  onSelect: (name: string) => void
  actions?: React.ReactNode
}) {
  return (
    <Panel
      title="Predictive Hotspot Forecast — all districts"
      description="Projected complaints for the next 7 days, with primary driver behind each score"
      actions={actions}
      bodyClassName="p-0"
    >
      <div className="max-h-[520px] overflow-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="sticky top-0 z-10 bg-card text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr className="border-b border-border">
              <th scope="col" className="px-4 py-2.5 font-medium">District</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Division</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Top vector</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Risk</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">30d</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Loss</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">7d fcst</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Conf.</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Trend</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Primary driver</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {districts.map((d) => (
              <tr key={d.name} className="cursor-pointer transition hover:bg-accent/50" onClick={() => onSelect(d.name)}>
                <td className="px-4 py-2.5 font-medium text-foreground">
                  {d.name} <span className="font-mono text-[10px] text-muted-foreground">{d.code}</span>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{d.division}</td>
                <td className="px-3 py-2.5 text-muted-foreground">{d.topVector}</td>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-2">
                    <ScoreBadge score={d.score} level={d.level} />
                    <LevelTag level={d.level} />
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums">{d.complaints30d}</td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground">{formatLakh(d.lossLakh)}</td>
                <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums">{d.forecast7d}</td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground">{d.confidence}%</td>
                <td className="px-3 py-2.5">
                  {d.trendPct >= 0 ? (
                    <span className="inline-flex items-center gap-1 text-xs text-risk-critical">
                      <ArrowUpRight className="size-3.5" aria-hidden="true" /> Rising
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-risk-low">
                      <ArrowDownRight className="size-3.5" aria-hidden="true" /> Easing
                    </span>
                  )}
                </td>
                <td className="max-w-64 truncate px-4 py-2.5 text-xs text-muted-foreground" title={d.factors[0].detail}>
                  {d.factors[0].label}: {d.factors[0].detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
