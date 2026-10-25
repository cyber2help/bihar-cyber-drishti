'use client'

import { useMemo } from 'react'
import { ACCOUNTS, ANALYSES, TRANSACTIONS, type AccountRole, type MoneyPath } from '@/lib/data/case'
import { RISK_COLORS } from '@/lib/data/districts'
import { formatTime } from '@/lib/format'

const W = 1000
const H = 540
const COL_X = [70, 290, 510, 720, 920]

const ROLE_RING: Record<AccountRole, string> = {
  victim: 'var(--cyan)',
  mule: 'var(--risk-critical)',
  layer: 'var(--risk-high)',
  aggregator: 'var(--gold)',
  sink: 'oklch(0.75 0.2 330)',
  merchant: 'var(--muted-foreground)',
}

const LAYOUT = (() => {
  const byLayer = new Map<number, string[]>()
  for (const a of ACCOUNTS) byLayer.set(a.layer, [...(byLayer.get(a.layer) ?? []), a.id])
  const pos = new Map<string, { x: number; y: number }>()
  for (const [layer, ids] of byLayer) {
    const gap = H / (ids.length + 1)
    ids.forEach((id, i) => pos.set(id, { x: COL_X[layer], y: gap * (i + 1) }))
  }
  return pos
})()

type Edge = { key: string; from: string; to: string; amount: number; txns: typeof TRANSACTIONS; first: string }

const EDGES: Edge[] = (() => {
  const map = new Map<string, Edge>()
  for (const tx of TRANSACTIONS) {
    const key = `${tx.from}->${tx.to}`
    const e = map.get(key) ?? { key, from: tx.from, to: tx.to, amount: 0, txns: [], first: tx.timestamp }
    e.amount += tx.amount
    e.txns.push(tx)
    map.set(key, e)
  }
  return [...map.values()]
})()

const MAX_EDGE = Math.max(...EDGES.map((e) => e.amount))

