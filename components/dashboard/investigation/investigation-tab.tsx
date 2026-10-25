'use client'

import { useState } from 'react'
import { BellRing, Check, ChevronDown, FileDown, FileJson, Printer, ShieldAlert, TriangleAlert } from 'lucide-react'
import { ACCOUNTS_BY_ID, ANALYSES, CASE_META, COMPLAINTS, MONEY_PATHS, TRANSACTIONS } from '@/lib/data/case'
import { RANKED_DISTRICTS } from '@/lib/data/districts'
import { downloadFile, formatDateTime, formatINR } from '@/lib/format'
import { buildReportHTML } from '@/lib/report'
import { cn } from '@/lib/utils'
import { useAudit } from '../audit-context'
import { EvidenceChip, GhostButton, GoldButton, Panel } from '../ui'

type AlertStatus = 'New' | 'Acknowledged' | 'Escalated' | 'Resolved'
type Alert = {
  id: string
  severity: 'CRITICAL' | 'HIGH'
  district: string
  title: string
  reason: string
  evidence: string[]
  ageHours: number
  status: AlertStatus
}

const INITIAL_ALERTS: Alert[] = [
  {
    id: 'ALR-2026-1021',
    severity: 'CRITICAL',
    district: 'Nawada',
    title: 'Aggregator A1 forwarding to offshore crypto P2P',
    reason: `A1 scored ${ANALYSES.get('A1')!.score}: received from 2 layering accounts and pushed ₹8.9L to a P2P wallet within 40 min.`,
    evidence: ['TXN-0018', 'TXN-0021', 'DEV/A1-M2'],
    ageHours: 2,
    status: 'New',
  },
  {
    id: 'ALR-2026-1019',
    severity: 'CRITICAL',
    district: 'Gaya',
    title: 'ATM cash-out burst at cluster GAY-07',
    reason: '3 ATM withdrawals totalling ₹6.19L within 150 min, all fed by flagged accounts L2 and A1.',
    evidence: ['TXN-0013', 'TXN-0019', 'TXN-0022'],
    ageHours: 3,
    status: 'New',
  },
  {
    id: 'ALR-2026-1017',
    severity: 'CRITICAL',
    district: 'Nawada',
    title: 'Shared-device mule cluster (M1, M2, A1, L1)',
    reason: 'Same login device fingerprint seen on 4 accounts linked to 3 separate complaints.',
    evidence: ['DEV/M1-M2', 'DEV/M2-A1', 'DEV/L1-A1'],
    ageHours: 4,
    status: 'Acknowledged',
  },
  ...RANKED_DISTRICTS.slice(0, 3).map<Alert>((d, i) => ({
    id: `ALR-2026-${1015 - i}`,
    severity: d.level === 'critical' ? 'CRITICAL' : 'HIGH',
    district: d.name,
    title: `Predicted high-risk withdrawal zone: ${d.name}`,
    reason: `District index ${d.score}; primary driver is ${d.factors[0].label.toLowerCase()} (+${d.factors[0].points} pts). 7-day forecast: ${d.forecast7d} complaints.`,
    evidence: d.factors[0].evidence,
    ageHours: 6 + i * 2,
    status: 'New' as AlertStatus,
  })),
]

