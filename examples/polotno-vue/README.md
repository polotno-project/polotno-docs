# Polotno in Vue 3

Vue mounts the editor in `src/App.vue`. Its header reads the page count
from the store, adds pages and saves one draft in this browser. Click
**Add page**, then **Save draft** and reload to reopen the design.

## Run locally

1. Set `VITE_POLOTNO_KEY` in `.env.local` to a
   [browser key](https://polotno.com/docs/overview#2-get-an-api-key) for
   `http://localhost:*`. Use `localhost` as the host when you open
   the app.
2. Run `pnpm install`, then `pnpm dev` and open the local URL.

[Vue guide](https://polotno.com/docs/vue-js) · [Live demo](https://polotno.com/docs/examples/polotno-vue/index.html) · [Edit in CodeSandbox](https://codesandbox.io/s/github/polotno-project/polotno-docs/tree/main/examples/polotno-vue)
