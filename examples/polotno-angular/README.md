# Polotno in Angular

Angular mounts the editor after rendering the view. Its header reads the page
count from the store, adds pages and saves one draft in this browser. Click
**Add page**, then **Save draft** and reload to reopen the design.

## Run locally

1. Replace the polotno.com demo key in `src/app/app.component.ts` with a
   [browser key](https://polotno.com/docs/overview#2-get-an-api-key) for
   `http://localhost:*`. Use `localhost` as the host when you open the app.
2. Run `pnpm install`. If a standalone install reports ignored build scripts,
   run `pnpm approve-builds` to review the Angular build dependencies, then
   run `pnpm install` again.
3. Run `pnpm start` and open the local URL.

[Angular guide](https://polotno.com/docs/angular) · [Live demo](https://polotno.com/docs/examples/polotno-angular/index.html) · [Edit in CodeSandbox](https://codesandbox.io/s/github/polotno-project/polotno-docs/tree/main/examples/polotno-angular)
