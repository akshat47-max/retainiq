import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Logo } from './ui'

/** Accounts are not live yet: the dialog says so plainly instead of pretending to sign in. */
export default function SignInDialog({ open, onClose }) {
  const ref = useRef(null)
  const [sent, setSent] = useState(false)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setSent(false)
      d.showModal()
    }
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="signin glass" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <button type="button" className="signin-x" aria-label="Close" onClick={onClose}>
        <X size={18} strokeWidth={1.5} />
      </button>
      <Logo small />
      <h2>Sign in to RetainIQ</h2>
      {sent ? (
        <p className="signin-note" role="status">
          Accounts aren’t live in this preview yet. Sign-in will open once the RetainIQ backend is connected.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSent(true)
          }}
        >
          <label htmlFor="si-email">Work email</label>
          <input id="si-email" type="email" required placeholder="you@company.com" autoComplete="email" />
          <label htmlFor="si-pass">Password</label>
          <input id="si-pass" type="password" required autoComplete="current-password" />
          <button type="submit" className="btn btn-fill">
            Continue
          </button>
          <p className="signin-foot">Preview build. No account data is sent anywhere.</p>
        </form>
      )}
    </dialog>
  )
}