export function MoneyTrailGraph({
  selectedNode,
  onSelectNode,
  highlightPath,
  cutoff,
}: {
  selectedNode: string | null
  onSelectNode: (id: string) => void
  highlightPath: MoneyPath | null
  cutoff: number
}) {
  const pathEdgeKeys = useMemo(() => {
    if (!highlightPath) return null
    const keys = new Set<string>()
    for (let i = 0; i < highlightPath.nodes.length - 1; i++) keys.add(`${highlightPath.nodes[i]}->${highlightPath.nodes[i + 1]}`)
    return keys
  }, [highlightPath])

  const neighbourKeys = useMemo(() => {
    if (!selectedNode) return null
    return new Set(EDGES.filter((e) => e.from === selectedNode || e.to === selectedNode).map((e) => e.key))
  }, [selectedNode])

  const activeNodes = useMemo(() => {
    const ids = new Set<string>()
    if (highlightPath) highlightPath.nodes.forEach((n) => ids.add(n))
    else if (selectedNode) {
      ids.add(selectedNode)
      EDGES.forEach((e) => {
        if (e.from === selectedNode) ids.add(e.to)
        if (e.to === selectedNode) ids.add(e.from)
      })
    }
    return ids.size ? ids : null
  }, [highlightPath, selectedNode])

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[720px]" role="img" aria-label="Directed money trail graph from victim accounts through mule layers to exit points">
        <defs>
          {(['dim', 'hot', 'base'] as const).map((k) => (
            <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill={k === 'hot' ? 'var(--gold)' : k === 'dim' ? 'oklch(1 0 0 / 0.12)' : 'oklch(0.75 0.08 230 / 0.7)'} />
            </marker>
          ))}
          <radialGradient id="node-fill" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="oklch(0.3 0.04 255)" />
            <stop offset="100%" stopColor="oklch(0.14 0.03 258)" />
          </radialGradient>
        </defs>

        {['VICTIMS', 'MULE LAYER 1', 'LAYERING', 'AGGREGATOR', 'EXIT / CASH-OUT'].map((label, i) => (
          <g key={label}>
            <line x1={COL_X[i]} x2={COL_X[i]} y1={28} y2={H - 10} stroke="oklch(1 0 0 / 0.05)" strokeDasharray="3 5" />
            <text x={COL_X[i]} y={16} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px] tracking-widest">
              {label}
            </text>
          </g>
        ))}

        {EDGES.map((e) => {
          const a = LAYOUT.get(e.from)!
          const b = LAYOUT.get(e.to)!
          const visibleTxns = e.txns.filter((tx) => new Date(tx.timestamp).getTime() <= cutoff)
          if (!visibleTxns.length) return null
          const r = 22
          const x1 = a.x + r
          const x2 = b.x - r - 4
          const mx = (x1 + x2) / 2
          const d = `M${x1} ${a.y} C${mx} ${a.y}, ${mx} ${b.y}, ${x2} ${b.y}`
          const focus = pathEdgeKeys ?? neighbourKeys
          const hot = focus ? focus.has(e.key) : false
          const dim = focus ? !hot : false
          const width = 1.2 + (e.amount / MAX_EDGE) * 6
          const amount = visibleTxns.reduce((s, tx) => s + tx.amount, 0)
          return (
            <g key={e.key}>
              <path
                d={d}
                fill="none"
                stroke={hot ? 'var(--gold)' : dim ? 'oklch(1 0 0 / 0.08)' : 'oklch(0.75 0.08 230 / 0.45)'}
                strokeWidth={hot ? width + 1 : width}
                markerEnd={`url(#arrow-${hot ? 'hot' : dim ? 'dim' : 'base'})`}
              >
                <title>
                  {`${e.from} → ${e.to}: ₹${amount.toLocaleString('en-IN')} · ${visibleTxns.map((tx) => `${tx.id} ${formatTime(tx.timestamp)}`).join(', ')}`}
                </title>
              </path>
              {hot && (
                <circle r="4" fill="var(--gold)">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path={d} />
                </circle>
              )}
              {(hot || !focus) && (
                <text x={mx} y={(a.y + b.y) / 2 - 6} textAnchor="middle" className="pointer-events-none fill-foreground/70 font-mono text-[9px]">
                  {`₹${(amount / 1000).toFixed(0)}k · ${formatTime(visibleTxns[0].timestamp)}`}
                </text>
              )}
            </g>
          )
        })}

        {ACCOUNTS.map((acc) => {
          const p = LAYOUT.get(acc.id)!
          const analysis = ANALYSES.get(acc.id)!
          const firstSeen = TRANSACTIONS.filter((tx) => tx.from === acc.id || tx.to === acc.id).map((tx) => new Date(tx.timestamp).getTime())
          const appeared = firstSeen.length === 0 || Math.min(...firstSeen) <= cutoff
          const dim = (activeNodes && !activeNodes.has(acc.id)) || !appeared
          const selected = acc.id === selectedNode
          const ring = ROLE_RING[acc.role]
          const scoreColor = acc.role === 'victim' || acc.role === 'merchant' ? 'var(--muted-foreground)' : RISK_COLORS[analysis.level]
          return (
            <g
              key={acc.id}
              transform={`translate(${p.x} ${p.y})`}
              opacity={dim ? 0.25 : 1}
              className="cursor-pointer outline-none"
              tabIndex={0}
              role="button"
              aria-label={`${acc.label} ${acc.masked}, ${acc.district}, risk ${analysis.score}`}
              aria-pressed={selected}
              onClick={() => onSelectNode(acc.id)}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                  ev.preventDefault()
                  onSelectNode(acc.id)
                }
              }}
            >
              {analysis.level === 'critical' && acc.role !== 'victim' && (
                <circle r="22" fill="none" stroke={RISK_COLORS.critical} strokeWidth="1.5">
                  <animate attributeName="r" from="22" to="34" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.7" to="0" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle r="22" fill="url(#node-fill)" stroke={selected ? 'var(--gold)' : ring} strokeWidth={selected ? 3.5 : 2} />
              <text y="4" textAnchor="middle" className="pointer-events-none fill-foreground font-mono text-[11px] font-bold">
                {acc.id}
              </text>
              <text y="38" textAnchor="middle" className="pointer-events-none fill-foreground text-[10px] font-medium">
                {acc.label}
              </text>
              <text y="50" textAnchor="middle" className="pointer-events-none fill-muted-foreground font-mono text-[8.5px]">
                {acc.district}
              </text>
              {acc.role !== 'victim' && acc.role !== 'merchant' && (
                <g transform="translate(16 -24)">
                  <rect x="-2" y="-9" width="26" height="14" rx="3" fill={scoreColor} />
                  <text x="11" y="1.5" textAnchor="middle" className="pointer-events-none fill-black font-mono text-[9px] font-bold">
                    {analysis.score}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export const GRAPH_LEGEND: { role: AccountRole; label: string }[] = [
  { role: 'victim', label: 'Victim / complainant' },
  { role: 'mule', label: 'First-hop mule' },
  { role: 'layer', label: 'Layering account' },
  { role: 'aggregator', label: 'Aggregator' },
  { role: 'sink', label: 'Exit point' },
  { role: 'merchant', label: 'Legitimate (control)' },
]

export { ROLE_RING }
