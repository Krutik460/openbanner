import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The prerender build (src/entry-server.tsx) bundles every dependency, so the
  // CSS imported by the font packages is handled by Vite rather than by Node.
  ssr: { noExternal: true },
})
