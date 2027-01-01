import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;

export default defineConfig({
  root,
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: [
      { find: /^firebase\/app$/, replacement: path.resolve(root, 'phase5-harness/mocks/mockApp.ts') },
      { find: /^firebase\/auth$/, replacement: path.resolve(root, 'phase5-harness/mocks/mockAuth.ts') },
      { find: /^firebase\/firestore$/, replacement: path.resolve(root, 'phase5-harness/mocks/mockFirestore.ts') },
      { find: /^firebase\/storage$/, replacement: path.resolve(root, 'phase5-harness/mocks/mockStorage.ts') },
      { find: /^firebase\/app-check$/, replacement: path.resolve(root, 'phase5-harness/mocks/mockAppCheck.ts') },
      { find: /^@$/, replacement: path.resolve(root, '.') },
    ],
  },
  server: {
    port: 5199,
    strictPort: true,
    hmr: false,
    watch: null,
  },
});
