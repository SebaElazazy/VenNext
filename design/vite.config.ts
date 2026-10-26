import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const web = fileURLToPath(new URL('../web', import.meta.url))

// Renders the real components from ../web/src. dedupe makes their bare imports
// (react, react-router, …) resolve from design/node_modules, so there is one React.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@web': `${web}/src` },
    dedupe: ['react', 'react-dom', 'react-router', 'lucide-react'],
  },
  publicDir: `${web}/public`,
  server: { port: 5174, strictPort: true, fs: { allow: ['..'] } },
})
