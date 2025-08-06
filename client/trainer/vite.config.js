import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/trainer/', // Set base path for deployment
  plugins: [react()],
  build: {
    outDir: 'dist',
  }
})
