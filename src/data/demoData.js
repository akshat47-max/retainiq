/*
 * SAMPLE DATA ONLY.
 * Everything in this file is synthetic and generated deterministically in the browser
 * for the product preview. None of it describes a real business or real customers.
 * Real results will come from the FastAPI backend (see src/services/api.js).
 */

export const DATA_SOURCE = { kind: 'sample', label: 'Sample data', note: 'Synthetic customers generated in the browser for this preview' }

function rng(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

export const SEGMENTS = [
  { key: 'Champions', color: '#8B83FF', share: 0.15, risk: [0.03, 0.22], rev: [2400, 6800], rec: [2, 18], ord: [14, 40] },
  { key: 'Loyal', color: '#7EDBFF', share: 0.21, risk: [0.08, 0.36], rev: [1200, 3600], rec: [5, 35], ord: [8, 24] },
  { key: 'Potential', color: '#72E5B2', share: 0.19, risk: [0.15, 0.5], rev: [380, 1600], rec: [6, 45], ord: [3, 9] },
  { key: 'Needs Attention', color: '#E7A7FF', share: 0.16, risk: [0.36, 0.7], rev: [500, 2200], rec: [40, 95], ord: [4, 12] },
  { key: 'At Risk', color: '#FF8FAD', share: 0.16, risk: [0.6, 0.96], rev: [800, 4200], rec: [70, 180], ord: [6, 20] },
  { key: 'Hibernating', color: '#9a93c9', share: 0.13, risk: [0.68, 0.98], rev: [90, 700], rec: [150, 360], ord: [1, 4] },
]
export const segmentColor = Object.fromEntries(SEGMENTS.map((s) => [s.key, s.color]))

export function recommendAction(c) {
  if (c.risk >= 0.7) return 'Personal re-engagement email'
  if (c.risk >= 0.5) return 'Targeted product offer'
  if (c.risk >= 0.3) return 'Monitor for 30 days'
  if (c.segment === 'Champions' || c.segment === 'Loyal') return 'Invite to loyalty tier'
  return 'Nurture with relevant content'
}

const N = 1860
const r = rng(42)
const between = ([a, b]) => a + (b - a) * r()

export const customers = (() => {
  const list = []
  const cum = []
  SEGMENTS.reduce((acc, s) => (cum.push(acc + s.share), acc + s.share), 0)
  for (let i = 0; i < N; i++) {
    const x = r()
    const seg = SEGMENTS[Math.max(0, cum.findIndex((c) => x <= c))] || SEGMENTS[SEGMENTS.length - 1]
    const c = {
      id: `CUS-${10001 + i}`,
      segment: seg.key,
      risk: +between(seg.risk).toFixed(2),
      revenue: Math.round(between(seg.rev)),
      lastPurchase: Math.round(between(seg.rec)),
      orders: Math.round(between(seg.ord)),
      tenure: Math.round(3 + r() * 54),
    }
    list.push(c)
  }
  // The customer used throughout the assistant preview.
  Object.assign(list[481], { id: 'CUS-10482', segment: 'At Risk', risk: 0.82, revenue: 3140, lastPurchase: 64, orders: 17, tenure: 31 })
  for (const c of list) c.action = recommendAction(c)
  return list
})()

export const RANGES = {
  '30D': { label: 'Last 30 days', points: 30, unit: 'day', prevDelta: { total: 2.1, atRisk: -3.4, churn: -0.3, rar: -4.2 } },
  '90D': { label: 'Last 90 days', points: 13, unit: 'week', prevDelta: { total: 5.8, atRisk: -6.1, churn: -0.6, rar: -7.9 } },
  '12M': { label: 'Last 12 months', points: 12, unit: 'month', prevDelta: { total: 18.4, atRisk: -11.2, churn: -1.1, rar: -14.6 } },
}

const fmtDay = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
const fmtMonth = new Intl.DateTimeFormat('en', { month: 'short' })

export function trendSeries(rangeKey) {
  const R = RANGES[rangeKey]
  const g = rng(rangeKey.length * 31 + R.points)
  const today = new Date()
  const out = []
  for (let i = 0; i < R.points; i++) {
    const back = R.points - 1 - i
    const d = new Date(today)
    if (R.unit === 'day') d.setDate(d.getDate() - back)
    if (R.unit === 'week') d.setDate(d.getDate() - back * 7)
    if (R.unit === 'month') d.setMonth(d.getMonth() - back)
    const label = R.unit === 'month' ? fmtMonth.format(d) : fmtDay.format(d)
    const p = i / Math.max(1, R.points - 1)
    const retention = 84.2 + p * 2.6 + Math.sin(i * 0.9 + 1) * 0.7 + (g() - 0.5) * 0.8
    const churn = 4.6 - p * 0.9 + Math.sin(i * 0.7 + 2) * 0.25 + (g() - 0.5) * 0.3
    out.push({ label, retention: +retention.toFixed(1), churn: +churn.toFixed(2) })
  }
  return out
}

export function filterCustomers({ segment = 'All', risk = 'All', query = '' } = {}) {
  const q = query.trim().toUpperCase()
  return customers.filter((c) => {
    if (segment !== 'All' && c.segment !== segment) return false
    if (risk === 'High' && c.risk < 0.6) return false
    if (risk === 'Medium' && (c.risk < 0.3 || c.risk >= 0.6)) return false
    if (risk === 'Low' && c.risk >= 0.3) return false
    if (q && !c.id.includes(q) && !c.segment.toUpperCase().includes(q)) return false
    return true
  })
}

const meanRiskAll = customers.reduce((s, c) => s + c.risk, 0) / customers.length

export function kpis(list, rangeKey) {
  const trend = trendSeries(rangeKey)
  const atRisk = list.filter((c) => c.risk >= 0.6)
  const meanRisk = list.length ? list.reduce((s, c) => s + c.risk, 0) / list.length : 0
  const churn = list.length ? trend[trend.length - 1].churn * (meanRisk / meanRiskAll) : 0
  return {
    total: list.length,
    atRisk: atRisk.length,
    churn,
    revenueAtRisk: atRisk.reduce((s, c) => s + c.revenue * c.risk, 0),
    delta: RANGES[rangeKey].prevDelta,
    spark: trend.map((d) => d.retention),
  }
}

export function riskDistribution(list) {
  const bins = Array.from({ length: 10 }, (_, i) => ({ bucket: `${i * 10}–${i * 10 + 10}%`, from: i / 10, count: 0 }))
  for (const c of list) bins[Math.min(9, Math.floor(c.risk * 10))].count++
  return bins
}

export function segmentBreakdown(list) {
  return SEGMENTS.map((s) => {
    const rows = list.filter((c) => c.segment === s.key)
    return {
      name: s.key,
      color: s.color,
      count: rows.length,
      revenue: rows.reduce((a, c) => a + c.revenue, 0),
      avgRisk: rows.length ? rows.reduce((a, c) => a + c.risk, 0) / rows.length : 0,
      avgRevenue: rows.length ? rows.reduce((a, c) => a + c.revenue, 0) / rows.length : 0,
    }
  }).filter((s) => s.count > 0)
}

export const cohortRetention = (() => {
  const g = rng(9)
  const cohorts = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
  return cohorts.map((name, ci) => ({
    name,
    values: Array.from({ length: 6 - ci }, (_, m) => (m === 0 ? 100 : Math.round(100 * Math.pow(0.86 + g() * 0.05, m)))),
  }))
})()

export const featureImportance = [
  { feature: 'Days since last purchase', value: 0.31 },
  { feature: 'Purchase frequency trend', value: 0.22 },
  { feature: 'Avg. order value change', value: 0.14 },
  { feature: 'Support tickets (90d)', value: 0.11 },
  { feature: 'Discount reliance', value: 0.08 },
  { feature: 'Email engagement', value: 0.07 },
  { feature: 'Tenure', value: 0.07 },
]

/** Sample local explanation (SHAP-style contributions, in risk points) for one customer. */
export function explainCustomer(c) {
  const g = rng(parseInt(c.id.slice(4), 10))
  const base = 0.32
  const recency = Math.min(0.32, c.lastPurchase / 420)
  const freq = c.orders < 8 ? 0.12 : c.risk > 0.5 ? 0.14 : -0.06
  const aov = (g() - 0.4) * 0.12
  const tickets = (g() - 0.5) * 0.08
  const tenure = c.tenure > 24 ? -0.05 : 0.03
  const raw = [
    { feature: 'Days since last purchase', value: recency - 0.08, detail: `${c.lastPurchase} days` },
    { feature: 'Purchase frequency trend', value: freq, detail: freq > 0 ? 'declining' : 'steady' },
    { feature: 'Avg. order value change', value: aov, detail: aov > 0 ? 'lower than usual' : 'stable' },
    { feature: 'Support tickets (90d)', value: tickets, detail: tickets > 0 ? 'recent tickets' : 'none' },
    { feature: 'Tenure', value: tenure, detail: `${c.tenure} months` },
  ]
  // scale contributions so base + sum matches the customer's risk score
  const sum = raw.reduce((a, x) => a + x.value, 0)
  const k = sum !== 0 ? (c.risk - base) / sum : 0
  return { base, items: raw.map((x) => ({ ...x, value: +(x.value * k).toFixed(3) })).sort((a, b) => Math.abs(b.value) - Math.abs(a.value)) }
}

export const SAMPLE_MODEL_CARD = {
  model: 'Gradient-boosted trees (XGBoost)',
  target: 'Churn within 90 days',
  metrics: [
    ['ROC-AUC', '0.86'],
    ['Precision @ top 10%', '0.71'],
    ['Recall @ 0.5', '0.68'],
  ],
  note: 'Illustrative metrics on synthetic data, not a trained production model.',
}

export const money = (v) =>
  v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(1)}K` : `$${Math.round(v)}`
export const pct = (v, d = 0) => `${(v * 100).toFixed(d)}%`
