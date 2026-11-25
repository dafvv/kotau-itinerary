import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': resolve(import.meta.dirname, './src'),
      '@components': resolve(import.meta.dirname, './src/components'),
      '@features': resolve(import.meta.dirname, './src/features'),
      '@hooks': resolve(import.meta.dirname, './src/hooks'),
      '@lib': resolve(import.meta.dirname, './src/lib'),
      '@types': resolve(import.meta.dirname, './src/types'),
      '@pages': resolve(import.meta.dirname, './src/pages'),
    },
  },
  server: {
    host: true, // Listen on all network interfaces (0.0.0.0)
    port: 5173,
    watch: {
      usePolling: process.env.CHOKIDAR_USEPOLLING === 'true',
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Keep heavy vendor chunks separated cleanly
        codeSplitting: {
          groups: [
            { name: 'vendor-map', test: /node_modules[\\/](leaflet|react-leaflet)/ },
            { name: 'vendor-pdf', test: /node_modules[\\/](html2canvas|jspdf)/ },
            { name: 'vendor-supabase', test: /node_modules[\\/]@supabase/ },
            { name: 'vendor-query', test: /node_modules[\\/](@tanstack|zustand)/ },
            { name: 'vendor-motion', test: /node_modules[\\/]framer-motion/ },
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router)/ },
          ],
        },
      },
    },
    // Static output for cPanel shared hosting deployment
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
})
