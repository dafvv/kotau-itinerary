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
      '@': resolve(__dirname, './src'),
      '@components': resolve(__dirname, './src/components'),
      '@features': resolve(__dirname, './src/features'),
      '@hooks': resolve(__dirname, './src/hooks'),
      '@lib': resolve(__dirname, './src/lib'),
      '@types': resolve(__dirname, './src/types'),
      '@pages': resolve(__dirname, './src/pages'),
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
    rollupOptions: {
      output: {
        // Keep map bundle separate — it's heavy (Leaflet + react-leaflet)
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('leaflet') || id.includes('react-leaflet')) return 'vendor-map'
            if (id.includes('html2canvas') || id.includes('jspdf')) return 'vendor-pdf'
            if (id.includes('@supabase')) return 'vendor-supabase'
            if (id.includes('@tanstack') || id.includes('zustand')) return 'vendor-query'
            if (id.includes('framer-motion')) return 'vendor-motion'
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) return 'vendor-react'
          }
        },
      },
    },
    // Static output for cPanel shared hosting deployment
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
})
