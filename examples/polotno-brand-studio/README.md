# Northline Brand Studio

A white-label Polotno editor for a fictional outdoor brand. Pick a demo profile to use the same project library with two different sets of controls.

1. Sign in as **Maya Chen**, the designer. Open **Ridgeline**, rename it and double-click the headline to change the copy.
2. In **Assets**, upload a PNG, JPEG or WebP. Select its thumbnail to place it on the canvas. Drag or resize the image. Select text or a shape to apply a brand color.
3. Wait for **Saved locally** and refresh. The tab reopens the same design. Choose **Projects** and start a **New project** to reuse the upload.
4. Sign out and choose **Jonah Reed**, the reviewer. Open the saved campaign and download a PNG. This view uses Polotno’s [viewer role](https://polotno.com/docs/user-roles) and omits the editor controls and save subscription.

## Run locally

Use Node 26.15.1 or later and pnpm. Put your own [Polotno browser key](https://polotno.com/my-account) in this example’s `.env.local` as `VITE_POLOTNO_KEY=your_browser_key`. Allow your local origin on the key. The fallback key belongs to the public polotno.com examples and can show a domain warning on localhost. Vite exposes this value to the browser, so use a browser key only.

```sh
pnpm install
pnpm run dev
```

Run `pnpm run build --base ./` to bundle the standalone app.

## Where the data goes

- `src/index.jsx` keeps the chosen demo identity and open project ID in the tab’s session storage. Sign-out clears that session.
- `src/storage.js` stores projects and uploaded images in IndexedDB on this origin. Each project contains the Polotno JSON with its images embedded. Clearing site data removes the saved work. The three sample designs in `src/campaigns.js` are available again on a fresh visit.
- `src/editor.jsx` saves a snapshot after edits settle. `src/assets.jsx` supplies the custom panel and palette. The project picker renders thumbnails from the design JSON using `@polotno/image-export`.

## Production boundaries

The profile picker simulates sign-in. Anyone with access to this browser can switch roles. There is no authentication, shared server or synchronization between devices. Concurrent edits in separate tabs can overwrite one another.

For a multi-user product, use your identity provider and have your server authorize each project and asset operation. Replace the IndexedDB functions with that API, version project writes to detect conflicts, and store uploaded files once with durable asset references. Client-side editing controls alone cannot enforce access rules.
