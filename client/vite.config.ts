import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // 5173 sits in a port range Windows reserves on some PCs (EACCES), so use 3000.
    port: 3000,
    open: true,
    proxy: {
      // Forward API calls to the Express server in ../server
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  // `vite preview` (production check) serves on the same port and keeps the /api proxy.
  preview: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    // The lazily loaded 3D scene (three.js + the Rapier physics engine) is one
    // large chunk by design; it never blocks the first paint.
    chunkSizeWarningLimit: 3500,
  },
});
