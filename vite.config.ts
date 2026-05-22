import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const BACKEND = process.env.BACKEND_URL ?? 'http://172.18.0.2:8000'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    proxy: {
      '/digests': { target: BACKEND, changeOrigin: true },
      '/qa':      { target: BACKEND, changeOrigin: true },
    },
  },
})
