import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
const csp = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        {
            name: 'csp',
            apply: 'build',
            transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
        },
    ],
    build: { chunkSizeWarningLimit: 800 },
    test: { include: ['src/**/*.test.ts'], unstubEnvs: true },
});
