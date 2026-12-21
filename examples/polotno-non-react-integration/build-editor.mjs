import { rename } from 'node:fs/promises';
import { build } from 'vite';

// The host supplies React, Polotno and their styles. Only compile our editor.
await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir: 'build',
    minify: false,
    lib: { entry: 'editor/index.jsx', formats: ['es'], fileName: 'editor' },
    rolldownOptions: { external: [/^(react|react-dom|polotno)(\/|$)/] },
  },
});
await rename('build/editor.js', 'editor.js');
