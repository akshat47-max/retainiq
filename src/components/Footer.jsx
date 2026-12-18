import { GITHUB_URL } from '../config'
import { Chip, Logo } from './ui'

const COLS = [
  ['PRODUCT', [['Customer Analytics', '#solutions'], ['Churn Prediction', '#platform'], ['Segmentation', '#platform'], ['AI Assistant', '#assistant']]],
  ['TECHNOLOGY', [['Machine Learning', '#technology'], ['Explainable AI', '#solutions'], ['Generative AI', '#assistant']]],
  ['RESOURCES', [['Documentation', '#technology'], ['Dataset', '#platform'], ['GitHub', GITHUB_URL], ['Contact', '#end']]],
]

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div className="foot-brand">
          <Logo />
          <p>Customer intelligence and retention, from first dataset to next best action.</p>
          <Chip tone="sample">Preview build · sample data</Chip>
        </div>
        {COLS.map(([h, links]) => (
          <nav key={h} aria-label={h.toLowerCase()}>
            <h3>{h}</h3>
            <ul>
              {links.map(([l, href]) => (
                <li key={l}>
                  <a href={href} {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="legal">
        <span>© 2026 RetainIQ</span>
        <span className="legal-links">
          <a href="#top">Privacy</a>
          <a href="#top">Terms</a>
          <a href="#top">Back to top</a>
        </span>
      </div>
      <div className="wordmark" aria-hidden="true">
        RetainIQ
      </div>
    </footer>
  )
}
