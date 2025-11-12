import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/video/videoOneOne/', // Set base path for deployment
  plugins: [react()],
  server: {
    host: '0.0.0.0', 
    proxy: {
      '/api': 'http://localhost:3002',
    },
  },
  build: {
    outDir: 'dist',
  }
})