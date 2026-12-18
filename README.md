# RetainIQ — AI Customer Intelligence & Retention Platform (frontend)

A cinematic product site and interactive workspace preview for RetainIQ.
React + Vite + Tailwind CSS v4 + Three.js + Recharts + Lucide React.

> Everything shown is a **frontend preview on synthetic sample data**. No backend, model or AI service is connected yet.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/ (relative paths, host anywhere)
```

## Structure

```
src/
  App.jsx                    page composition
  components/
    BackgroundScene.jsx      fixed 3-layer environment (deep → violet → night), scroll crossfade
    AxolotlScene.jsx         Three.js renderer, scroll pose choreography, pointer tilt, reduced-motion still
    Navbar.jsx, SignInDialog.jsx
    HeroSection.jsx, ProductIntroduction.jsx, PlatformSection.jsx
    AnalyticsDashboard.jsx   workspace frame: views, filters, date range, search, data source
    dashboard/views.jsx      Overview, Customer Analytics, Churn, Segments, Explainable AI, Actions, Reports
    dashboard/charts.jsx     tooltip, sparkline, risk bar
    FeatureCards.jsx         stepped "staircase" module cards (deep-link into the workspace)
    WorkflowSection.jsx      4-step pipeline with animated progress
    AIAssistantPreview.jsx   scripted assistant + customer risk card
    CTASection.jsx, Footer.jsx
    ui/index.jsx             Button, GlassCard, SectionHeading, Chip, MetricCard, Panel, Logo…
  three/axolotl.js           procedural crystal-glass axolotl + swim shader
  data/demoData.js           deterministic SAMPLE dataset and aggregations
  services/api.js            data layer: sample today, FastAPI when VITE_API_BASE_URL is set
  lib/motion.js              design unit (--u), pointer, scroll velocity, entrance, reveals
  styles/site.css            all layout; "74u" = calc(74 * var(--u)) via a Vite plugin
```

## The axolotl

No reliably licensed axolotl GLB was available, so the creature is modelled procedurally in
`src/three/axolotl.js` (body lathe with a measured profile, dorsal/ventral fin ribbon, six feathery
gill rami with ~360 filaments, four legs with toes, eyes) using `MeshPhysicalMaterial` with
iridescence, clearcoat, sheen and a fresnel edge. A single vertex-shader wave bends every part.
To swap in a GLB later, normalise it to length 1 with the nose at +X and use `makeGlassMaterial()`.

## Connecting the backend later

Set `VITE_API_BASE_URL` and implement the endpoints listed in `src/services/api.js`
(FastAPI + PostgreSQL, XGBoost predictions, SHAP explanations, Gemini behind the API).
Keep model keys on the server. The UI labels data as sample until a real source is wired in.

## Accessibility & motion

Semantic landmarks, skip link, keyboard-operable controls, visible focus, ARIA on tabs/radios/sort.
`prefers-reduced-motion`: no entrance, reveals shown immediately, static creature pose, no swim,
no parallax, background drawn once.
