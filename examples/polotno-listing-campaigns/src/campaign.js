import { CURRENT_SCHEMA_VERSION } from '@polotno/schema';
import { getVariables, resolveVariables } from '@polotno/schema/variables';
import { jsonToImageBytes } from '@polotno/image-export';
import JSZip from 'jszip';
import sans from '@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff?url';
import serif from '@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff?url';

// The public fallback key is for the Polotno examples site only.
export const KEY = import.meta.env.VITE_POLOTNO_KEY || 'nFA5H9elEytDyPyvKL7T';

// This is the boundary between the CRM and the template. Both formats read
// these same fields. Point photos at absolute URLs for the separate renderer.
export const listings = [
  { id: '700', address: '700 Harbor Drive', price: '$1,199,000', specs: '2 beds   /   3 baths   /   1,620 sq ft', agent: 'Daniel Brooks', photo: '700-1.png' },
  { id: '888', address: '888 West E', price: '$1,349,000', specs: '3 beds   /   3 baths   /   1,700 sq ft', agent: 'Maya Ortiz', photo: '888-3.png' },
  { id: '100', address: '100 Harbor Drive', price: '$1,100,000', specs: '2 beds   /   2 baths   /   1,190 sq ft', agent: 'Priya Raman', photo: '100-4.png' },
].map((home) => ({ ...home, photo: new URL(home.photo, location.href).href }));

export const colors = { Pine: '#153e36', Clay: '#913f2b', Indigo: '#30355f' };

function layout(id, height) {
  const bottom = height - (id === 'post' ? 318 : 484);
  const text = (name, value, x, y, width, fontSize, style) => ({
    id: id + '-' + name, type: 'text', text: value, x, y, width, height: fontSize * 1.3,
    fontSize, fontFamily: 'DM Sans', fill: '#fffaf0', textOverflow: 'fit', maxLines: 1,
    // Move and restyle data fields on the canvas. Their content comes from the CRM.
    contentEditable: false, ...style,
  });
  return {
    id, width: 1080, height,
    children: [
      { id: id + '-field', type: 'figure', subType: 'rect', x: 0, y: 0, width: 1080, height,
        fill: colors.Pine, bindings: { fill: 'brand' }, selectable: false },
      text('wordmark', 'Coast', 52, 29, 235, 69, { fontFamily: 'DM Serif Display', selectable: false }),
      text('headline', '{{headline}}', 320, 53, 702, 31, { align: 'right', letterSpacing: 0.1 }),
      { id: id + '-photo', type: 'image', x: 56, y: 141, width: 968, height: bottom - 141,
        src: listings[0].photo, bindings: { src: 'photo' }, fit: 'cover', selectable: false },
      text('address', '{{address}}', 52, bottom + 34, 974, 86, { fontFamily: 'DM Serif Display' }),
      text('specs', '{{specs}}', 58, bottom + 149, 960, 34, { opacity: 0.88 }),
      text('price', '{{price}}', 54, bottom + 222, 445, 47),
      text('agent', '{{agent}}', 508, bottom + 232, 512, 32, { align: 'right' }),
    ],
  };
}

export const template = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  width: 1080, height: 1080,
  fonts: [
    { fontFamily: 'DM Sans', url: new URL(sans, document.baseURI).href },
    { fontFamily: 'DM Serif Display', url: new URL(serif, document.baseURI).href },
  ],
  variables: Object.entries({ ...listings[0], brand: colors.Pine, headline: 'JUST LISTED' })
    .map(([name, value]) => ({ name, value, required: true })),
  pages: [layout('post', 1080), layout('story', 1920)],
};

// A text layer can introduce an optional field that strict resolution would
// otherwise print as a literal token. Offer a correction before rendering.
export function missingField(snapshot) {
  const { variables } = getVariables(snapshot);
  return variables.find(({ name, usages }) =>
    usages.length && !template.variables.some((field) => field.name === name)
  )?.name;
}

// Render a snapshot so exporting a batch never replaces the open design.
export async function exportCampaign(snapshot, { headline, brand }, selected, progress) {
  const zip = new JSZip();
  let count = 0;
  for (const home of selected) {
    // A record replaces stored values. Supply the campaign fields on every row.
    const { design } = resolveVariables(snapshot, { ...home, headline, brand }, { strict: true });
    for (const page of design.pages) {
      progress(++count);
      const png = await jsonToImageBytes(design, { key: KEY, pageId: page.id });
      zip.file(home.id + '-' + page.id + '.png', png);
    }
  }
  return zip.generateAsync({ type: 'blob' });
}
