'use client'

import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw, Route } from 'lucide-react'
import { ACCOUNTS_BY_ID, ANALYSES, CASE_META, CASE_TOTALS, MONEY_PATHS, TRANSACTIONS, type MoneyPath } from '@/lib/data/case'
import { formatINR, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useAudit } from '../audit-context'
import { GhostButton, Panel, ScoreBadge } from '../ui'
import { AccountExplain } from './account-explain'
import { GRAPH_LEGEND, MoneyTrailGraph, ROLE_RING } from './money-trail-graph'

const TIMES = TRANSACTIONS.map((tx) => new Date(tx.timestamp).getTime())
const T_MIN = Math.min(...TIMES)
const T_MAX = Math.max(...TIMES)

export function NetworkTab() {
  const { log } = useAudit()
  const [selectedNode, setSelectedNode] = useState<string | null>('A1')
  const [pathIndex, setPathIndex] = useState<number | null>(null)
  const [cutoff, setCutoff] = useState(T_MAX)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setCutoff((c) => {
        const next = c + 6 * 60000
        if (next >= T_MAX) {
          setPlaying(false)
          return T_MAX
        }
        return next
      })
    }, 120)
    return () => clearInterval(id)
  }, [playing])

  const path: MoneyPath | null = pathIndex === null ? null : MONEY_PATHS[pathIndex]
  const visibleTxns = TRANSACTIONS.filter((tx) => new Date(tx.timestamp).getTime() <= cutoff)

  const selectNode = (id: string) => {
    setSelectedNode(id)
    setPathIndex(null)
    log('INSPECT_ACCOUNT', `${id} (${ACCOUNTS_BY_ID.get(id)?.masked})`)
  }

  const selectPath = (i: number) => {
    const next = pathIndex === i ? null : i
    setPathIndex(next)
    if (next !== null) log('TRACE_PATH', MONEY_PATHS[next].nodes.join(' → '))
  }

  const replay = () => {
    setCutoff(T_MIN)
    setPlaying(true)
    log('REPLAY_TIMELINE', CASE_META.id)
  }

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Mini label="Victim loss" value={formatINR(CASE_TOTALS.victimLoss)} />
        <Mini label="Exited trail" value={formatINR(CASE_TOTALS.exited)} tone="critical" />
        <Mini label="Flagged accounts" value={String(CASE_TOTALS.flaggedAccounts)} tone="high" />
        <Mini label="Districts touched" value={String(CASE_TOTALS.districts)} />
      </div>

      <Panel
        title="Fraud Network Explorer — Money Trail"
        description={`${CASE_META.id} · directed graph: edge width ∝ amount, labels show amount and first timestamp · click a node or a path`}
        actions={
          <>
            <GhostButton onClick={playing ? () => setPlaying(false) : replay}>
              {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
              {playing ? 'Pause' : 'Replay timeline'}
            </GhostButton>
            <GhostButton
              onClick={() => {
                setPathIndex(null)
                setSelectedNode(null)
                setCutoff(T_MAX)
                setPlaying(false)
              }}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
            </GhostButton>
          </>
        }
      >
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <label htmlFor="cutoff" className="font-mono text-xs text-muted-foreground">
            Time window ≤ <span className="text-gold">{formatTime(new Date(cutoff).toISOString())}</span>
          </label>
          <input
            id="cutoff"
            type="range"
            min={T_MIN}
            max={T_MAX}
            step={60000}
            value={cutoff}
            onChange={(e) => {
              setPlaying(false)
              setCutoff(Number(e.target.value))
            }}
            className="h-1.5 min-w-40 flex-1 cursor-pointer accent-[var(--gold)]"
          />
          <span className="font-mono text-xs text-muted-foreground">
            {visibleTxns.length}/{TRANSACTIONS.length} txns
          </span>
        </div>
        <MoneyTrailGraph selectedNode={selectedNode} onSelectNode={selectNode} highlightPath={path} cutoff={cutoff} />
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-label="Graph legend">
          {GRAPH_LEGEND.map((l) => (
            <li key={l.role} className="flex items-center gap-1.5">
              <span className="size-3 rounded-full border-2" style={{ borderColor: ROLE_RING[l.role] }} aria-hidden="true" />
              {l.label}
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid gap-4 md:gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel title="Suspicious paths (victim → exit)" description="Time-respecting paths found by graph traversal · amount = bottleneck transfer" bodyClassName="p-0">
          <ol className="max-h-[520px] divide-y divide-border overflow-y-auto">
            {MONEY_PATHS.map((p, i) => (
              <li key={p.txns.join('-')}>
                <button
                  type="button"
                  onClick={() => selectPath(i)}
                  aria-pressed={pathIndex === i}
                  className={cn('w-full px-4 py-3 text-left transition hover:bg-accent/50', pathIndex === i && 'bg-gold/10 shadow-[inset_3px_0_0_var(--gold)]')}
                >
                  <div className="flex items-center gap-2">
                    <Route className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold text-foreground">{p.nodes.join(' → ')}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 pl-5 font-mono text-[11px] text-muted-foreground">
                    <span>{formatINR(p.amount)} traced</span>
                    <span>
                      {formatTime(p.start)} → {formatTime(p.end)}
                    </span>
                    <span className={p.minutes <= 90 ? 'text-risk-critical' : ''}>{p.minutes} min to exit</span>
                    <span>{p.txns.length} hops</span>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        </Panel>
        {selectedNode ? (
          <AccountExplain accountId={selectedNode} />
        ) : (
          <Panel title="Account risk explanation" description="Select a node in the graph">
            <p className="text-sm text-muted-foreground">Click any account to see its explainable risk score, factor breakdown and evidence references.</p>
          </Panel>
        )}
      </div>

      <TransactionsTable txns={visibleTxns} highlight={path ? new Set(path.txns) : null} onSelectNode={selectNode} />
    </div>
  )
}

function TransactionsTable({
  txns,
  highlight,
  onSelectNode,
}: {
  txns: typeof TRANSACTIONS
  highlight: Set<string> | null
  onSelectNode: (id: string) => void
}) {
  return (
    <Panel title="Transaction history" description="All synthetic transactions in the case window · risk = destination account score" bodyClassName="p-0">
      <div className="max-h-[440px] overflow-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="sticky top-0 bg-card text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr className="border-b border-border">
              <th scope="col" className="px-4 py-2.5 font-medium">Txn ID</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Time</th>
              <th scope="col" className="px-3 py-2.5 font-medium">From</th>
              <th scope="col" className="px-3 py-2.5 font-medium">To</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Channel</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Amount</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Dest. risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {txns.map((tx) => {
              const to = ANALYSES.get(tx.to)!
              const from = ACCOUNTS_BY_ID.get(tx.from)!
              return (
                <tr key={tx.id} className={cn('transition', highlight?.has(tx.id) ? 'bg-gold/10' : 'hover:bg-accent/40')}>
                  <td className="px-4 py-2 font-mono text-xs text-cyan">{tx.id}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{formatTime(tx.timestamp)}</td>
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => onSelectNode(from.id)} className="text-left hover:text-gold">
                      {from.label} <span className="font-mono text-[10px] text-muted-foreground">{from.masked.slice(-4)}</span>
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => onSelectNode(to.account.id)} className="text-left hover:text-gold">
                      {to.account.label} <span className="font-mono text-[10px] text-muted-foreground">{to.account.masked.slice(-4)}</span>
                    </button>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{tx.channel}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{formatINR(tx.amount)}</td>
                  <td className="px-4 py-2">
                    {to.account.role === 'victim' ? <span className="text-xs text-muted-foreground">—</span> : <ScoreBadge score={to.score} level={to.level} />}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

function Mini({ label, value, tone }: { label: string; value: string; tone?: 'critical' | 'high' }) {
  return (
    <div className="rounded-xl border border-border bg-card/80 p-3.5">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn('mt-1 font-mono text-xl font-semibold tabular-nums', tone === 'critical' ? 'text-risk-critical' : tone === 'high' ? 'text-risk-high' : 'text-foreground')}>
        {value}
      </p>
    </div>
  )
}
