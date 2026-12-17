import { CURRENT_SCHEMA_VERSION } from '@polotno/schema';
import { getVariables, resolveVariables } from '@polotno/schema/variables';
import { jsonToImageBlob } from '@polotno/image-export';
import sans from '@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff?url';
import bold from '@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff?url';
import serif from '@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff?url';
import bouquet from './wildflowers.svg?url';

// This public fallback key is for the Polotno examples site only.
export const key = import.meta.env.VITE_POLOTNO_KEY || 'nFA5H9elEytDyPyvKL7T';

export const inks = {
  Forest: '#204838',
  Poppy: '#cc3825',
  Cobalt: '#2945a0',
  Plum: '#772f54',
  Charcoal: '#292927',
};

function lettering(name, y, fontSize, height) {
  return {
    type: 'text', text: '{{' + name + '}}', x: 30, y, width: 1140, height,
    align: 'center', verticalAlign: 'middle', fontFamily: 'DM Sans', fontWeight: 'bold',
    fontSize, lineHeight: 1.05, letterSpacing: 0.12, textTransform: 'uppercase',
    textOverflow: 'fit', maxLines: 1, minFontSize: 16,
    fill: inks.Forest, bindings: { fill: 'ink' },
  };
}

export const original = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  width: 1200, height: 1200, dpi: 150,
  fonts: [
    { fontFamily: 'DM Sans', styles: [
      { src: 'url("' + new URL(sans, document.baseURI).href + '")', fontWeight: 'normal', fontStyle: 'normal' },
      { src: 'url("' + new URL(bold, document.baseURI).href + '")', fontWeight: 'bold', fontStyle: 'normal' },
    ] },
    { fontFamily: 'DM Serif Display', url: new URL(serif, document.baseURI).href },
  ],
  variables: [
    { name: 'name', label: 'Name', value: 'Florence', required: true },
    { name: 'message', label: 'Message', value: 'Sunday Flower Club', required: true },
    { name: 'ink', label: 'Lettering color', value: inks.Forest },
  ],
  pages: [{
    id: 'front', background: '#faf1db',
    children: [
      {
        id: 'name', ...lettering('name', 10, 258, 270),
        fontFamily: 'DM Serif Display', fontWeight: 'normal', letterSpacing: -0.01, textTransform: 'none',
      },
      {
        id: 'bouquet', type: 'svg', src: new URL(bouquet, document.baseURI).href,
        x: 114, y: 271, width: 972, height: 688.5,
      },
      { id: 'message', ...lettering('message', 977, 76, 94) },
    ],
  }],
};

// The registry describes each field. A layer that actually uses the field
// puts it on the form, so deleting a layer also removes its last unused field.
export function fieldsOf(template) {
  return getVariables(template).variables.filter((field) => field.usages.length);
}

export function addField(store, label, value) {
  const base = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'field';
  const fields = getVariables(store.toJSON()).variables;
  let name = base;
  for (let i = 2; fields.some((field) => field.name === name); i++) name = base + '_' + i;

  store.history.transaction(() => {
    store.setVariables([...store.variables, { name, label, value, required: true }]);
    // Start at the foot of the design. Further fields are selected for placement.
    const footerUsed = store.activePage.children.some((layer) => layer.y >= 1080);
    const layer = store.activePage.addElement(lettering(name, footerUsed ? 560 : 1090, 58, 80));
    store.selectElements([layer.id]);
  });
}

export function renderArtwork(template, values) {
  const { design } = resolveVariables(template, values, { strict: true });
  return jsonToImageBlob(design, { key, ignoreBackground: true, pixelRatio: 2, dpi: 300 });
}
