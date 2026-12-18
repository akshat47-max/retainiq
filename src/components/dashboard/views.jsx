import { useMemo, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from 'recharts'
import { ArrowDownRight, ArrowUpRight, Check, FileText, Mail, Sparkles } from 'lucide-react'
import {
  cohortRetention, explainCustomer, featureImportance, money, pct, riskDistribution, SAMPLE_MODEL_CARD,
  segmentBreakdown, segmentColor, SEGMENTS, trendSeries,
} from '../../data/demoData'
import { Chip, Panel } from '../ui'
import { AXIS, ChartTooltip, GRID, RiskBar, Sparkline } from './charts'

const anim = (shown) => ({ isAnimationActive: shown, animationDuration: 1400, animationEasing: 'ease-out' })

// ---------------------------------------------------------------- Overview
export function OverviewView({ list, k, range, shown, onOpenCustomer }) {
  const trend = useMemo(() => trendSeries(range), [range])
  const dist = useMemo(() => riskDistribution(list), [list])
  const segs = useMemo(() => segmentBreakdown(list), [list])
  const tiles = [
    { label: 'Total Customers', value: k.total.toLocaleString('en-US'), d: k.delta.total, unit: '%', color: '#8B83FF', good: 'up' },
    { label: 'At-Risk Customers', value: k.atRisk.toLocaleString('en-US'), d: k.delta.atRisk, unit: '%', color: '#FF8FAD', good: 'down' },
    { label: 'Churn Rate', value: `${k.churn.toFixed(1)}%`, d: k.delta.churn, unit: 'pt', color: '#7EDBFF', good: 'down' },
    { label: 'Revenue at Risk', value: money(k.revenueAtRisk), d: k.delta.rar, unit: '%', color: '#E7A7FF', good: 'down' },
  ]
  return (
    <>
      <div className="kpis">
        {tiles.map((t, i) => {
          const good = t.good === 'up' ? t.d >= 0 : t.d <= 0
          return (
            <div className="kpi" key={t.label}>
              <div className="kpi-label">{t.label}</div>
              <div className="kpi-row">
                <span className="kpi-value">{t.value}</span>
                <Chip tone={good ? 'up' : 'down'}>
                  {t.d >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {Math.abs(t.d).toFixed(1)}
                  {t.unit}
                </Chip>
              </div>
              <Sparkline values={k.spark.map((v, j) => (t.good === 'up' ? v : -v) + Math.sin(j * 0.45 + i * 1.7) * 0.6)} color={t.color} shown={shown} />
            </div>
          )
        })}
      </div>

      <div className="chart-row">
        <Panel
          title="Customer retention trend"
          aside={
            <div className="legend">
              <span><i style={{ background: '#8B83FF' }} />Retention</span>
              <span><i style={{ background: '#FF8FAD' }} />Churn</span>
            </div>
          }
        >
          <div className="chart h-area">
            {shown && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gRet" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#8B83FF" stopOpacity=".42" />
                      <stop offset="1" stopColor="#8B83FF" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="gChurn" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#FF8FAD" stopOpacity=".24" />
                      <stop offset="1" stopColor="#FF8FAD" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
                  <YAxis yAxisId="r" tick={AXIS} tickLine={false} axisLine={false} domain={[80, 90]} unit="%" />
                  <YAxis yAxisId="c" orientation="right" hide domain={[0, 12]} />
                  <Tooltip content={<ChartTooltip format={(v, p) => (p.dataKey === 'churn' ? `${v}%` : `${v}%`)} />} cursor={{ stroke: 'rgba(220,210,255,.25)', strokeDasharray: '3 3' }} />
                  <Area yAxisId="r" type="monotone" dataKey="retention" name="Retention" stroke="#8B83FF" strokeWidth={2} fill="url(#gRet)" {...anim(shown)} />
                  <Area yAxisId="c" type="monotone" dataKey="churn" name="Churn" stroke="#FF8FAD" strokeWidth={1.6} fill="url(#gChurn)" {...anim(shown)} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>

        <Panel title="Churn risk distribution">
          <div className="chart h-area">
            {shown && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dist} margin={{ top: 8, right: 0, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="bucket" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(v) => v.split('–')[0]} interval={1} />
                  <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip labelFormat={(l) => `Risk ${l}`} format={(v) => `${v} customers`} />} cursor={{ fill: 'rgba(205,190,255,.06)' }} />
                  <Bar dataKey="count" name="Customers" radius={[4, 4, 0, 0]} {...anim(shown)}>
                    {dist.map((b) => (
                      <Cell key={b.bucket} fill={b.from >= 0.6 ? '#FF8FAD' : b.from >= 0.3 ? '#E7A7FF' : '#8B83FF'} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
      </div>

      <div className="chart-row even">
        <Panel title="Customer segments">
          <div className="seg-wrap">
            <div className="chart h-donut">
              {shown && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={segs} dataKey="count" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none" {...anim(shown)}>
                      {segs.map((s) => (
                        <Cell key={s.name} fill={s.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip format={(v) => `${v.toLocaleString('en-US')} customers`} />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <ul className="seg-legend">
              {segs.map((s) => (
                <li key={s.name}>
                  <i style={{ background: s.color }} />
                  <span>{s.name}</span>
                  <b>{((s.count / Math.max(1, list.length)) * 100).toFixed(0)}%</b>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
        <Panel title="Revenue by segment">
          <div className="chart h-donut">
            {shown && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={segs} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" tick={AXIS} tickLine={false} axisLine={false} width={104} />
                  <Tooltip content={<ChartTooltip format={(v) => money(v)} />} cursor={{ fill: 'rgba(205,190,255,.06)' }} />
                  <Bar dataKey="revenue" name="Revenue (12m)" radius={[0, 4, 4, 0]} barSize={12} {...anim(shown)}>
                    {segs.map((s) => (
                      <Cell key={s.name} fill={s.color} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
      </div>

      <CustomerTable list={list} onOpenCustomer={onOpenCustomer} />
    </>
  )
}

// ---------------------------------------------------------------- Customer table
const COLS = [
  { key: 'id', label: 'Customer ID' },
  { key: 'segment', label: 'Segment' },
  { key: 'risk', label: 'Churn Risk' },
  { key: 'revenue', label: 'Revenue' },
  { key: 'lastPurchase', label: 'Last Purchase' },
  { key: 'action', label: 'Recommended Action' },
]
const PAGE = 8

export function CustomerTable({ list, onOpenCustomer }) {
  const [sort, setSort] = useState({ key: 'risk', dir: -1 })
  const [page, setPage] = useState(0)
  const sorted = useMemo(() => {
    const s = [...list].sort((a, b) => {
      const x = a[sort.key]
      const y = b[sort.key]
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir
    })
    return s
  }, [list, sort])
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE))
  const p = Math.min(page, pages - 1)
  const rows = sorted.slice(p * PAGE, p * PAGE + PAGE)
  const toggle = (key) => {
    setPage(0)
    setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: key === 'id' || key === 'segment' || key === 'action' ? 1 : -1 }))
  }
  return (
    <div className="table-wrap">
      <table className="ctable">
        <caption className="sr-only">Sample customers, sorted by {sort.key}</caption>
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'} className={`col-${c.key}`}>
                <button type="button" onClick={() => toggle(c.key)}>
                  {c.label}
                  <span aria-hidden="true">{sort.key === c.key ? (sort.dir > 0 ? '↑' : '↓') : ''}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="col-id">
                <button type="button" className="link-id" onClick={() => onOpenCustomer(c.id)} title="Explain this prediction">
                  {c.id}
                </button>
              </td>
              <td className="col-segment">
                <span className="seg-dot" style={{ background: segmentColor[c.segment] }} />
                {c.segment}
              </td>
              <td className="col-risk"><RiskBar value={c.risk} /></td>
              <td className="col-revenue num">{money(c.revenue)}</td>
              <td className="col-lastPurchase num">{c.lastPurchase}d ago</td>
              <td className="col-action">{c.action}</td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={6} className="empty">No customers match these filters.</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="table-foot">
        <span>
          {sorted.length ? `${p * PAGE + 1}–${Math.min(sorted.length, p * PAGE + PAGE)} of ${sorted.length.toLocaleString('en-US')}` : '0 results'}
        </span>
        <div>
          <button type="button" className="mini-btn" disabled={p === 0} onClick={() => setPage(p - 1)}>Previous</button>
          <button type="button" className="mini-btn" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Next</button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Customer analytics
export function AnalyticsView({ list, shown }) {
  const sample = useMemo(() => list.filter((_, i) => i % 5 === 0).slice(0, 320), [list])
  const bySeg = SEGMENTS.map((s) => ({ ...s, rows: sample.filter((c) => c.segment === s.key) })).filter((s) => s.rows.length)
  const clv = useMemo(() => {
    const bands = [[0, 12, '0–12m'], [12, 24, '12–24m'], [24, 36, '24–36m'], [36, 60, '36m+']]
    return bands.map(([a, b, label]) => {
      const rows = list.filter((c) => c.tenure >= a && c.tenure < b)
      return { label, clv: rows.length ? rows.reduce((s, c) => s + c.revenue * (1 + (1 - c.risk) * 1.5), 0) / rows.length : 0 }
    })
  }, [list])
  return (
    <>
      <div className="chart-row">
        <Panel title="RFM map · recency vs. frequency" aside={<span className="pane-note">dot size = revenue</span>}>
          <div className="chart h-tall">
            {shown && (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} />
                  <XAxis type="number" dataKey="lastPurchase" name="Days since purchase" tick={AXIS} tickLine={false} axisLine={false} unit="d" />
                  <YAxis type="number" dataKey="orders" name="Orders" tick={AXIS} tickLine={false} axisLine={false} />
                  <ZAxis type="number" dataKey="revenue" range={[12, 90]} name="Revenue" />
                  <Tooltip content={<ScatterTip />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(220,210,255,.25)' }} />
                  {bySeg.map((s) => (
                    <Scatter key={s.key} name={s.key} data={s.rows} fill={s.color} fillOpacity={0.7} {...anim(shown)} />
                  ))}
                </ScatterChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
        <Panel title="Customer lifetime value by tenure">
          <div className="chart h-tall">
            {shown && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clv} margin={{ top: 8, right: 0, left: -6, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} />
                  <YAxis tick={AXIS} tickLine={false} axisLine={false} tickFormatter={money} />
                  <Tooltip content={<ChartTooltip format={money} />} cursor={{ fill: 'rgba(205,190,255,.06)' }} />
                  <Bar dataKey="clv" name="Predicted CLV" fill="#7EDBFF" fillOpacity={0.8} radius={[4, 4, 0, 0]} {...anim(shown)} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
      </div>
      <Panel title="Cohort retention · % of first-month customers still active" className="mt">
        <div className="cohort" role="table" aria-label="Cohort retention, sample">
          <div role="row" className="cohort-row head">
            <span role="columnheader">Cohort</span>
            {Array.from({ length: 6 }, (_, m) => (
              <span role="columnheader" key={m}>M{m}</span>
            ))}
          </div>
          {cohortRetention.map((c) => (
            <div role="row" className="cohort-row" key={c.name}>
              <span role="rowheader">{c.name}</span>
              {Array.from({ length: 6 }, (_, m) => {
                const v = c.values[m]
                return (
                  <span role="cell" key={m} className="cohort-cell" style={v ? { background: `rgba(139,131,255,${0.08 + (v / 100) * 0.55})` } : undefined}>
                    {v ? `${v}%` : ''}
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </Panel>
    </>
  )
}

function ScatterTip({ active, payload }) {
  if (!active || !payload?.length) return null
  const c = payload[0].payload
  return (
    <div className="chart-tip">
      <div className="chart-tip-label">{c.id} · {c.segment}</div>
      <div className="chart-tip-row"><span>Last purchase</span><b>{c.lastPurchase}d</b></div>
      <div className="chart-tip-row"><span>Orders</span><b>{c.orders}</b></div>
      <div className="chart-tip-row"><span>Revenue</span><b>{money(c.revenue)}</b></div>
    </div>
  )
}

// ---------------------------------------------------------------- Churn prediction
export function ChurnView({ list, shown, onOpenCustomer }) {
  const dist = useMemo(() => riskDistribution(list), [list])
  const top = useMemo(() => [...list].sort((a, b) => b.risk * b.revenue - a.risk * a.revenue).slice(0, 7), [list])
  return (
    <div className="chart-row">
      <div className="stack">
        <Panel title="Predicted churn probability">
          <div className="chart h-area">
            {shown && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dist} margin={{ top: 8, right: 0, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="bucket" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(v) => v.split('–')[0]} interval={1} />
                  <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip labelFormat={(l) => `Probability ${l}`} format={(v) => `${v} customers`} />} cursor={{ fill: 'rgba(205,190,255,.06)' }} />
                  <Bar dataKey="count" name="Customers" radius={[4, 4, 0, 0]} {...anim(shown)}>
                    {dist.map((b) => (
                      <Cell key={b.bucket} fill={b.from >= 0.6 ? '#FF8FAD' : b.from >= 0.3 ? '#E7A7FF' : '#8B83FF'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
        <Panel title="Sample model card" aside={<Chip>illustrative</Chip>}>
          <dl className="model-card">
            <div><dt>Model</dt><dd>{SAMPLE_MODEL_CARD.model}</dd></div>
            <div><dt>Target</dt><dd>{SAMPLE_MODEL_CARD.target}</dd></div>
            {SAMPLE_MODEL_CARD.metrics.map(([a, b]) => (
              <div key={a}><dt>{a}</dt><dd className="num">{b}</dd></div>
            ))}
          </dl>
          <p className="pane-note mt-s">{SAMPLE_MODEL_CARD.note}</p>
        </Panel>
      </div>
      <Panel title="Highest revenue at risk">
        <ul className="watch">
          {top.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => onOpenCustomer(c.id)}>
                <span className="watch-id">{c.id}</span>
                <span className="watch-seg"><i style={{ background: segmentColor[c.segment] }} />{c.segment}</span>
                <RiskBar value={c.risk} />
                <span className="num watch-rev">{money(c.revenue * c.risk)}</span>
              </button>
            </li>
          ))}
          {!top.length && <li className="empty">No customers match these filters.</li>}
        </ul>
        <p className="pane-note mt-s">Expected revenue loss = 12-month revenue × churn probability. Select a customer to see why.</p>
      </Panel>
    </div>
  )
}

// ---------------------------------------------------------------- Segments
export function SegmentsView({ list, shown }) {
  const segs = useMemo(() => segmentBreakdown(list), [list])
  return (
    <div className="seg-grid">
      {segs.map((s) => (
        <article key={s.name} className="seg-card">
          <header>
            <i style={{ background: s.color }} />
            <h5>{s.name}</h5>
          </header>
          <div className="seg-big num">{s.count.toLocaleString('en-US')}</div>
          <div className="seg-sub">customers · {((s.count / Math.max(1, list.length)) * 100).toFixed(1)}%</div>
          <dl>
            <div><dt>Avg. revenue</dt><dd className="num">{money(s.avgRevenue)}</dd></div>
            <div><dt>Avg. churn risk</dt><dd className="num">{pct(s.avgRisk)}</dd></div>
          </dl>
          <div className="seg-meter" aria-hidden="true">
            <span style={{ width: shown ? `${s.avgRisk * 100}%` : 0, background: s.color }} />
          </div>
        </article>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- Explainable AI
export function XaiView({ list, customerId, setCustomerId, shown }) {
  const pool = useMemo(() => [...list].sort((a, b) => b.risk - a.risk).slice(0, 40), [list])
  const c = list.find((x) => x.id === customerId) || pool[0]
  const ex = c ? explainCustomer(c) : null
  const maxImp = featureImportance[0].value
  return (
    <div className="chart-row even">
      <Panel title="Global feature importance" aside={<span className="pane-note">mean |SHAP|</span>}>
        <ul className="bars">
          {featureImportance.map((f) => (
            <li key={f.feature}>
              <div className="bars-label"><span>{f.feature}</span><b className="num">{f.value.toFixed(2)}</b></div>
              <div className="bars-track"><span style={{ width: shown ? `${(f.value / maxImp) * 100}%` : 0 }} /></div>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel
        title="Why this prediction?"
        aside={
          <label className="sel">
            <span className="sr-only">Customer</span>
            <select value={c?.id || ''} onChange={(e) => setCustomerId(e.target.value)}>
              {c && !pool.includes(c) && <option value={c.id}>{c.id}</option>}
              {pool.map((p) => (
                <option key={p.id} value={p.id}>{p.id}</option>
              ))}
            </select>
          </label>
        }
      >
        {c && ex ? (
          <>
            <div className="xai-head">
              <span>{c.segment}</span>
              <RiskBar value={c.risk} />
            </div>
            <ul className="shap">
              <li className="shap-base"><span>Base rate</span><b className="num">{pct(ex.base)}</b></li>
              {ex.items.map((it) => (
                <li key={it.feature}>
                  <span className="shap-f">{it.feature}<small>{it.detail}</small></span>
                  <span className="shap-bar">
                    <span className={it.value >= 0 ? 'pos' : 'neg'} style={{ width: shown ? `${Math.min(100, Math.abs(it.value) * 260)}%` : 0 }} />
                  </span>
                  <b className={`num ${it.value >= 0 ? 'up-risk' : 'down-risk'}`}>{it.value >= 0 ? '+' : '−'}{Math.abs(it.value * 100).toFixed(1)}</b>
                </li>
              ))}
              <li className="shap-base"><span>Predicted risk</span><b className="num">{pct(c.risk)}</b></li>
            </ul>
            <p className="pane-note mt-s">Contributions in risk points. Pink pushes risk up, green pulls it down. Sample explanation.</p>
          </>
        ) : (
          <p className="empty">No customers match these filters.</p>
        )}
      </Panel>
    </div>
  )
}

// ---------------------------------------------------------------- Retention actions
export function ActionsView({ list }) {
  const queue = useMemo(() => [...list].filter((c) => c.risk >= 0.5).sort((a, b) => b.risk * b.revenue - a.risk * a.revenue).slice(0, 8), [list])
  const [planned, setPlanned] = useState(() => new Set())
  const [draft, setDraft] = useState(null)
  const protectedRev = queue.filter((c) => planned.has(c.id)).reduce((s, c) => s + c.revenue * c.risk * 0.35, 0)
  const toggle = (id) =>
    setPlanned((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  return (
    <div className="chart-row">
      <Panel title="Recommended actions" aside={<span className="pane-note">{planned.size} planned · {money(protectedRev)} est. protected</span>}>
        <ul className="actions">
          {queue.map((c) => (
            <li key={c.id} className={planned.has(c.id) ? 'is-planned' : ''}>
              <div className="act-main">
                <span className="watch-id">{c.id}</span>
                <span className="act-text">{c.action}</span>
              </div>
              <RiskBar value={c.risk} />
              <div className="act-btns">
                <button type="button" className="mini-btn" onClick={() => setDraft(c)} aria-label={`Draft email for ${c.id}`}>
                  <Mail size={13} /> Draft
                </button>
                <button type="button" className={`mini-btn ${planned.has(c.id) ? 'on' : ''}`} aria-pressed={planned.has(c.id)} onClick={() => toggle(c.id)}>
                  {planned.has(c.id) ? <><Check size={13} /> Planned</> : 'Add to plan'}
                </button>
              </div>
            </li>
          ))}
          {!queue.length && <li className="empty">No high-risk customers in this filter.</li>}
        </ul>
      </Panel>
      <Panel title="Generated message" aside={<Chip><Sparkles size={11} /> preview</Chip>}>
        {draft ? (
          <div className="draft">
            <div className="draft-meta">To: {draft.id} · {draft.segment}</div>
            <p><b>Subject:</b> We saved a few things for you</p>
            <p>Hi there,</p>
            <p>
              It’s been a little while since your last order, so we pulled together a few picks based on what you bought before,
              plus early access to this month’s new arrivals.
            </p>
            <p>If anything wasn’t right last time, just reply and a real person on our team will help.</p>
            <p className="pane-note">Template text for the preview. Personalised drafts will come from the AI service once it’s connected.</p>
          </div>
        ) : (
          <p className="empty">Choose “Draft” on a customer to preview a re-engagement email.</p>
        )}
      </Panel>
    </div>
  )
}

// ---------------------------------------------------------------- Reports
const REPORTS = [
  { id: 'retention', title: 'Monthly retention summary', desc: 'Retention, churn and revenue at risk for the period.' },
  { id: 'watchlist', title: 'Churn risk watchlist', desc: 'Customers above 60% risk, ranked by revenue impact.' },
  { id: 'segments', title: 'Segment performance', desc: 'Size, value and risk by RFM segment.' },
  { id: 'model', title: 'Model explanation report', desc: 'Global drivers of churn and how they shifted.' },
]

export function ReportsView({ list, k, range }) {
  const [open, setOpen] = useState('retention')
  const segs = segmentBreakdown(list)
  const worst = [...segs].sort((a, b) => b.avgRisk * b.revenue - a.avgRisk * a.revenue)[0]
  const lines = {
    retention: [
      `${k.total.toLocaleString('en-US')} customers in scope, ${k.atRisk.toLocaleString('en-US')} above 60% churn risk.`,
      `Churn rate ${k.churn.toFixed(1)}%, ${Math.abs(k.delta.churn).toFixed(1)}pt ${k.delta.churn <= 0 ? 'lower' : 'higher'} than the previous period.`,
      `${money(k.revenueAtRisk)} of revenue is at risk.`,
    ],
    watchlist: [...list].filter((c) => c.risk >= 0.6).sort((a, b) => b.revenue * b.risk - a.revenue * a.risk).slice(0, 4).map((c) => `${c.id} · ${c.segment} · ${pct(c.risk)} · ${money(c.revenue)}`),
    segments: segs.slice(0, 4).map((s) => `${s.name}: ${s.count.toLocaleString('en-US')} customers, avg. risk ${pct(s.avgRisk)}`),
    model: [
      `Top driver: ${featureImportance[0].feature.toLowerCase()}.`,
      worst ? `${worst.name} carries the most revenue at risk.` : 'No segment data for this filter.',
      'Drivers are illustrative on synthetic data.',
    ],
  }
  return (
    <div className="chart-row">
      <Panel title="Report templates">
        <ul className="reports">
          {REPORTS.map((r) => (
            <li key={r.id}>
              <button type="button" className={open === r.id ? 'on' : ''} aria-pressed={open === r.id} onClick={() => setOpen(r.id)}>
                <FileText size={16} strokeWidth={1.4} />
                <span>
                  <b>{r.title}</b>
                  <small>{r.desc}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={REPORTS.find((r) => r.id === open).title} aside={<Chip>{range}</Chip>}>
        <ul className="report-lines">
          {lines[open].map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <button type="button" className="mini-btn mt-s" disabled title="Exports arrive with the backend">
          Export PDF · coming with backend
        </button>
      </Panel>
    </div>
  )
}
