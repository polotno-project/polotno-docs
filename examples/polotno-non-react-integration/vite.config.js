import { defineConfig } from 'vite';

// Edit JSX live in dev. The production host consumes the compiled module.
export default defineConfig(({ command }) => ({
  resolve: { alias: command === 'serve' ? { '/editor.js': '/editor/index.jsx' } : {} },
}));
