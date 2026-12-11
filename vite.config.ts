import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-engine', test: /node_modules[\\/]three/ },
            { name: 'ui-icons', test: /node_modules[\\/]lucide-react/ },
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom)/ },
          ],
        },
      },
    },
  },
});
