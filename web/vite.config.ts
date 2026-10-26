import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // three.js (globe, Home only) is one ~690 kB lazy chunk; everything else is far below this.
  build: { chunkSizeWarningLimit: 800 },
})
