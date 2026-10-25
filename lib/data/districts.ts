/**
 * SYNTHETIC DEMO DATA. Scores, complaint counts and evidence references below are
 * generated deterministically from a seeded PRNG and hand-tuned hotspot priors.
 * They do not represent real crime statistics for any district of Bihar.
 */

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low'

export type RiskFactor = {
  key: string
  label: string
  weight: number
  value: number
  points: number
  detail: string
  evidence: string[]
}

export type District = {
  name: string
  code: string
  division: string
  score: number
  level: RiskLevel
  complaints30d: number
  lossLakh: number
  trendPct: number
  forecast7d: number
  confidence: number
  muleAccounts: number
  topVector: string
  vectors: { name: string; count: number }[]
  factors: RiskFactor[]
}

export const THREAT_VECTORS = [
  'UPI/Payment Fraud',
  'Investment Scam',
  'Digital Arrest',
  'Loan App Harassment',
  'Job Fraud',
  'Fake Customer Care',
  'KYC/SIM Swap',
  'Sextortion',
  'OTP/Phishing',
] as const

const DISTRICT_SEED: [name: string, code: string, division: string, prior: number][] = [
  ['Patna', 'PAT', 'Patna', 0.8],
  ['Nalanda', 'NAL', 'Patna', 0.84],
  ['Bhojpur', 'BHO', 'Patna', 0.36],
  ['Buxar', 'BUX', 'Patna', 0.28],
  ['Rohtas', 'ROH', 'Patna', 0.38],
  ['Kaimur', 'KAI', 'Patna', 0.24],
  ['Gaya', 'GAY', 'Magadh', 0.72],
  ['Nawada', 'NAW', 'Magadh', 0.95],
  ['Aurangabad', 'AUR', 'Magadh', 0.46],
  ['Jehanabad', 'JEH', 'Magadh', 0.5],
  ['Arwal', 'ARW', 'Magadh', 0.3],
  ['Muzaffarpur', 'MUZ', 'Tirhut', 0.58],
  ['East Champaran', 'ECH', 'Tirhut', 0.4],
  ['West Champaran', 'WCH', 'Tirhut', 0.33],
  ['Sitamarhi', 'SIT', 'Tirhut', 0.31],
  ['Sheohar', 'SHE', 'Tirhut', 0.16],
  ['Vaishali', 'VAI', 'Tirhut', 0.44],
  ['Saran', 'SAR', 'Saran', 0.39],
  ['Siwan', 'SIW', 'Saran', 0.34],
  ['Gopalganj', 'GOP', 'Saran', 0.29],
  ['Darbhanga', 'DAR', 'Darbhanga', 0.42],
  ['Madhubani', 'MAD', 'Darbhanga', 0.35],
  ['Samastipur', 'SAM', 'Darbhanga', 0.37],
  ['Saharsa', 'SAH', 'Kosi', 0.27],
  ['Supaul', 'SUP', 'Kosi', 0.22],
  ['Madhepura', 'MDP', 'Kosi', 0.25],
  ['Purnia', 'PUR', 'Purnia', 0.5],
  ['Katihar', 'KAT', 'Purnia', 0.41],
  ['Araria', 'ARA', 'Purnia', 0.38],
  ['Kishanganj', 'KIS', 'Purnia', 0.47],
  ['Bhagalpur', 'BHA', 'Bhagalpur', 0.53],
  ['Banka', 'BAN', 'Bhagalpur', 0.3],
  ['Munger', 'MUN', 'Munger', 0.4],
  ['Jamui', 'JAM', 'Munger', 0.66],
  ['Khagaria', 'KHA', 'Munger', 0.26],
  ['Lakhisarai', 'LAK', 'Munger', 0.6],
  ['Sheikhpura', 'SKP', 'Munger', 0.78],
  ['Begusarai', 'BEG', 'Munger', 0.55],
]

const FACTOR_DEFS = [
  { key: 'velocity', label: 'Complaint velocity', weight: 0.24 },
  { key: 'mule', label: 'Mule-account density', weight: 0.22 },
  { key: 'flow', label: 'Cross-district fund inflow', weight: 0.18 },
  { key: 'sim', label: 'SIM / KYC anomalies', weight: 0.14 },
  { key: 'cashout', label: 'ATM cash-out clustering', weight: 0.12 },
  { key: 'handles', label: 'Repeat scam handles', weight: 0.1 },
] as const

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

export function levelFor(score: number): RiskLevel {
  if (score >= 75) return 'critical'
  if (score >= 55) return 'high'
  if (score >= 35) return 'medium'
  return 'low'
}

