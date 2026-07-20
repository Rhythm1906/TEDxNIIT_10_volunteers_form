import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Set the base path to your repository name
  // If your repo is named "tedxniit", use '/tedxniit/'
  // (If your repository is literally named "rhythm1906.github.io", set base to '/')
  base: '/TEDxNIIT_10_volunteers_form/',

  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});