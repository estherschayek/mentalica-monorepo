import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// https://vite.dev/config/
export default defineConfig({
  base: '/trainer/', // Set base path for deployment
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, '../shared'),
      '@commonClient': path.resolve(__dirname, '../commonClient')
    }
  },
  server: {
    // Allow serving files from the trainer root and the shared commonClient folder
    fs: {
      allow: [path.resolve(__dirname), path.resolve(__dirname, '../commonClient')]
    },
    proxy: {
      // point API calls to the trainer backend (dev:memdb runs trainer on 3001)
      '/api': 'http://localhost:3001'
    },
  },
  optimizeDeps: {
    include: ['axios']
  },
  build: {
    outDir: 'dist',
  }
})
