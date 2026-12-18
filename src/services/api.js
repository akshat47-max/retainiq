/*
 * Data access layer.
 *
 * Today every call resolves from the in-browser SAMPLE dataset (src/data/demoData.js).
 * When the Python backend exists, set VITE_API_BASE_URL and these functions call it instead:
 *   FastAPI + PostgreSQL  → /dashboard, /customers, /segments
 *   XGBoost               → /predictions/churn
 *   SHAP                  → /explanations/{customer_id}
 *   Gemini (server-side)  → /assistant/ask
 * Keep API keys on the server; the browser never calls Gemini directly.
 */
import { customers, DATA_SOURCE } from '../data/demoData'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export const backend = {
  live: false, // flipped only when a real backend responds; the UI labels data as sample until then
  base: API_BASE,
}

async function get(path) {
  const res = await fetch(`${API_BASE}${path}`)
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json()
}

export async function fetchCustomers() {
  if (!API_BASE) return { source: DATA_SOURCE, customers }
  return get('/customers')
}

/** Scripted preview answers. Replace with POST /assistant/ask once the backend is live. */
export async function askAssistant(question, scripted) {
  if (!API_BASE) return { source: 'scripted-preview', ...scripted(question) }
  const res = await fetch(`${API_BASE}/assistant/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  })
  return res.json()
}
