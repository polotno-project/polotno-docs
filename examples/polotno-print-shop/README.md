# Travel poster print shop

From the examples workspace, run `pnpm install` and then
`pnpm --filter @polotno-docs/polotno-print-shop dev`. For a standalone copy,
run `pnpm install` and `pnpm dev` in the example folder. Set `VITE_POLOTNO_KEY`
in this folder's `.env.local` to a [browser key](https://polotno.com/login)
that covers your origin. The fallback belongs to polotno.com. Other origins
can show a license warning and trial watermark.

Edit the two text fields or double-click the lettering on the poster. The
illustration stays locked. The fields use Latin fonts bundled with the app.
The editor fits each line within a fixed box and checks for missing or
truncated text before enabling download.

Both sizes share a 4:5 vector design. Changing the physical scale keeps
the layout intact and recalculates the bleed at ⅛ inch per edge. The oak
frame surrounds the trimmed preview only. The browser exports a one-page
RGB vector PDF with embedded fonts, a trim box and a bleed box.

Reloading clears edits. A production shop would save the design and chosen
size, validate them on its server, and match the printer's color and file
requirements before taking payment or sending an order. This example has
no checkout, order submission or PDF/X certification.
