import anton from '@fontsource/anton/files/anton-latin-400-normal.woff?url';
import plex from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff?url';
import { createStore } from 'polotno/model/store';
import { measureText } from 'polotno/utils/measure-text';
import { hasMarkup, removeTags } from '@polotno/schema/text';
import { coast, palettes } from './coast';

// Public key for the polotno.com example. Set your own for your deployment.
const key = import.meta.env.VITE_POLOTNO_KEY || 'nFA5H9elEytDyPyvKL7T';
export const store = createStore({ key, showCredit: true });
store.addFont({ fontFamily: 'Anton', url: new URL(anton, document.baseURI).href });
store.addFont({ fontFamily: 'IBM Plex Mono', url: new URL(plex, document.baseURI).href });
store.setSize(2400, 3000);
const page = store.addPage();

export const sizes = [
  { width: 8, height: 10 },
  { width: 16, height: 20 },
];

export function setSize(size) {
  // Same aspect ratio and all-vector artwork. Change the physical scale once,
  // keeping a constant 1/8 inch of bleed even on the larger print.
  const dpi = store.width / size.width;
  store.setUnit({ unit: 'in', dpi });
  page.set({ bleed: dpi / 8 });
}
setSize(sizes[0]);

const fixed = { draggable: false, resizable: false, removable: false, styleEditable: false };
const art = page.addElement({
  ...fixed, type: 'svg', selectable: false, contentEditable: false,
  src: coast(palettes[0]), x: -48, y: -48, width: 2496, height: 3096,
});

const label = {
  ...fixed, type: 'text', align: 'center', verticalAlign: 'middle', x: 144, width: 2112,
  textTransform: 'uppercase', textOverflow: 'fit', maxLines: 1, lineHeight: 1.1,
  fill: palettes[0].ink,
};
export const destination = page.addElement({
  ...label, text: 'Positano', fontFamily: 'Anton', fontSize: 535, minFontSize: 180,
  y: 90, height: 590,
});
export const caption = page.addElement({
  ...label, text: 'Amalfi Coast • Italy', fontFamily: 'IBM Plex Mono', fontSize: 77,
  minFontSize: 52, letterSpacing: 0.19, y: 698, height: 100,
});
store.selectElements([]);

export function setPalette(palette) {
  art.set({ src: coast(palette) });
  destination.set({ fill: palette.ink });
  caption.set({ fill: palette.ink });
}

export async function validate() {
  const { fonts } = store.toJSON();
  for (const [name, element] of [['destination', destination], ['caption', caption]]) {
    const value = removeTags(element.text);
    if (!value.trim()) return `Enter a ${name}.`;
    // Both bundled typefaces use the Latin subset. Keep the proof and PDF
    // from relying on different fallback fonts or rich text pasted into a field.
    if (hasMarkup(element.text) || /[^ -~\u00a0-\u00ff‘’“”–—•]/u.test(value)) {
      return `Use Latin letters, numbers and simple punctuation in the ${name}.`;
    }
    const measured = await measureText(element.toJSON(), { fonts });
    if (measured.truncated) return `Shorten the ${name} to fit on one line.`;
  }
  return '';
}

export async function downloadPrint() {
  const { jsonToPDFBlob } = await import('@polotno/pdf-export/browser');
  await store.waitLoading();
  const pdf = await jsonToPDFBlob(store.toJSON(), { key, includeBleed: true });
  const link = document.createElement('a');
  link.download = `poster-${store.width / store.dpi}x${store.height / store.dpi}.pdf`;
  link.href = URL.createObjectURL(pdf);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
