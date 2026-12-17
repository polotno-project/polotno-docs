import ridge from './ridge.svg?raw';

// Keep the sample art inside each design so saved projects survive a rebuild.
const svg = (markup) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
export const ink = '#082f2a';
export const paper = '#f8f6e8';
const coral = '#ff653b';
const blue = '#2349cf';
export const palette = [ink, '#5b9481', paper, coral, blue, '#b8d7ff'];
export const mark = svg(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="100" viewBox="0 0 180 100">
  <path fill="${ink}" d="M0 100 56 0h36L36 100Zm56 0L112 0l68 100h-42l-24-38-21 38Z"/>
</svg>`);

const art = (name, markup) => ({ name, src: svg(markup), width: 1080, height: 1080 });
export const hills = art('Ridge', ridge);
const tracks = art('Running track', `<svg width="1080" height="1080" xmlns="http://www.w3.org/2000/svg">
  <circle cx="870" cy="222" r="92" fill="#ffe89b"/>
  <g transform="rotate(-25 540 540)" fill="none" stroke="${coral}" stroke-width="22">
    ${Array.from({length: 10}, (_, i) => `<path d="M-200 ${388 + i * 34}h1040a${340 - i * 34} ${340 - i * 34} 0 1 1 0 ${680 - i * 68}H-200"/>`).join('')}
  </g>
</svg>`);
const ice = art('Glacier', `<svg width="1080" height="1080" xmlns="http://www.w3.org/2000/svg">
  <path fill="#b8d7ff" d="m0 826 372-291 69 42 383-386 53 92 53 34 150 177v586H0Z"/>
  <path fill="#fff" d="m0 826 372-291-31 82-180 140Zm441-249 383-386-79 207-76 54-30 66-288 137Zm639-83L930 317l83 161-46 10 113 112Z"/>
  <path fill="#132874" d="m0 986 237-153 44 37 188-185 161-81 45-77 131-66 26 104 84 90 35-36 129 151v310H0Z"/>
  <path fill="${blue}" d="m806 461-90 170-105 78 49-10-189 205 192-128L513 977l311-265-25 6Zm145 158-31 136-97 118 215-150Z"/>
</svg>`);

export const brandAssets = [
  { name: 'Northline mark', src: mark, width: 180, height: 100 },
  hills, tracks, ice,
];

function campaign(id, name, headline, detail, background, color, illustration) {
  return {
    id, name,
    design: {
      schemaVersion: 5, width: 1080, height: 1080,
      pages: [{
        id, background,
        children: [
          { id: 'art', type: 'image', name: illustration.name, src: illustration.src,
            x: 0, y: 0, width: 1080, height: 1080 },
          { id: 'brand', type: 'text', name: 'Brand', text: 'NORTHLINE', fontFamily: 'Arial',
            align: 'left', x: 64, y: 56, width: 400, height: 44, textOverflow: 'fit', fontSize: 34, fontWeight: 'bold', fill: color },
          { id: 'edition', type: 'text', name: 'Edition', text: detail, fontFamily: 'Arial',
            x: 446, y: 60, width: 570, height: 36, textOverflow: 'fit', align: 'right', fontSize: 27, fill: color },
          { id: 'title', type: 'text', name: 'Headline', text: headline, fontFamily: 'Arial',
            align: 'left', x: 56, y: 145, width: 970, height: 235, textOverflow: 'fit',
            fontSize: 115, lineHeight: 0.96, fontWeight: 'bold', fill: color },
        ],
      }],
    },
  };
}

export const campaigns = [
  campaign('ridge', 'Ridgeline', 'Take the\nhigh route.', 'TRAIL SERIES     /     01', paper, ink, hills),
  campaign('night', 'Night run', 'Night run', 'RUN CLUB     /     FRIDAY  8 PM', '#301733', paper, tracks),
  campaign('ice', 'Field notes', 'Field\nnotes.', 'ALPINE JOURNAL     /     06', blue, paper, ice),
];

export function blankProject() {
  const id = crypto.randomUUID();
  return {
    id, name: 'Untitled project',
    design: { schemaVersion: 5, width: 1080, height: 1080, pages: [{ id, children: [] }] },
  };
}
