import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { customers, money, segmentBreakdown } from '../data/demoData'
import { askAssistant } from '../services/api'
import { useInView, useReducedMotion } from '../lib/useInView'
import { Chip, Serif } from './ui'

const FOCUS = customers.find((c) => c.id === 'CUS-10482')

const Q_WHY = 'Why is this customer at high churn risk?'
const Q_SEG = 'Which segment needs attention this month?'
const Q_EMAIL = 'Draft a re-engagement email for CUS-10482'

/** Scripted answers for the preview. The real version will call the backend (services/api.js). */
function scripted(q) {
  const s = q.trim().toLowerCase()
  if (s.includes('why') || s.includes('risk')) {
    return {
      text: 'This customer has shown a decline in purchase frequency and a longer interval since their last order. These behavioural changes contributed to the elevated risk score.',
      actions: [
        'Send a personalized re-engagement email.',
        'Offer a relevant product recommendation.',
        'Monitor purchase behaviour over the next 30 days.',
      ],
    }
  }
  if (s.includes('segment')) {
    const segs = segmentBreakdown(customers).sort((a, b) => b.revenue * b.avgRisk - a.revenue * a.avgRisk)
    const w = segs[0]
    return {
      text: `In the sample data, “${w.name}” carries the most revenue at risk: ${w.count.toLocaleString('en-US')} customers with an average churn risk of ${Math.round(w.avgRisk * 100)}% and about ${money(w.revenue * w.avgRisk)} in expected loss.`,
      actions: ['Prioritise the top 50 by revenue for outreach.', 'Pair the email with a time-limited offer.', 'Re-score the segment after two weeks.'],
    }
  }
  if (s.includes('email') || s.includes('draft')) {
    return {
      text: 'Here is a short draft you could adapt: “We noticed it has been a while, so we saved a few picks based on your favourites, plus early access to this month’s new arrivals. If anything was not right last time, just reply and we will help.”',
      actions: ['Personalise the product picks.', 'Send mid-week in the morning.', 'Follow up once if there is no open after 5 days.'],
    }
  }
  return {
    text: 'In this preview I can answer the three sample questions above. Once RetainIQ is connected to your data and a language model, you will be able to ask anything about your customers.',
    actions: [],
  }
}

export default function AIAssistantPreview() {
  const ref = useRef(null)
  const seen = useInView(ref, 0.35)
  const reduced = useReducedMotion()
  const [msgs, setMsgs] = useState([])
  const [typing, setTyping] = useState(null) // { full, shown, actions }
  const [input, setInput] = useState('')
  const started = useRef(false)
  const log = useRef(null)

  const ask = async (q) => {
    if (typing) return
    setMsgs((m) => [...m, { role: 'user', text: q }])
    const ans = await askAssistant(q, scripted)
    if (reduced) {
      setMsgs((m) => [...m, { role: 'ai', text: ans.text, actions: ans.actions }])
      return
    }
    setTyping({ full: ans.text, n: 0, actions: ans.actions })
  }

  // The first exchange plays when the section comes into view.
  useEffect(() => {
    if (seen && !started.current) {
      started.current = true
      ask(Q_WHY)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen])

  useEffect(() => {
    if (!typing) return
    if (typing.n >= typing.full.length) {
      const id = setTimeout(() => {
        setMsgs((m) => [...m, { role: 'ai', text: typing.full, actions: typing.actions }])
        setTyping(null)
      }, 200)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setTyping((t) => t && { ...t, n: Math.min(t.full.length, t.n + 3) }), 18)
    return () => clearTimeout(id)
  }, [typing])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs, typing])

  return (
    <section id="assistant" className="assist" aria-labelledby="assist-title">
      <div className="assist-head">
        <h2 id="assist-title" className="h-display reveal">
          Ask <Serif>why.</Serif>
          <br />
          Get a retention plan.
        </h2>
        <p className="lede reveal">
          A conversational layer over your customer intelligence: explanations in plain language and next steps you can act on.
        </p>
        <p className="assist-note reveal">
          <Sparkles size={13} aria-hidden="true" /> Visual preview with scripted answers on sample data. Not connected to a live model or customer data.
        </p>
      </div>

      <div ref={ref} className="assist-grid reveal">
        <div className="chat glass">
          <div className="chat-top">
            <span className="chat-orb" aria-hidden="true" />
            <b>Retention Assistant</b>
            <Chip tone="sample">Preview</Chip>
          </div>
          <div ref={log} className="chat-log" aria-live="polite">
            {msgs.map((m, i) => (
              <Bubble key={i} m={m} />
            ))}
            {typing && <Bubble m={{ role: 'ai', text: typing.full.slice(0, typing.n), actions: [] }} caret />}
          </div>
          <div className="chat-suggest">
            {[Q_WHY, Q_SEG, Q_EMAIL].map((q) => (
              <button key={q} type="button" onClick={() => ask(q)} disabled={!!typing}>
                {q}
              </button>
            ))}
          </div>
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault()
              if (input.trim()) {
                ask(input.trim())
                setInput('')
              }
            }}
          >
            <label htmlFor="chat-q" className="sr-only">Ask the assistant</label>
            <input id="chat-q" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a customer or segment…" autoComplete="off" />
            <button type="submit" aria-label="Send" disabled={!!typing || !input.trim()}>
              <ArrowUp size={16} />
            </button>
          </form>
        </div>

        <aside className="risk-card glass" aria-label="Customer risk card, sample">
          <div className="rc-top">
            <span className="tag">CUSTOMER RISK</span>
            <Chip tone="sample">Sample</Chip>
          </div>
          <div className="rc-id">{FOCUS.id}</div>
          <div className="rc-prob">
            <span className="rc-big">{Math.round(FOCUS.risk * 100)}%</span>
            <span className="rc-cap">churn probability · 90 days</span>
          </div>
          <div className="rc-meter" aria-hidden="true">
            <span style={{ width: seen ? `${FOCUS.risk * 100}%` : 0 }} />
          </div>
          <dl className="rc-dl">
            <div><dt>Risk category</dt><dd className="risk-high">High</dd></div>
            <div><dt>Segment</dt><dd>{FOCUS.segment}</dd></div>
            <div><dt>12-month revenue</dt><dd className="num">{money(FOCUS.revenue)}</dd></div>
          </dl>
          <div className="rc-h">Main contributing factors</div>
          <ul className="rc-factors">
            {[
              ['Purchase frequency', 'down 38%', 0.9],
              ['Days since last order', `${FOCUS.lastPurchase} days`, 0.75],
              ['Average order value', 'down 12%', 0.4],
              ['Email engagement', 'low', 0.3],
            ].map(([f, d, w]) => (
              <li key={f}>
                <span>{f}</span>
                <small>{d}</small>
                <i aria-hidden="true"><b style={{ width: seen ? `${w * 100}%` : 0 }} /></i>
              </li>
            ))}
          </ul>
          <div className="rc-h">Recommended action</div>
          <p className="rc-action">Personalized re-engagement email with a relevant product recommendation.</p>
        </aside>
      </div>
    </section>
  )
}

function Bubble({ m, caret }) {
  return (
    <div className={`bubble ${m.role}`}>
      {m.role === 'ai' && <span className="bubble-who">RetainIQ</span>}
      <p>
        {m.text}
        {caret && <span className="caret" aria-hidden="true" />}
      </p>
      {m.actions?.length > 0 && (
        <>
          <span className="bubble-h">Recommended actions</span>
          <ul>
            {m.actions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
