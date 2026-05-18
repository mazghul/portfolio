import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { compression } from 'vite-plugin-compression2';

const CHUNK_MAP: Record<string, string> = {
  react: 'react-vendor',
  'react-dom': 'react-vendor',
  'framer-motion': 'motion',
  i18next: 'i18n',
  'react-i18next': 'i18n',
  cobe: 'globe',
  'lucide-react': 'icons',
};

export default defineConfig({
  plugins: [
    react(),
    compression({ algorithms: ['brotliCompress'], exclude: [/\.(br)$/, /\.(gz)$/] }),
    compression({ algorithms: ['gzip'], exclude: [/\.(br)$/, /\.(gz)$/] }),
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          for (const [pkg, chunk] of Object.entries(CHUNK_MAP)) {
            if (id.includes(`node_modules/${pkg}/`) || id.includes(`node_modules/${pkg}\\`)) {
              return chunk;
            }
          }
        },
      },
    },
  },
});
