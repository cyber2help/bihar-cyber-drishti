/**
 * FICTIONAL end-to-end demo case. Every account, person, amount and timestamp is synthetic.
 * Account numbers are fabricated and masked; bank names are generic placeholders.
 */

export type AccountRole = 'victim' | 'mule' | 'layer' | 'aggregator' | 'sink' | 'merchant'

export type Account = {
  id: string
  label: string
  holder: string
  masked: string
  bank: string
  district: string
  role: AccountRole
  layer: number
  accountAgeDays: number
  kycMismatch: boolean
  sharedDeviceWith: string[]
  linkedComplaints: string[]
}

export type Transaction = {
  id: string
  from: string
  to: string
  amount: number
  timestamp: string
  channel: 'IMPS' | 'UPI' | 'NEFT' | 'ATM' | 'P2P-Crypto' | 'POS'
}

export type Complaint = {
  id: string
  victim: string
  accountId: string
  district: string
  category: string
  reportedAt: string
  amount: number
  status: 'Under investigation' | 'Freeze requested' | 'FIR registered'
  summary: string
}

export const CASE_META = {
  id: 'CASE-BCD-2026-0147',
  title: 'Operation Neel Jaal — Multi-district mule network',
  opened: '2026-10-18T17:30:00+05:30',
  leadDistrict: 'Nawada',
  category: 'Digital Arrest + Investment Scam',
  investigatingUnit: 'Cyber Cell (Demo Unit), Magadh Range',
}

export const ACCOUNTS: Account[] = [
  { id: 'V1', label: 'Victim A', holder: 'R. K. Sinha (fictional)', masked: 'XXXX-XXXX-4471', bank: 'Bank-A', district: 'Patna', role: 'victim', layer: 0, accountAgeDays: 4120, kycMismatch: false, sharedDeviceWith: [], linkedComplaints: ['CMP/PAT/2026/7711'] },
  { id: 'V2', label: 'Victim B', holder: 'S. Devi (fictional)', masked: 'XXXX-XXXX-0928', bank: 'Bank-B', district: 'Muzaffarpur', role: 'victim', layer: 0, accountAgeDays: 2890, kycMismatch: false, sharedDeviceWith: [], linkedComplaints: ['CMP/MUZ/2026/3304'] },
  { id: 'V3', label: 'Victim C', holder: 'A. Kumar (fictional)', masked: 'XXXX-XXXX-6612', bank: 'Coop Bank-C', district: 'Bhagalpur', role: 'victim', layer: 0, accountAgeDays: 1960, kycMismatch: false, sharedDeviceWith: [], linkedComplaints: ['CMP/BHA/2026/5120'] },
  { id: 'M1', label: 'Mule 1', holder: 'Account holder M1', masked: 'XXXX-XXXX-3390', bank: 'Payments Bank-D', district: 'Nawada', role: 'mule', layer: 1, accountAgeDays: 21, kycMismatch: true, sharedDeviceWith: ['M2'], linkedComplaints: ['CMP/PAT/2026/7711', 'CMP/BHA/2026/5120'] },
  { id: 'M2', label: 'Mule 2', holder: 'Account holder M2', masked: 'XXXX-XXXX-8125', bank: 'Bank-B', district: 'Nawada', role: 'mule', layer: 1, accountAgeDays: 34, kycMismatch: false, sharedDeviceWith: ['M1', 'A1'], linkedComplaints: ['CMP/PAT/2026/7711', 'CMP/MUZ/2026/3304'] },
  { id: 'M3', label: 'Mule 3', holder: 'Account holder M3', masked: 'XXXX-XXXX-5047', bank: 'Bank-A', district: 'Sheikhpura', role: 'mule', layer: 1, accountAgeDays: 47, kycMismatch: true, sharedDeviceWith: [], linkedComplaints: ['CMP/MUZ/2026/3304', 'CMP/BHA/2026/5120'] },
  { id: 'L1', label: 'Layer 1', holder: 'Account holder L1', masked: 'XXXX-XXXX-2268', bank: 'Coop Bank-C', district: 'Nalanda', role: 'layer', layer: 2, accountAgeDays: 88, kycMismatch: false, sharedDeviceWith: ['A1'], linkedComplaints: ['CMP/NAL/2026/1452'] },
  { id: 'L2', label: 'Layer 2', holder: 'Account holder L2', masked: 'XXXX-XXXX-7731', bank: 'Payments Bank-D', district: 'Gaya', role: 'layer', layer: 2, accountAgeDays: 63, kycMismatch: true, sharedDeviceWith: [], linkedComplaints: [] },
  { id: 'A1', label: 'Aggregator', holder: 'Account holder A1', masked: 'XXXX-XXXX-0419', bank: 'Bank-A', district: 'Nawada', role: 'aggregator', layer: 3, accountAgeDays: 112, kycMismatch: false, sharedDeviceWith: ['M2', 'L1'], linkedComplaints: ['CMP/NAW/2026/9087'] },
  { id: 'D1', label: 'ATM cash-out', holder: 'Cash withdrawals (3 ATMs)', masked: 'ATM cluster GAY-07', bank: 'Multiple', district: 'Gaya', role: 'sink', layer: 4, accountAgeDays: 0, kycMismatch: false, sharedDeviceWith: [], linkedComplaints: [] },
  { id: 'D2', label: 'Crypto P2P wallet', holder: 'Offshore P2P counterparty', masked: 'WALLET-…9f2c', bank: 'P2P exchange', district: 'Outside India', role: 'sink', layer: 4, accountAgeDays: 0, kycMismatch: false, sharedDeviceWith: [], linkedComplaints: [] },
  { id: 'D3', label: 'Shell merchant', holder: 'Trading merchant (shell)', masked: 'XXXX-XXXX-9904', bank: 'Bank-B', district: 'Patna', role: 'sink', layer: 4, accountAgeDays: 140, kycMismatch: true, sharedDeviceWith: [], linkedComplaints: [] },
  { id: 'X1', label: 'Grocery merchant', holder: 'Local kirana store', masked: 'XXXX-XXXX-1180', bank: 'Bank-A', district: 'Patna', role: 'merchant', layer: 1, accountAgeDays: 3200, kycMismatch: false, sharedDeviceWith: [], linkedComplaints: [] },
]

