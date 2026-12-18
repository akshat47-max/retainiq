import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/*
 * Design-unit plugin. The layout is drawn on a 1440 px frame (390 px on phones),
 * like the reference. In src/styles/site.css a length written as `74u` means
 * calc(74 * var(--u)); --u is set from the viewport width at runtime (src/lib/motion.js).
 */
const designUnits = () => ({
  name: 'retainiq-design-units',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('site.css')) return null
    return { code: code.replace(/(?<![\w#.-])(-?\d+(?:\.\d+)?)u\b/g, 'calc($1 * var(--u))'), map: null }
  },
})

// base './' keeps asset paths relative so the build runs from any static host.
export default defineConfig({
  base: './',
  plugins: [designUnits(), react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-') || id.includes('node_modules/victory')) return 'charts'
        },
      },
    },
  },
})
