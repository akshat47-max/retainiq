import { forwardRef } from 'react'
import AnalyticsDashboard from './AnalyticsDashboard'

const PlatformSection = forwardRef(function PlatformSection(_, ref) {
  return (
    <section id="platform" className="platform" aria-labelledby="platform-title">
      <div className="platform-head reveal">
        <h2 id="platform-title" className="h-small">The RetainIQ workspace</h2>
        <p>
          A working preview: switch views, filter, change the date range and hover the charts. Every figure is generated sample data.
        </p>
      </div>
      <AnalyticsDashboard ref={ref} />
    </section>
  )
})
export default PlatformSection
