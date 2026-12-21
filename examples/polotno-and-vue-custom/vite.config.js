import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Edit JSX live in dev. The production host consumes the compiled module.
export default defineConfig(({ command }) => ({
  plugins: [vue()],
  // Running dev:editor alongside Vue must not invalidate Vue's dependencies.
  cacheDir: 'node_modules/.vite-vue',
  resolve: { alias: command === 'serve' ? { '/editor.js': '/editor/index.jsx' } : {} },
}));