const t = (hhmm: string) => `2026-10-18T${hhmm}:00+05:30`

export const TRANSACTIONS: Transaction[] = [
  { id: 'TXN-0001', from: 'V1', to: 'X1', amount: 1240, timestamp: t('09:15'), channel: 'UPI' },
  { id: 'TXN-0002', from: 'V1', to: 'M1', amount: 450000, timestamp: t('10:02'), channel: 'IMPS' },
  { id: 'TXN-0003', from: 'V1', to: 'M2', amount: 280000, timestamp: t('10:09'), channel: 'IMPS' },
  { id: 'TXN-0004', from: 'M1', to: 'L1', amount: 300000, timestamp: t('10:14'), channel: 'IMPS' },
  { id: 'TXN-0005', from: 'M2', to: 'L1', amount: 270000, timestamp: t('10:18'), channel: 'IMPS' },
  { id: 'TXN-0006', from: 'M1', to: 'L2', amount: 145000, timestamp: t('10:21'), channel: 'UPI' },
  { id: 'TXN-0007', from: 'L1', to: 'A1', amount: 540000, timestamp: t('10:46'), channel: 'NEFT' },
  { id: 'TXN-0008', from: 'V2', to: 'M2', amount: 195000, timestamp: t('11:40'), channel: 'IMPS' },
  { id: 'TXN-0009', from: 'M2', to: 'L2', amount: 190000, timestamp: t('11:47'), channel: 'IMPS' },
  { id: 'TXN-0010', from: 'V2', to: 'M3', amount: 310000, timestamp: t('11:52'), channel: 'IMPS' },
  { id: 'TXN-0011', from: 'M3', to: 'L2', amount: 305000, timestamp: t('11:58'), channel: 'IMPS' },
  { id: 'TXN-0012', from: 'L2', to: 'A1', amount: 460000, timestamp: t('12:10'), channel: 'IMPS' },
  { id: 'TXN-0013', from: 'L2', to: 'D1', amount: 230000, timestamp: t('12:34'), channel: 'ATM' },
  { id: 'TXN-0014', from: 'V3', to: 'M3', amount: 225000, timestamp: t('13:05'), channel: 'UPI' },
  { id: 'TXN-0015', from: 'M3', to: 'L1', amount: 220000, timestamp: t('13:12'), channel: 'IMPS' },
  { id: 'TXN-0016', from: 'V3', to: 'M1', amount: 160000, timestamp: t('13:20'), channel: 'IMPS' },
  { id: 'TXN-0017', from: 'M1', to: 'L2', amount: 158000, timestamp: t('13:31'), channel: 'IMPS' },
  { id: 'TXN-0018', from: 'L1', to: 'A1', amount: 215000, timestamp: t('13:40'), channel: 'IMPS' },
  { id: 'TXN-0019', from: 'L2', to: 'D1', amount: 149000, timestamp: t('13:50'), channel: 'ATM' },
  { id: 'TXN-0020', from: 'L1', to: 'D3', amount: 120000, timestamp: t('14:05'), channel: 'NEFT' },
  { id: 'TXN-0021', from: 'A1', to: 'D2', amount: 890000, timestamp: t('14:20'), channel: 'P2P-Crypto' },
  { id: 'TXN-0022', from: 'A1', to: 'D1', amount: 240000, timestamp: t('15:02'), channel: 'ATM' },
]

