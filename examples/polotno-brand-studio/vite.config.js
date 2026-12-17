import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ['konva', 'react', 'react-dom', 'mobx', 'mobx-state-tree'] },
});
