import { Button, Serif } from './ui'

export default function HeroSection() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero-title">
        <span className="mask">
          <span data-in="l1">Your customers.</span>
        </span>
        <span className="mask">
          <span data-in="l2">
            Your next <Serif>advantage.</Serif>
          </span>
        </span>
      </h1>
      <p className="hero-sub lede" data-in="sub">
        Turn customer behaviour into intelligence. Predict churn, understand risk and create retention strategies powered by AI.
      </p>
      <div className="hero-btns" data-in="btns">
        <Button href="#intelligence">Explore RetainIQ</Button>
        <Button variant="ghost" href="#platform">
          View the Platform
        </Button>
      </div>
      <a className="scroll-card" href="#intelligence" data-in="card">
        <span className="sc-title">Scroll down</span>
        <span className="sc-sub">Discover customer intelligence</span>
        <svg viewBox="0 0 22 22" aria-hidden="true">
          <path d="M11 3v15M5 12l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  )
}
