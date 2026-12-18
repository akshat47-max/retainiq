import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from './ui'

export const NAV_LINKS = [
  { id: 'platform', label: 'Platform' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'technology', label: 'Technology' },
]

export default function Navbar({ onSignIn }) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const menuBtn = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.5)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`} data-in="nav">
      <a href="#top" className="nav-logo" aria-label="RetainIQ home">
        <Logo />
      </a>
      <nav className="nav-menu" aria-label="Primary">
        {NAV_LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} className={active === l.id ? 'is-active' : ''} aria-current={active === l.id ? 'true' : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="nav-right">
        <button type="button" className="nav-login" onClick={onSignIn}>
          Sign In
        </button>
        <a className="pill pill-dark" href="#end">
          Get Started
        </a>
        <button
          ref={menuBtn}
          type="button"
          className="nav-burger"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} strokeWidth={1.6} /> : <Menu size={18} strokeWidth={1.6} />}
        </button>
      </div>
      <div id="mobile-menu" className={`mobile-menu glass ${open ? 'open' : ''}`} hidden={!open}>
        {NAV_LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            onSignIn()
          }}
        >
          Sign In
        </button>
      </div>
    </header>
  )
}
