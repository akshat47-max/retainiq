// Shared chart pieces for the dashboard preview.
export const AXIS = { fill: 'rgba(220,215,255,0.48)', fontSize: 11, fontFamily: 'Fira Code Variable, Fira Code, monospace' }
export const GRID = 'rgba(205,190,255,0.08)'

export function ChartTooltip({ active, payload, label, format = (v) => v, labelFormat }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="chart-tip">
      {label !== undefined && <div className="chart-tip-label">{labelFormat ? labelFormat(label, payload) : label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey ?? p.name} className="chart-tip-row">
          <i style={{ background: p.color || p.payload?.color || p.fill }} />
          <span>{p.name}</span>
          <b>{format(p.value, p)}</b>
        </div>
      ))}
    </div>
  )
}

/** Smooth sparkline (cubic segments, mid-x control points) that draws in when shown. */
export function Sparkline({ values, color, shown }) {
  if (!values.length) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pts = values.map((v, i) => [(i * 200) / (values.length - 1), 28 - ((v - min) / (max - min || 1)) * 24])
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [qx, qy] = pts[i - 1]
    const [px, py] = pts[i]
    const mx = (qx + px) / 2
    d += ` C${mx},${qy} ${mx},${py} ${px},${py}`
  }
  const id = `sp${color.replace('#', '')}`
  return (
    <svg className={`spark ${shown ? 'drawn' : ''}`} viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="spark-fill" d={`${d} L200,30 L0,30 Z`} fill={`url(#${id})`} />
      <path className="spark-line" d={d} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" pathLength="1" />
    </svg>
  )
}

export function RiskBar({ value }) {
  const tone = value >= 0.6 ? 'var(--risk)' : value >= 0.3 ? 'var(--pink)' : 'var(--pos)'
  return (
    <span className="riskbar" aria-label={`${Math.round(value * 100)} percent churn risk`}>
      <span className="riskbar-track">
        <span style={{ width: `${value * 100}%`, background: tone }} />
      </span>
      <b>{Math.round(value * 100)}%</b>
    </span>
  )
}
