import { defineConfig } from 'vite';

// Actions supplies the actual Pages path; local builds use the repository name.
// An empty path from GitHub means a user site or custom domain hosted at the root.
const pagesBasePath = process.env.PAGES_BASE_PATH ?? '/ongoing-exploration/';

export default defineConfig({
  base: `${pagesBasePath.replace(/\/+$/, '')}/`,
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['gsap'],
        },
      },
    },
  },
});
