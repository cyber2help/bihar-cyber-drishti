'use client'

import { CheckCircle2, Database, Download, EyeOff, KeyRound, ScrollText, XCircle } from 'lucide-react'
import { downloadFile, formatDateTime, toCSV } from '@/lib/format'
import { useAudit } from './audit-context'
import { GhostButton, Panel } from './ui'

const SAFEGUARDS = [
  {
    icon: Database,
    title: 'Synthetic data only',
    body: 'All 38 district scores, complaints, accounts and transactions are generated for this demo. No real bank, telecom or citizen data is loaded.',
  },
  {
    icon: KeyRound,
    title: 'Access control',
    body: 'Sign-in is verified on the server. Sessions are HMAC-signed, HttpOnly cookies with an 8-hour expiry; the dashboard route rejects unsigned or expired sessions.',
  },
  {
    icon: ScrollText,
    title: 'Audit logging',
    body: 'Every district view, account inspection, path trace, alert action and export is recorded with officer, action, target and timestamp.',
  },
  {
    icon: EyeOff,
    title: 'Privacy by design',
    body: 'Account numbers are masked to the last 4 digits, holder names are pseudonymous, and reports carry a synthetic-data banner. Scores are decision support, not automated action.',
  },
]

const STATUS = [
  { done: true, label: 'District risk map for all 38 Bihar districts (synthetic scores)' },
  { done: true, label: 'Explainable, rule-weighted risk scores with evidence references' },
  { done: true, label: 'Money-trail graph with time-respecting path search' },
  { done: true, label: 'Alert workflow, linked complaints and report export' },
  { done: true, label: 'Server-validated demo login and session audit log' },
  { done: false, label: 'Trained / validated ML model (current scores are heuristic)' },
  { done: false, label: 'Real bank, I4C/NCRP or telecom data feeds' },
  { done: false, label: 'Production backend, database and persistent audit store' },
  { done: false, label: 'Role-based access with SSO, MFA and authorized official emblems' },
]

export function GovernanceTab() {
  const { entries, log } = useAudit()

  const exportAudit = () => {
    downloadFile(`audit-log-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(entries), 'text/csv;charset=utf-8')
    log('EXPORT_AUDIT_LOG', `${entries.length} entries`)
  }

  return (
    <div className="space-y-4 md:space-y-5">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SAFEGUARDS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="rounded-xl border border-border bg-card/80 p-4">
            <Icon className="size-5 text-gold" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-foreground">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 md:gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Session audit trail"
          description="Live record of this session (held in memory for the demo, so it is not persisted)"
          actions={
            <GhostButton onClick={exportAudit}>
              <Download className="size-3.5" aria-hidden="true" /> Export CSV
            </GhostButton>
          }
          bodyClassName="p-0"
        >
          <div className="max-h-[440px] overflow-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-card text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="px-4 py-2.5 font-medium">#</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Time (IST)</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Officer</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Action</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{e.id}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{formatDateTime(e.at)}</td>
                    <td className="px-3 py-2 text-xs">{e.actor}</td>
                    <td className="px-3 py-2 font-mono text-xs text-gold">{e.action}</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">{e.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="What is real vs. prototype" description="Honest implementation status for judges">
          <ul className="space-y-2.5">
            {STATUS.map((s) => (
              <li key={s.label} className="flex gap-2.5 text-sm">
                {s.done ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-risk-low" aria-label="Implemented" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Not implemented" />
                )}
                <span className={s.done ? 'text-foreground' : 'text-muted-foreground'}>{s.label}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
