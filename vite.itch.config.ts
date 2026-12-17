import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// Builds the stand-alone itch.io edition into dist-itch/.
// The main site (vite.config.ts → dist/) is not affected.
export default defineConfig({
  root: path.resolve(__dirname, 'itch'),
  // itch.io serves games from a sub-folder, so every asset path must be relative.
  base: './',
  plugins: [react(), tailwindcss()],
  define: {
    'import.meta.env.VITE_STORAGE_KEY': JSON.stringify('ktm-detective-case-1:v1'),
  },
  build: {
    outDir: path.resolve(__dirname, 'dist-itch'),
    emptyOutDir: true,
  },
});
