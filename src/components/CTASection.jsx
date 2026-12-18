import { GITHUB_URL } from '../config'
import { Button, Serif } from './ui'

export default function CTASection() {
  return (
    <div className="cta glass reveal">
      <h2 className="cta-title">
        Make every
        <br />
        customer <Serif>count.</Serif>
      </h2>
      <p className="lede">Transform your customer data into a smarter retention strategy.</p>
      <div className="btn-row center">
        <Button href="#platform">Start Exploring</Button>
        <Button variant="ghost" href={GITHUB_URL}>
          View GitHub
        </Button>
      </div>
      <p className="cta-note">Frontend preview&nbsp;&nbsp;·&nbsp;&nbsp;Sample data&nbsp;&nbsp;·&nbsp;&nbsp;Backend in development</p>
    </div>
  )
}
