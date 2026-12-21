# Coast Realty campaigns

Select the records to export. Click a listing to preview its values on both
layouts. The preview and the export selection are independent. Set a shared
headline and brand color. Add a text layer or reposition a field on one format,
then download all selected listings in one ZIP.

## Run this example

Use Node 26.15.1 or later and pnpm. Run `pnpm install` and `pnpm dev` in this example.
Set `VITE_POLOTNO_KEY` in `.env.local` to a browser key for your local
origin. The fallback is for polotno.com and can show a license warning and
trial watermark elsewhere.

## Connect a CRM

- In `src/campaign.js`, replace the three sample listings with your own
  formatted records. Give each record a unique, filename-safe ID and a photo
  URL that the browser can load with CORS. The sample photos come from
  the Polotno real estate demo. The live example serves the files in
  `public/` at `https://polotno.com/docs/examples/polotno-listing-campaigns/`.
- The two pages in the template are independently art-directed for a square
  post and a vertical story. Both read the same variables. The editor retains
  the bindings when the preview changes.
- Export takes one snapshot and fills a copy per listing. Pass the shared
  headline and brand on every record. Strict resolution catches missing
  required fields. The browser renders each page in turn and collects the
  PNGs in memory.

Reloading resets the campaign. For persistent campaigns, save the template
JSON and selection with the client's project. For large runs, move the loop
to a worker with access to the assets, fonts and authorized records.
