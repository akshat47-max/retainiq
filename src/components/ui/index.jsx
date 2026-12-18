// Reusable primitives: buttons, glass surfaces, headings, chips, links.

export function Button({ variant = 'fill', href, children, className = '', ...rest }) {
  const cls = `btn btn-${variant} ${className}`
  if (href) {
    const ext = /^https?:/.test(href)
    return (
      <a className={cls} href={href} {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}

export function GlassCard({ as: Tag = 'div', className = '', children, ...rest }) {
  return (
    <Tag className={`glass ${className}`} {...rest}>
      {children}
    </Tag>
  )
}

/** Large lightweight headline with an optional serif-italic accent. */
export function SectionHeading({ lines, as: Tag = 'h2', className = '' }) {
  return (
    <Tag className={`h-display ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="block">
          {l}
        </span>
      ))}
    </Tag>
  )
}

export const Serif = ({ children }) => <em className="serif">{children}</em>

export function Chip({ tone, children, className = '' }) {
  return <span className={`chip ${tone ? `chip-${tone}` : ''} ${className}`}>{children}</span>
}

export function ArrowLink({ href = '#', children, onClick, className = '' }) {
  return (
    <a className={`arrow-link ${className}`} href={href} onClick={onClick}>
      {children}
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  )
}

/** Bare line icon (no tile), as in the reference. */
export function BareIcon({ icon: Icon, size }) {
  return (
    <span className="bare-icon" aria-hidden="true">
      <Icon strokeWidth={1.3} size={size} />
    </span>
  )
}

export function MetricCard({ icon, title, text, tags, className = "", ...rest }) {
  return (
    <GlassCard className={`metric-card ${className}`} {...rest}>
      <BareIcon icon={icon} />
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="metric-tags">{tags}</div>
    </GlassCard>
  )
}

export function Logo({ small }) {
  return (
    <span className={`logo ${small ? 'logo-sm' : ''}`}>
      <span className="orb" aria-hidden="true" />
      RetainIQ
    </span>
  )
}

/** Dashboard panel with a heading row. */
export function Panel({ title, aside, className = '', children }) {
  return (
    <section className={`pane ${className}`}>
      <header className="pane-head">
        <h4>{title}</h4>
        {aside}
      </header>
      {children}
    </section>
  )
}