function buildDistrict(seed: (typeof DISTRICT_SEED)[number], index: number): District {
  const [name, code, division, prior] = seed
  const rand = mulberry32(1000 + index * 7919)

  const complaints30d = Math.round(30 + prior * 430 + rand() * 40)
  const prevComplaints = Math.round(complaints30d / (0.75 + prior * 0.5 + rand() * 0.2))
  const trendPct = Math.round(((complaints30d - prevComplaints) / prevComplaints) * 100)
  const muleAccounts = Math.round(3 + prior * prior * 160 + rand() * 12)
  const inflowCr = +(0.2 + prior * 6.5 * (0.7 + rand() * 0.5)).toFixed(2)
  const simFlags = Math.round(2 + prior * 85 + rand() * 10)
  const atmClusters = Math.round(prior * 14 + rand() * 2)
  const handles = Math.round(1 + prior * 38 + rand() * 6)

  const ref = (prefix: string, n: number) =>
    Array.from({ length: n }, () => `${prefix}/${code}/2026/${String(Math.floor(rand() * 9000) + 1000)}`)

  const raw: Record<(typeof FACTOR_DEFS)[number]['key'], { value: number; detail: string; evidence: string[] }> = {
    velocity: {
      value: clamp(prior + (rand() - 0.5) * 0.16),
      detail: `${complaints30d} complaints in last 30 days (${trendPct >= 0 ? '+' : ''}${trendPct}% vs prior 30 days)`,
      evidence: ref('CMP', 3),
    },
    mule: {
      value: clamp(prior + (rand() - 0.5) * 0.2),
      detail: `${muleAccounts} accounts show pass-through behaviour (>90% outflow within 30 min)`,
      evidence: ref('ACC', 2),
    },
    flow: {
      value: clamp(prior * 0.95 + (rand() - 0.5) * 0.22),
      detail: `₹${inflowCr} Cr received from victim accounts in other districts / states`,
      evidence: ref('TXN', 3),
    },
    sim: {
      value: clamp(prior * 0.9 + (rand() - 0.5) * 0.24),
      detail: `${simFlags} SIM cards linked to multiple KYC identities or recently swapped`,
      evidence: ref('SIM', 2),
    },
    cashout: {
      value: clamp(prior * 0.85 + (rand() - 0.5) * 0.25),
      detail: `${atmClusters} ATM locations with repeated high-value withdrawals by flagged cards`,
      evidence: ref('ATM', 2),
    },
    handles: {
      value: clamp(prior * 0.9 + (rand() - 0.5) * 0.25),
      detail: `${handles} UPI handles / phone numbers reported in more than one complaint`,
      evidence: ref('HDL', 2),
    },
  }

  const factors: RiskFactor[] = FACTOR_DEFS.map((def) => {
    const r = raw[def.key]
    return {
      key: def.key,
      label: def.label,
      weight: def.weight,
      value: +r.value.toFixed(2),
      points: +(r.value * def.weight * 100).toFixed(1),
      detail: r.detail,
      evidence: r.evidence,
    }
  }).sort((a, b) => b.points - a.points)

  const score = +factors.reduce((s, f) => s + f.points, 0).toFixed(1)

  const vectorWeights = THREAT_VECTORS.map((v, i) => {
    const bias = (index + i * 3) % THREAT_VECTORS.length === 0 ? 2.4 : 1
    return { name: v, w: (0.4 + rand()) * bias }
  })
  const totalW = vectorWeights.reduce((s, v) => s + v.w, 0)
  const vectors = vectorWeights
    .map((v) => ({ name: v.name, count: Math.round((v.w / totalW) * complaints30d) }))
    .sort((a, b) => b.count - a.count)

  const lossLakh = +(complaints30d * (0.35 + prior * 0.9 + rand() * 0.2)).toFixed(1)
  const forecast7d = Math.max(1, Math.round((complaints30d / 30) * 7 * (1 + trendPct / 200)))

  return {
    name,
    code,
    division,
    score,
    level: levelFor(score),
    complaints30d,
    lossLakh,
    trendPct,
    forecast7d,
    confidence: Math.round(58 + prior * 36 + rand() * 4),
    muleAccounts,
    topVector: vectors[0].name,
    vectors,
    factors,
  }
}

export const DISTRICTS: District[] = DISTRICT_SEED.map(buildDistrict)

export const DISTRICTS_BY_NAME = new Map(DISTRICTS.map((d) => [d.name, d]))

export const RANKED_DISTRICTS = [...DISTRICTS].sort((a, b) => b.score - a.score)

export const DIVISIONS = Array.from(new Set(DISTRICTS.map((d) => d.division)))

export function stateTrend(days = 30) {
  const rand = mulberry32(42)
  const total = DISTRICTS.reduce((s, d) => s + d.complaints30d, 0)
  const avg = total / days
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.UTC(2026, 8, 26 + i))
    const growth = 0.78 + (i / days) * 0.42
    const weekly = i % 7 === 5 || i % 7 === 6 ? 0.88 : 1.04
    const complaints = Math.round(avg * growth * weekly * (0.9 + rand() * 0.2))
    return {
      date: date.toISOString().slice(5, 10),
      complaints,
      flagged: Math.round(complaints * (0.18 + rand() * 0.08)),
    }
  })
}

export function aggregateVectors() {
  const totals = new Map<string, number>()
  for (const d of DISTRICTS) for (const v of d.vectors) totals.set(v.name, (totals.get(v.name) ?? 0) + v.count)
  return Array.from(totals, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  critical: 'var(--risk-critical)',
  high: 'var(--risk-high)',
  medium: 'var(--risk-medium)',
  low: 'var(--risk-low)',
}

export const RISK_LABEL: Record<RiskLevel, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Elevated',
  low: 'Guarded',
}
