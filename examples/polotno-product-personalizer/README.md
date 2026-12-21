# Petal Supply product personalizer

Type a name and message and choose a lettering color. Switch between the tote
and the transparent artwork to see what will print.

Choose **Merchant** to move or style a layer in the Polotno editor. Give a new
field a label and sample text, click **Add field**, and position it on the
canvas. **Publish template** opens a fresh shopper form with the new defaults.
Switching back without publishing leaves the shopper's current copy alone.
Reloading resets both views.

## Run locally

Use Node 26.15.1 or later and pnpm. Run `pnpm install` and `pnpm dev` in this directory.
Set `VITE_POLOTNO_KEY` in `.env.local` to a browser key for your origin.
The fallback is for polotno.com and can show a trial watermark elsewhere.

## Connect a storefront

- The merchant edits a one-page template. The form uses the text and color
  fields that `getVariables` finds on the published layers. A new field adds a
  text token and a sample value. Deleting its last layer removes it from the
  next form.
- `resolveVariables` fills a copy from the shopper's values. The image exporter
  draws a 2400 × 2400 PNG with the page background omitted. Both the preview
  and the download use that file. The tote is a separate illustration.
- The order JSON includes the product, side, values and published template.
  In the browser, parse the file as `order` and call
  `await renderArtwork(order.template, order.values)` from `src/template.js`
  to reproduce the PNG. Keep the referenced fonts and artwork URLs available.

Both views run in one tab for this demo. In a shop, protect the editor with
merchant access, store each published template version on your server, validate
the shopper's values and render from the saved version for fulfillment.
