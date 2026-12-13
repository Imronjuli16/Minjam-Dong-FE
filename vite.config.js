import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Semua request yang diawali /api diteruskan ke backend Spring Boot.
// Dengan cara ini browser menganggapnya satu alamat, jadi TIDAK perlu setting CORS di backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