export const COMPLAINTS: Complaint[] = [
  { id: 'CMP/PAT/2026/7711', victim: 'R. K. Sinha (fictional)', accountId: 'V1', district: 'Patna', category: 'Digital Arrest', reportedAt: '2026-10-18T16:05:00+05:30', amount: 730000, status: 'Freeze requested', summary: 'Caller impersonating a central agency demanded "verification deposit" over video call; victim transferred funds in two IMPS transactions.' },
  { id: 'CMP/MUZ/2026/3304', victim: 'S. Devi (fictional)', accountId: 'V2', district: 'Muzaffarpur', category: 'Investment Scam', reportedAt: '2026-10-18T15:20:00+05:30', amount: 505000, status: 'Under investigation', summary: 'Messaging-app "stock tips" group promised 3x returns; victim deposited to two accounts shown on a fake trading app.' },
  { id: 'CMP/BHA/2026/5120', victim: 'A. Kumar (fictional)', accountId: 'V3', district: 'Bhagalpur', category: 'Job Fraud', reportedAt: '2026-10-18T17:10:00+05:30', amount: 385000, status: 'Under investigation', summary: 'Part-time "task" job required escalating security deposits; victim paid via UPI and IMPS.' },
  { id: 'CMP/NAL/2026/1452', victim: 'Earlier victim (fictional)', accountId: 'L1', district: 'Nalanda', category: 'Investment Scam', reportedAt: '2026-10-09T11:00:00+05:30', amount: 98000, status: 'FIR registered', summary: 'Prior complaint naming the same beneficiary account now seen as Layer 1 in this network.' },
  { id: 'CMP/NAW/2026/9087', victim: 'Earlier victim (fictional)', accountId: 'A1', district: 'Nawada', category: 'Fake Customer Care', reportedAt: '2026-10-02T14:30:00+05:30', amount: 64000, status: 'FIR registered', summary: 'Prior refund-fraud complaint where funds were routed to the account now acting as aggregator.' },
]

export const ACCOUNTS_BY_ID = new Map(ACCOUNTS.map((a) => [a.id, a]))

export type ScoreFactor = { label: string; points: number; max: number; detail: string; evidence: string[] }

export type AccountAnalysis = {
  account: Account
  inflow: number
  outflow: number
  passThrough: number
  medianHoldMinutes: number | null
  fanIn: number
  fanOut: number
  score: number
  level: 'critical' | 'high' | 'medium' | 'low'
  factors: ScoreFactor[]
}

