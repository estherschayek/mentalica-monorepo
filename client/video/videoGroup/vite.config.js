import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  base: '/videoGroup/', // Set base path for deployment
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/api/videoGroup': {
        target: 'http://localhost:3004',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      'react': path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
    },
    extensions: ['.mjs', '.js', '.jsx', '.json', '.ts', '.tsx']
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'emoji-picker-react'],
    force: true 
  }
});