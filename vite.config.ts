import { createRequire } from 'node:module'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function optionalRecharts(): Plugin {
  const require = createRequire(import.meta.url)
  const id = 'virtual:betterbroker-recharts'
  let installed = false
  try { installed = Boolean(require.resolve('recharts')) } catch { /* Local SVG fallback for offline installs. */ }
  return {
    name: 'betterbroker-recharts',
    resolveId(source) { if (source === id) return '\0' + id },
    load(source) {
      if (source !== '\0' + id) return
      return installed
        ? "import { Area, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from 'recharts'; export default { Area, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis };"
        : 'export default null;'
    },
  }
}

export default defineConfig({ plugins: [react(), tailwindcss(), optionalRecharts()] })
