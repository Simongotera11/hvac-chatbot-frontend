import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    proxy: { '/api': loadEnv(mode, process.cwd(), 'LOCAL_API_').LOCAL_API_URL || 'http://127.0.0.1:5000' },
  },
  plugins: [react(),tailwindcss(),],
}))