const minutesBetween = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / 60000

/**
 * Transparent, rule-weighted scoring. Each factor contributes bounded points so every
 * score can be fully decomposed for an investigator. This is a heuristic demo model,
 * not a trained or validated ML classifier.
 */
export function analyseAccount(account: Account): AccountAnalysis {
  const incoming = TRANSACTIONS.filter((tx) => tx.to === account.id)
  const outgoing = TRANSACTIONS.filter((tx) => tx.from === account.id)
  const inflow = incoming.reduce((s, tx) => s + tx.amount, 0)
  const outflow = outgoing.reduce((s, tx) => s + tx.amount, 0)
  const passThrough = inflow > 0 ? Math.min(outflow / inflow, 1.5) : 0
  const fanIn = new Set(incoming.map((tx) => tx.from)).size
  const fanOut = new Set(outgoing.map((tx) => tx.to)).size
  const victimSources = new Set(
    incoming.filter((tx) => ACCOUNTS_BY_ID.get(tx.from)?.role === 'victim').map((tx) => tx.from),
  )

  const holds = incoming
    .map((inTx) => {
      const next = outgoing.find((o) => new Date(o.timestamp) >= new Date(inTx.timestamp))
      return next ? minutesBetween(inTx.timestamp, next.timestamp) : null
    })
    .filter((m): m is number => m !== null)
    .sort((a, b) => a - b)
  const medianHoldMinutes = holds.length ? holds[Math.floor(holds.length / 2)] : null

  const factors: ScoreFactor[] = []
  const evidenceIn = incoming.map((tx) => tx.id)
  const evidenceOut = outgoing.map((tx) => tx.id)

  if (account.role !== 'victim' && account.role !== 'sink') {
    const ptPoints = passThrough >= 0.9 ? 22 : passThrough >= 0.6 ? 12 : 0
    factors.push({
      label: 'Rapid pass-through of funds',
      points: ptPoints,
      max: 22,
      detail: `${Math.round(passThrough * 100)}% of ₹${inflow.toLocaleString('en-IN')} received was forwarded onward`,
      evidence: [...evidenceIn, ...evidenceOut].slice(0, 4),
    })

    const holdPoints = medianHoldMinutes === null ? 0 : medianHoldMinutes <= 15 ? 20 : medianHoldMinutes <= 45 ? 12 : 4
    factors.push({
      label: 'Short holding time',
      points: holdPoints,
      max: 20,
      detail:
        medianHoldMinutes === null
          ? 'No onward transfer observed'
          : `Median ${Math.round(medianHoldMinutes)} min between credit and next debit`,
      evidence: evidenceOut.slice(0, 3),
    })

    const fanPoints = Math.min(victimSources.size * 6, 15)
    factors.push({
      label: 'Fan-in from multiple victims',
      points: fanPoints,
      max: 15,
      detail: `Received funds from ${victimSources.size} complainant account(s); ${fanIn} distinct senders total`,
      evidence: evidenceIn.slice(0, 3),
    })
  }

  if (account.role !== 'victim' && account.role !== 'sink') {
    const agePoints = account.accountAgeDays < 60 ? 12 : account.accountAgeDays < 180 ? 6 : 0
    factors.push({
      label: 'Newly opened account',
      points: agePoints,
      max: 12,
      detail: `Account age ${account.accountAgeDays} days`,
      evidence: [`KYC/${account.id}/OPEN`],
    })
  }

  const complaintPoints = Math.min(account.role === 'victim' ? 0 : account.linkedComplaints.length * 7.5, 15)
  if (account.role !== 'victim') {
    factors.push({
      label: 'Linked to complaints',
      points: complaintPoints,
      max: 15,
      detail: `${account.linkedComplaints.length} complaint(s) name this beneficiary`,
      evidence: account.linkedComplaints,
    })
  }

  if (account.role !== 'victim') {
    factors.push({
      label: 'Shared device / SIM',
      points: Math.min(account.sharedDeviceWith.length * 5, 10),
      max: 10,
      detail: account.sharedDeviceWith.length
        ? `Login device fingerprint shared with ${account.sharedDeviceWith.join(', ')}`
        : 'No shared device observed',
      evidence: account.sharedDeviceWith.map((id) => `DEV/${account.id}-${id}`),
    })
    factors.push({
      label: 'KYC mismatch',
      points: account.kycMismatch ? 6 : 0,
      max: 6,
      detail: account.kycMismatch ? 'Registered address/mobile mismatch with KYC record' : 'KYC consistent',
      evidence: account.kycMismatch ? [`KYC/${account.id}/MISMATCH`] : [],
    })
  }

  if (account.role === 'sink') {
    const exitPoints = account.label.includes('Crypto') ? 30 : account.label.includes('ATM') ? 26 : 20
    factors.push({
      label: 'Terminal cash-out / exit point',
      points: exitPoints,
      max: 30,
      detail: `${account.label}: funds leave the traceable banking layer (₹${inflow.toLocaleString('en-IN')})`,
      evidence: evidenceIn,
    })
    factors.push({
      label: 'Fed by flagged accounts',
      points: Math.min(fanIn * 12, 36),
      max: 36,
      detail: `${fanIn} upstream flagged account(s)`,
      evidence: evidenceIn.slice(0, 3),
    })
  }

  const score = Math.min(100, Math.round(factors.reduce((s, f) => s + f.points, 0)))
  const level = score >= 75 ? 'critical' : score >= 55 ? 'high' : score >= 35 ? 'medium' : 'low'

  return {
    account,
    inflow,
    outflow,
    passThrough,
    medianHoldMinutes,
    fanIn,
    fanOut,
    score: account.role === 'victim' ? 0 : score,
    level: account.role === 'victim' ? 'low' : level,
    factors: factors.sort((a, b) => b.points - a.points),
  }
}

