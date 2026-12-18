import { useEffect, useRef, useState } from 'react'
import BackgroundScene from './components/BackgroundScene'
import AxolotlScene from './components/AxolotlScene'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import ProductIntroduction from './components/ProductIntroduction'
import PlatformSection from './components/PlatformSection'
import FeatureCards from './components/FeatureCards'
import WorkflowSection from './components/WorkflowSection'
import AIAssistantPreview from './components/AIAssistantPreview'
import CTASection from './components/CTASection'
import Footer from './components/Footer'
import SignInDialog from './components/SignInDialog'
import { observeReveals, runEntrance, startMotionServices } from './lib/motion'

export default function App() {
  const dash = useRef(null)
  const [signIn, setSignIn] = useState(false)

  useEffect(() => {
    startMotionServices()
    runEntrance()
    return observeReveals()
  }, [])

  return (
    <>
      <a className="skip" href="#intelligence">
        Skip to content
      </a>
      <BackgroundScene />
      <AxolotlScene />
      <Navbar onSignIn={() => setSignIn(true)} />
      <main>
        <HeroSection />
        <ProductIntroduction />
        <PlatformSection ref={dash} />
        <FeatureCards openView={(id) => dash.current?.openView(id)} />
        <WorkflowSection />
        <AIAssistantPreview />
        <section id="end" className="end" aria-label="Get started">
          <CTASection />
          <Footer />
        </section>
      </main>
      <SignInDialog open={signIn} onClose={() => setSignIn(false)} />
    </>
  )
}
