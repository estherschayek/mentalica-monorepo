import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';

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
  resolve: {
    alias: {
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
    },
  },
  build: {
    outDir: 'dist',
  }
})