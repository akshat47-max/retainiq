import { Brain, ChartNoAxesCombined, ScanSearch, Sparkles } from 'lucide-react'
import { ArrowLink, BareIcon, Chip, Serif } from './ui'

const MODULES = [
  {
    label: 'CUSTOMER ANALYTICS',
    icon: ChartNoAxesCombined,
    title: 'Understand every customer.',
    text: 'Discover purchasing patterns, customer value and behavioural trends through interactive analytics.',
    features: ['RFM Analysis', 'Customer Lifetime Value', 'Cohort Analysis'],
    view: 'analytics',
  },
  {
    label: 'PREDICTIVE INTELLIGENCE',
    icon: ScanSearch,
    title: 'See churn before it happens.',
    text: 'Identify customers at risk using machine learning and behavioural signals.',
    features: ['XGBoost', 'Risk Scoring', 'Churn Prediction'],
    view: 'churn',
  },
  {
    label: 'EXPLAINABLE AI',
    icon: Brain,
    title: 'Know why customers leave.',
    text: 'Understand the factors influencing each prediction with transparent model explanations.',
    features: ['SHAP', 'Feature Importance', 'Individual Explanations'],
    view: 'xai',
  },
  {
    label: 'GENERATIVE AI',
    icon: Sparkles,
    title: 'Turn insights into action.',
    text: 'Generate personalized retention recommendations and customer communication using AI.',
    features: ['AI Recommendations', 'Personalized Emails', 'Retention Strategies'],
    href: '#assistant',
  },
]

export default function FeatureCards({ openView }) {
  return (
    <section id="solutions" className="uses" aria-labelledby="uses-title">
      <div className="uses-head">
        <h2 id="uses-title" className="h-display reveal">
          Four modules,
          <br />
          one <Serif>retention</Serif> loop.
        </h2>
        <p className="lede reveal">Each module feeds the next, from understanding a customer to acting before they leave.</p>
      </div>
      <div className="stairs">
        {MODULES.map((m, i) => (
          <article key={m.label} className={`glass stair stair-${i + 1} reveal`} style={{ transitionDelay: `${i * 0.06}s` }}>
            <div className="stair-top">
              <span className="tag">{m.label}</span>
              <BareIcon icon={m.icon} />
            </div>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            <div className="chips">
              {m.features.map((f) => (
                <Chip key={f}>{f}</Chip>
              ))}
            </div>
            <ArrowLink
              className="stair-link"
              href={m.href || '#platform'}
              onClick={
                m.view
                  ? (e) => {
                      e.preventDefault()
                      openView(m.view)
                    }
                  : undefined
              }
            >
              {m.view ? 'Open in workspace' : 'See the assistant'}
            </ArrowLink>
          </article>
        ))}
      </div>
    </section>
  )
}
