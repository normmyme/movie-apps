import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  build: {
    outDir: 'dist',
    // Code splitting - separate vendor chunks
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Firebase in separate chunk
          if (id.includes('firebase')) {
            return 'firebase';
          }
        }
      }
    },
    // Use esbuild for minification (built-in, faster)
    minify: 'esbuild',
    // Chunk size warnings
    chunkSizeWarningLimit: 500,
    // Target modern browsers
    target: 'es2020'
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['firebase/app', 'firebase/auth', 'firebase/database']
  },
  // Faster dev server
  server: {
    warmup: {
      clientFiles: ['./src/main.js']
    }
  }
})