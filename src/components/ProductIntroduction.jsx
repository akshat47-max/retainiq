import { Brain, LineChart, ShieldAlert, Workflow } from 'lucide-react'
import { Button, Chip, MetricCard, Serif } from './ui'

const CARDS = [
  { icon: LineChart, title: 'Customer intelligence', text: 'Purchasing patterns, value and behaviour for every customer in one view.', tags: ['RFM', 'CLV', 'Cohorts'] },
  { icon: ShieldAlert, title: 'Churn prediction', text: 'Machine-learning risk scores that flag customers before they lapse.', tags: ['XGBoost', 'Risk scoring'] },
  { icon: Brain, title: 'Explainable AI', text: 'Transparent reasons behind every score, globally and per customer.', tags: ['SHAP', 'Drivers'] },
  { icon: Workflow, title: 'Retention automation', text: 'Recommended next actions and drafted messages, ready to review.', tags: ['Gen AI', 'Playbooks'] },
]

export default function ProductIntroduction() {
  return (
    <section id="intelligence" className="intro" aria-labelledby="intro-title">
      <h2 id="intro-title" className="h-display center reveal">
        From customer data
        <br />
        to customer <Serif>intelligence.</Serif>
      </h2>
      <p className="lede center narrow reveal">
        RetainIQ brings analytics, machine learning and generative AI together to help businesses understand their customers and make
        smarter retention decisions.
      </p>
      <div className="btn-row center reveal">
        <Button href="#platform">Open the workspace</Button>
        <Button variant="ghost" href="#technology">
          How it works
        </Button>
      </div>
      <div className="metric-grid">
        {CARDS.map((c, i) => (
          <MetricCard
            key={c.title}
            className="reveal"
            style={{ transitionDelay: `${i * 0.06}s` }}
            icon={c.icon}
            title={c.title}
            text={c.text}
            tags={c.tags.map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          />
        ))}
      </div>
    </section>
  )
}
