import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: path.resolve(__dirname, 'dist'),
  },
  base: '/',
  resolve: {
    alias: {
      '@common': path.resolve(__dirname, '../commonClient'),
    },
  },
});