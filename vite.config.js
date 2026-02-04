import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'images',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    open: '/index.html',
    fs: {
      allow: ['.'],
    },
  },
});