export const ANALYSES = new Map(ACCOUNTS.map((a) => [a.id, analyseAccount(a)]))

export type MoneyPath = { nodes: string[]; txns: string[]; amount: number; start: string; end: string; minutes: number }

/** Enumerate time-respecting simple paths from every victim to every exit point (DFS). */
export function findMoneyPaths(): MoneyPath[] {
  const paths: MoneyPath[] = []
  const sources = ACCOUNTS.filter((a) => a.role === 'victim').map((a) => a.id)
  const isSink = (id: string) => ACCOUNTS_BY_ID.get(id)?.role === 'sink'

  const walk = (node: string, visited: string[], txns: Transaction[]) => {
    if (isSink(node) && txns.length) {
      const amount = Math.min(...txns.map((tx) => tx.amount))
      paths.push({
        nodes: visited,
        txns: txns.map((tx) => tx.id),
        amount,
        start: txns[0].timestamp,
        end: txns[txns.length - 1].timestamp,
        minutes: Math.round(minutesBetween(txns[0].timestamp, txns[txns.length - 1].timestamp)),
      })
      return
    }
    const last = txns[txns.length - 1]
    for (const tx of TRANSACTIONS) {
      if (tx.from !== node || visited.includes(tx.to)) continue
      if (last && new Date(tx.timestamp) < new Date(last.timestamp)) continue
      walk(tx.to, [...visited, tx.to], [...txns, tx])
    }
  }

  for (const s of sources) walk(s, [s], [])
  return paths.sort((a, b) => b.amount - a.amount || a.minutes - b.minutes)
}

export const MONEY_PATHS = findMoneyPaths()

export const CASE_TOTALS = {
  victimLoss: COMPLAINTS.filter((c) => ACCOUNTS_BY_ID.get(c.accountId)?.role === 'victim').reduce((s, c) => s + c.amount, 0),
  exited: TRANSACTIONS.filter((tx) => ACCOUNTS_BY_ID.get(tx.to)?.role === 'sink').reduce((s, tx) => s + tx.amount, 0),
  flaggedAccounts: Array.from(ANALYSES.values()).filter((a) => a.score >= 55).length,
  districts: new Set(ACCOUNTS.filter((a) => a.district !== 'Outside India').map((a) => a.district)).size,
}
