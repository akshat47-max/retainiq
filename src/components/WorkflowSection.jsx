import { useEffect, useRef, useState } from 'react'
import { Lightbulb, Radar, ScanSearch, Upload } from 'lucide-react'
import { useInView, useReducedMotion } from '../lib/useInView'
import { BareIcon, Chip, Serif } from './ui'

const STEPS = [
  { n: '01', icon: Upload, title: 'Upload customer data', text: 'Import customer and transaction datasets.' },
  { n: '02', icon: Radar, title: 'Discover patterns', text: 'Clean, analyze and segment customer behaviour.' },
  { n: '03', icon: ScanSearch, title: 'Predict customer risk', text: 'Use machine learning to identify at-risk customers.' },
  { n: '04', icon: Lightbulb, title: 'Take intelligent action', text: 'Generate retention recommendations using AI.' },
]

const STACK = [
  ['Python · FastAPI', 'API'],
  ['PostgreSQL', 'Data'],
  ['XGBoost', 'Prediction'],
  ['SHAP', 'Explanation'],
  ['Gemini API', 'Generation'],
]

export default function WorkflowSection() {
  const ref = useRef(null)
  const seen = useInView(ref, 0.35)
  const reduced = useReducedMotion()
  const [active, setActive] = useState(-1)
  const [paused, setPaused] = useState(false)

  // Steps light up one after another when the section enters, then keep cycling.
  useEffect(() => {
    if (!seen) return
    if (reduced) {
      setActive(3)
      return
    }
    if (paused) return
    const id = setTimeout(() => setActive((a) => (a + 1) % 4), active < 0 ? 200 : 2600)
    return () => clearTimeout(id)
  }, [seen, active, paused, reduced])

  const progress = active < 0 ? 0 : ((active + 1) / 4) * 100

  return (
    <section id="technology" className="flow" aria-labelledby="flow-title">
      <div className="flow-split">
        <h2 id="flow-title" className="h-display reveal">
          From signal
          <br />
          to smarter <Serif>decisions.</Serif>
        </h2>
        <p className="lede reveal">
          One pipeline from raw transactions to a recommended next step, built to run on your own customer data once the backend is connected.
        </p>
      </div>

      <div ref={ref} className="steps reveal" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="steps-rail" aria-hidden="true">
          <span style={{ width: `${progress}%`, '--p': `${progress}%` }} />
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.n} className={i === active ? 'on' : i < active ? 'done' : ''}>
              <button type="button" onClick={() => setActive(i)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} aria-current={i === active ? 'step' : undefined}>
                <span className="step-n">{s.n}</span>
                <BareIcon icon={s.icon} />
                <b>{s.title}</b>
                <span className="step-t">{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="stack-row reveal" aria-label="Planned backend architecture">
        <span className="stack-label">Planned backend</span>
        {STACK.map(([name, role]) => (
          <span key={name} className="stack-item">
            <b>{name}</b>
            <small>{role}</small>
          </span>
        ))}
        <Chip>not yet connected</Chip>
      </div>
    </section>
  )
}