export function InvestigationTab({ officer }: { officer: string }) {
  const { log } = useAudit()
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [filter, setFilter] = useState<'Open' | 'All'>('Open')
  const [expanded, setExpanded] = useState<string | null>(INITIAL_ALERTS[0].id)
  const [notes, setNotes] = useState(
    'Victim statements recorded. Bank nodal officers contacted for A1 and L2 freeze. Awaiting ATM CCTV from GAY-07.',
  )
  const [generatedAt, setGeneratedAt] = useState<string | null>(null)

  const setStatus = (id: string, status: AlertStatus) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
    log(`ALERT_${status.toUpperCase()}`, id)
  }

  const shown = alerts.filter((a) => filter === 'All' || a.status !== 'Resolved')
  const openCount = alerts.filter((a) => a.status !== 'Resolved').length

  const report = () => {
    const at = new Date().toISOString()
    setGeneratedAt(at)
    return buildReportHTML({ officer, notes, generatedAt: at })
  }

  const downloadHTML = () => {
    downloadFile(`${CASE_META.id}-investigation-report.html`, report(), 'text/html;charset=utf-8')
    log('DOWNLOAD_REPORT_HTML', CASE_META.id)
  }

  const printPDF = () => {
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(report())
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 300)
    log('PRINT_REPORT_PDF', CASE_META.id)
  }

  const downloadJSON = () => {
    const pack = {
      notice: 'SYNTHETIC DEMO DATA — not real bank or customer records',
      case: CASE_META,
      generatedAt: new Date().toISOString(),
      preparedBy: officer,
      accounts: Array.from(ANALYSES.values()).map((a) => ({ ...a.account, score: a.score, level: a.level, factors: a.factors })),
      transactions: TRANSACTIONS,
      paths: MONEY_PATHS,
      complaints: COMPLAINTS,
      alerts,
      notes,
    }
    downloadFile(`${CASE_META.id}-evidence-pack.json`, JSON.stringify(pack, null, 2), 'application/json')
    log('DOWNLOAD_EVIDENCE_JSON', CASE_META.id)
  }

  return (
    <div className="grid gap-4 md:gap-5 xl:grid-cols-[1fr_1.1fr]">
      <Panel
        title="LEA Alert Console"
        description={`${openCount} open alerts · each with reason and evidence`}
        actions={
          <div className="flex rounded-md border border-border p-0.5" role="group" aria-label="Alert filter">
            {(['Open', 'All'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={cn('rounded px-2.5 py-1 text-xs', filter === f ? 'bg-gold text-gold-foreground' : 'text-muted-foreground')}
              >
                {f}
              </button>
            ))}
          </div>
        }
        bodyClassName="p-0"
      >
        <ul className="max-h-[760px] divide-y divide-border overflow-y-auto">
          {shown.map((a) => {
            const open = expanded === a.id
            return (
              <li key={a.id} className={cn('px-4 py-3.5', a.status === 'Resolved' && 'opacity-60')}>
                <div className="flex items-start gap-3">
                  {a.severity === 'CRITICAL' ? (
                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-risk-critical" aria-hidden="true" />
                  ) : (
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-risk-high" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className={cn('rounded px-1.5 py-0.5 font-mono font-bold', a.severity === 'CRITICAL' ? 'bg-risk-critical/20 text-risk-critical' : 'bg-risk-high/20 text-risk-high')}>
                        {a.severity}
                      </span>
                      <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">{a.district}</span>
                      <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">{a.status}</span>
                      <span className="ml-auto text-muted-foreground">{a.ageHours}h ago</span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-foreground">{a.title}</p>
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : a.id)}
                      aria-expanded={open}
                      className="mt-1 inline-flex items-center gap-1 text-xs text-cyan hover:underline"
                    >
                      <ChevronDown className={cn('size-3 transition', open && 'rotate-180')} aria-hidden="true" /> Reason & evidence
                    </button>
                    {open && (
                      <div className="mt-2 rounded-md border border-border bg-muted/30 p-2.5 text-xs text-muted-foreground">
                        <p>{a.reason}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {a.evidence.map((e) => (
                            <EvidenceChip key={e} id={e} />
                          ))}
                        </div>
                      </div>
                    )}
                    {a.status !== 'Resolved' && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {a.status === 'New' && (
                          <GhostButton onClick={() => setStatus(a.id, 'Acknowledged')}>
                            <Check className="size-3.5" aria-hidden="true" /> Acknowledge
                          </GhostButton>
                        )}
                        {a.status !== 'Escalated' && (
                          <GhostButton onClick={() => setStatus(a.id, 'Escalated')}>
                            <BellRing className="size-3.5" aria-hidden="true" /> Escalate to SP
                          </GhostButton>
                        )}
                        <GhostButton onClick={() => setStatus(a.id, 'Resolved')}>Resolve</GhostButton>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>

      <div className="grid content-start gap-4 md:gap-5">
        <Panel title="Linked complaints" description={`${COMPLAINTS.length} complaints connected to ${CASE_META.id}`} bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {COMPLAINTS.map((c) => {
              const acc = ACCOUNTS_BY_ID.get(c.accountId)
              return (
                <li key={c.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <EvidenceChip id={c.id} />
                    <span className="text-xs text-muted-foreground">{c.category}</span>
                    <span className="ml-auto font-mono text-sm font-semibold text-foreground">{formatINR(c.amount)}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{c.summary}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 text-[11px] text-muted-foreground">
                    <span>{c.district}</span>
                    <span>{formatDateTime(c.reportedAt)}</span>
                    <span>
                      Account: {acc?.label} {acc?.masked}
                    </span>
                    <span className={c.status === 'FIR registered' ? 'text-risk-low' : 'text-risk-high'}>{c.status}</span>
                  </p>
                </li>
              )
            })}
          </ul>
        </Panel>

        <Panel title="Investigation report" description="Generates a full case report with scores, paths, ledger and your notes">
          <label htmlFor="notes" className="text-xs font-medium text-foreground">
            Officer notes (included in report)
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            maxLength={2000}
            className="mt-1.5 w-full rounded-lg border border-input bg-black/30 p-3 text-sm text-foreground focus:border-gold/60 focus:ring-2 focus:ring-gold/30 focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <GoldButton onClick={downloadHTML}>
              <FileDown className="size-3.5" aria-hidden="true" /> Download report
            </GoldButton>
            <GhostButton onClick={printPDF}>
              <Printer className="size-3.5" aria-hidden="true" /> Print / Save as PDF
            </GhostButton>
            <GhostButton onClick={downloadJSON}>
              <FileJson className="size-3.5" aria-hidden="true" /> Evidence pack (JSON)
            </GhostButton>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {generatedAt ? `Last generated ${formatDateTime(generatedAt)} by ${officer}. Logged in audit trail.` : 'Every export is recorded in the audit trail.'}
          </p>
        </Panel>
      </div>
    </div>
  )
}
