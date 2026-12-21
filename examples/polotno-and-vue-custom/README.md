# Custom Polotno editor in Vue 3

Run `pnpm install` and `pnpm dev`. The Vue component in `src/components/Editor.vue` mounts the custom editor from `editor/index.jsx`. Run `pnpm run dev:editor` to work on the editor outside Vue.

Run `pnpm run build:editor` to regenerate `editor.js`. The host app provides `polotno`, `react`, `react-dom` and the `polotno/ui.css` import. To test the compiled module in Vue, run `pnpm run build` and `pnpm preview`.
