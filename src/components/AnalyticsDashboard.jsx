import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import {
  BarChart3, Brain, Database, FileBarChart, LayoutDashboard, Search, ShieldAlert, Users, Zap,
} from 'lucide-react'
import { DATA_SOURCE, filterCustomers, kpis, RANGES, SEGMENTS } from '../data/demoData'
import { useInView } from '../lib/useInView'
import { Chip, Logo } from './ui'
import { ActionsView, AnalyticsView, ChurnView, OverviewView, ReportsView, SegmentsView, XaiView } from './dashboard/views'

export const VIEWS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, title: 'Customer Intelligence' },
  { id: 'analytics', label: 'Customer Analytics', icon: BarChart3, title: 'Customer Analytics' },
  { id: 'churn', label: 'Churn Prediction', icon: ShieldAlert, title: 'Churn Prediction' },
  { id: 'segments', label: 'Segments', icon: Users, title: 'Segments' },
  { id: 'xai', label: 'Explainable AI', icon: Brain, title: 'Explainable AI' },
  { id: 'actions', label: 'Retention Actions', icon: Zap, title: 'Retention Actions' },
  { id: 'reports', label: 'Reports', icon: FileBarChart, title: 'Reports' },
]

/**
 * Interactive dashboard preview. All numbers come from the sample dataset; the
 * "Your dataset" source is shown disabled until the backend can receive uploads.
 * Exposes openView(id) so other sections (feature cards) can deep-link into it.
 */
const AnalyticsDashboard = forwardRef(function AnalyticsDashboard(_, ref) {
  const [view, setView] = useState('overview')
  const [range, setRange] = useState('30D')
  const [segment, setSegment] = useState('All')
  const [risk, setRisk] = useState('All')
  const [query, setQuery] = useState('')
  const [customerId, setCustomerId] = useState('CUS-10482')
  const frame = useRef(null)
  const search = useRef(null)
  const shown = useInView(frame, 0.12)

  useImperativeHandle(ref, () => ({
    openView: (id) => {
      setView(id)
      frame.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    },
  }))

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const r = frame.current?.getBoundingClientRect()
        if (r && r.top < window.innerHeight && r.bottom > 0) {
          e.preventDefault()
          search.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const list = useMemo(() => filterCustomers({ segment, risk, query }), [segment, risk, query])
  const k = useMemo(() => kpis(list, range), [list, range])
  const V = VIEWS.find((v) => v.id === view)

  const openCustomer = (id) => {
    setCustomerId(id)
    setView('xai')
  }

  const nav = (cls) =>
    VIEWS.map((v) => (
      <button
        key={v.id}
        type="button"
        role="tab"
        aria-selected={view === v.id}
        aria-controls="dash-panel"
        className={`${cls} ${view === v.id ? 'on' : ''}`}
        onClick={() => setView(v.id)}
      >
        <v.icon size={15} strokeWidth={1.5} aria-hidden="true" />
        <span>{v.label}</span>
      </button>
    ))

  return (
    <div ref={frame} className={`dash reveal ${shown ? 'shown in' : ''}`} id="dash">
      <div className="dash-top">
        <Logo small />
        <span className="crumb">
          Workspace&nbsp;&nbsp;/&nbsp;&nbsp;<b>{V.title}</b>
        </span>
        <span className="spacer" />
        <label className="dash-search">
          <Search size={14} strokeWidth={1.6} aria-hidden="true" />
          <span className="sr-only">Search customers</span>
          <input ref={search} type="search" placeholder="Search customers" value={query} onChange={(e) => setQuery(e.target.value)} />
          <kbd>⌘K</kbd>
        </label>
        <div className="source" role="group" aria-label="Data source">
          <button type="button" className="on" aria-pressed="true">
            <Database size={12} aria-hidden="true" /> Sample data
          </button>
          <button type="button" disabled title="Dataset upload arrives with the FastAPI backend">
            Your dataset
          </button>
        </div>
        <span className="avatar" aria-hidden="true">RI</span>
      </div>

      <div className="dash-body">
        <aside className="dash-side" aria-label="Dashboard sections">
          <div className="side-h">Analytics</div>
          <div role="tablist" aria-orientation="vertical" className="side-list">
            {nav('side-item').slice(0, 4)}
            <div className="side-h">Intelligence</div>
            {nav('side-item').slice(4)}
          </div>
          <div className="side-note">
            <Chip tone="sample">Sample data</Chip>
            <p>{DATA_SOURCE.note}. Not connected to a backend.</p>
          </div>
        </aside>

        <div className="dash-main">
          <div className="dash-tabs" role="tablist" aria-label="Dashboard sections">
            {nav('tab')}
          </div>
          <div className="dash-head">
            <h3>{V.title}</h3>
            <Chip tone="sample">Sample data</Chip>
            <span className="spacer" />
            <div className="filters">
              <label className="sel">
                <span className="sr-only">Segment</span>
                <select value={segment} onChange={(e) => setSegment(e.target.value)}>
                  <option value="All">All segments</option>
                  {SEGMENTS.map((s) => (
                    <option key={s.key} value={s.key}>{s.key}</option>
                  ))}
                </select>
              </label>
              <label className="sel">
                <span className="sr-only">Churn risk</span>
                <select value={risk} onChange={(e) => setRisk(e.target.value)}>
                  <option value="All">All risk</option>
                  <option value="High">High risk (60%+)</option>
                  <option value="Medium">Medium (30–60%)</option>
                  <option value="Low">Low (&lt;30%)</option>
                </select>
              </label>
              <div className="seg-ctrl" role="radiogroup" aria-label="Date range">
                {Object.keys(RANGES).map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)} title={RANGES[r].label}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div id="dash-panel" role="tabpanel" aria-label={V.title} key={view} className="dash-view">
            {view === 'overview' && <OverviewView list={list} k={k} range={range} shown={shown} onOpenCustomer={openCustomer} />}
            {view === 'analytics' && <AnalyticsView list={list} shown={shown} />}
            {view === 'churn' && <ChurnView list={list} shown={shown} onOpenCustomer={openCustomer} />}
            {view === 'segments' && <SegmentsView list={list} shown={shown} />}
            {view === 'xai' && <XaiView list={list} customerId={customerId} setCustomerId={setCustomerId} shown={shown} />}
            {view === 'actions' && <ActionsView list={list} />}
            {view === 'reports' && <ReportsView list={list} k={k} range={range} />}
          </div>
        </div>
      </div>
    </div>
  )
})

export default AnalyticsDashboard
