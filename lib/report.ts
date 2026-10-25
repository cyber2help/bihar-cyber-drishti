import { ACCOUNTS, ANALYSES, CASE_META, CASE_TOTALS, COMPLAINTS, MONEY_PATHS, TRANSACTIONS, ACCOUNTS_BY_ID } from './data/case'
import { DISTRICTS_BY_NAME } from './data/districts'
import { formatDateTime, formatINR, formatTime } from './format'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export function buildReportHTML({ officer, notes, generatedAt }: { officer: string; notes: string; generatedAt: string }) {
  const flagged = Array.from(ANALYSES.values())
    .filter((a) => a.score >= 55)
    .sort((a, b) => b.score - a.score)
  const lead = DISTRICTS_BY_NAME.get(CASE_META.leadDistrict)

  const flaggedRows = flagged
    .map(
      (a) => `<tr><td>${a.account.id}</td><td>${esc(a.account.label)}</td><td>${a.account.masked}</td><td>${esc(a.account.district)}</td><td class="num">${a.score}</td><td>${a.factors
        .filter((f) => f.points > 0)
        .slice(0, 3)
        .map((f) => `${esc(f.label)} (+${f.points})`)
        .join('; ')}</td></tr>`,
    )
    .join('')

  const pathRows = MONEY_PATHS.slice(0, 8)
    .map((p) => `<tr><td>${p.nodes.join(' → ')}</td><td class="num">${formatINR(p.amount)}</td><td>${formatTime(p.start)}–${formatTime(p.end)}</td><td class="num">${p.minutes} min</td><td>${p.txns.join(', ')}</td></tr>`)
    .join('')

  const txRows = TRANSACTIONS.map((tx) => {
    const f = ACCOUNTS_BY_ID.get(tx.from)!
    const t = ACCOUNTS_BY_ID.get(tx.to)!
    return `<tr><td>${tx.id}</td><td>${formatTime(tx.timestamp)}</td><td>${esc(f.label)} (${f.masked})</td><td>${esc(t.label)} (${t.masked})</td><td>${tx.channel}</td><td class="num">${formatINR(tx.amount)}</td></tr>`
  }).join('')

  const complaintRows = COMPLAINTS.map(
    (c) => `<tr><td>${c.id}</td><td>${esc(c.district)}</td><td>${esc(c.category)}</td><td class="num">${formatINR(c.amount)}</td><td>${c.status}</td><td>${esc(c.summary)}</td></tr>`,
  ).join('')

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${CASE_META.id} Investigation Report</title>
<style>
body{font-family:system-ui,Segoe UI,Arial,sans-serif;color:#111;margin:32px;line-height:1.45;font-size:13px}
h1{font-size:20px;margin:0}h2{font-size:15px;margin:24px 0 8px;border-bottom:2px solid #b8932c;padding-bottom:4px}
table{width:100%;border-collapse:collapse;margin-top:6px}th,td{border:1px solid #ccc;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f3efe2}
.num{text-align:right;font-variant-numeric:tabular-nums}.banner{background:#7a1010;color:#fff;padding:8px 12px;font-weight:600;letter-spacing:.04em}
.meta{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 24px;margin-top:12px}.muted{color:#555}.box{border:1px solid #ccc;padding:10px;background:#fafafa;white-space:pre-wrap}
@media print{body{margin:12mm}.banner{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="banner">SYNTHETIC DEMO DATA — HACKATHON PROTOTYPE — NOT AN OFFICIAL GOVERNMENT DOCUMENT</div>
<p class="muted" style="margin-top:12px">Bihar Cyber Drishti · Bihar Cyber Security Command Center (prototype)</p>
<h1>Investigation Report: ${esc(CASE_META.title)}</h1>
<div class="meta">
<div><b>Case ID:</b> ${CASE_META.id}</div><div><b>Category:</b> ${esc(CASE_META.category)}</div>
<div><b>Opened:</b> ${formatDateTime(CASE_META.opened)}</div><div><b>Unit:</b> ${esc(CASE_META.investigatingUnit)}</div>
<div><b>Prepared by:</b> ${esc(officer)}</div><div><b>Generated:</b> ${formatDateTime(generatedAt)} IST</div>
</div>

<h2>1. Executive summary</h2>
<p>Three complainants in Patna, Muzaffarpur and Bhagalpur lost a combined <b>${formatINR(CASE_TOTALS.victimLoss)}</b> on 18 Oct 2026. Graph analysis links their transfers to a common network of
${CASE_TOTALS.flaggedAccounts} high-risk accounts across ${CASE_TOTALS.districts} districts, converging on aggregator account A1 (${CASE_META.leadDistrict}). <b>${formatINR(CASE_TOTALS.exited)}</b> reached exit points
(ATM cash-out, offshore crypto P2P, shell merchant), with the fastest path exiting in ${Math.min(...MONEY_PATHS.map((p) => p.minutes))} minutes.
${lead ? `Lead district ${lead.name} currently carries a district risk index of ${lead.score} (${lead.level}).` : ''}</p>

<h2>2. Flagged accounts and explainable risk scores</h2>
<table><thead><tr><th>ID</th><th>Role</th><th>Account</th><th>District</th><th>Score</th><th>Top contributing factors</th></tr></thead><tbody>${flaggedRows}</tbody></table>

<h2>3. Money-trail paths (victim → exit)</h2>
<table><thead><tr><th>Path</th><th>Traced amount</th><th>Window</th><th>Time to exit</th><th>Evidence (txn IDs)</th></tr></thead><tbody>${pathRows}</tbody></table>

<h2>4. Linked complaints</h2>
<table><thead><tr><th>Complaint</th><th>District</th><th>Category</th><th>Amount</th><th>Status</th><th>Summary</th></tr></thead><tbody>${complaintRows}</tbody></table>

<h2>5. Transaction ledger</h2>
<table><thead><tr><th>Txn</th><th>Time</th><th>From</th><th>To</th><th>Channel</th><th>Amount</th></tr></thead><tbody>${txRows}</tbody></table>

<h2>6. Recommended actions</h2>
<ol>
<li>Request debit freeze on A1, L1, L2, M1, M2, M3 and shell merchant D3 via the bank nodal officers.</li>
<li>Request CCTV and card details for ATM cluster GAY-07 for 12:30–15:10 IST.</li>
<li>Seek KYC and device logs for shared-device cluster M1 / M2 / A1 / L1.</li>
<li>Coordinate with Nalanda and Nawada units on prior FIRs that name L1 and A1.</li>
</ol>

<h2>7. Officer notes</h2>
<div class="box">${esc(notes || 'No notes added.')}</div>

<h2>8. Method and limitations</h2>
<p class="muted">Scores come from a transparent, rule-weighted heuristic (pass-through ratio, holding time, victim fan-in, account age, linked complaints, shared devices, KYC mismatch, exit type). This is not a trained or validated machine-learning model. All accounts, people, amounts and complaints are fictional, and no real bank or customer data was used. Findings are decision support only and must be verified by an authorized officer before any action.</p>
<p class="muted">Accounts in network: ${ACCOUNTS.length} · Transactions analysed: ${TRANSACTIONS.length} · Paths enumerated: ${MONEY_PATHS.length}</p>
</body></html>`
}
