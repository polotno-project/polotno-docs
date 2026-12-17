// The illustration extends 16 units past the 800 × 1000 trim on every edge.
// Keeping the art vector lets one composition serve both physical sizes.
export const palettes = [
  { name: 'Riviera', sky: '#ffe7b9', sun: '#ff5d32', light: '#fff7dc', cliff: '#ec9363', sea: '#16adae', bay: '#076ba1', ink: '#072e4e' },
  { name: 'Dusk', sky: '#ffc4ad', sun: '#ed4053', light: '#ffebc7', cliff: '#cc6971', sea: '#9984bc', bay: '#48559b', ink: '#322154' },
  { name: 'Lagoon', sky: '#c9e9e1', sun: '#f6aa25', light: '#fff6dc', cliff: '#e3a85c', sea: '#39bc9f', bay: '#027b77', ink: '#003d45' },
];

export function coast({ sky, sun, light, cliff, sea, bay, ink }) {
  const villas = [
    [702, 350], [749, 362], [654, 396], [605, 429], [718, 420], [780, 395],
    [552, 471], [483, 514], [661, 488], [584, 514], [736, 481], [423, 526],
  ].map(([x, y], i) => `
    <g transform="translate(${x} ${y})">
      <path fill="${i % 4 === 1 ? sky : light}" d="M0 0h44v56H0z"/>
      <path fill="${cliff}" d="M44 0h21v56H44z"/>
      <path fill="${sun}" d="M-4 0l9-9h49l14 9z"/>
      <path fill="${ink}" d="M7 10h7v14H7zM28 10h7v14h-7zM18 33h9v23h-9z"/>
    </g>`).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -16 832 1032" width="832" height="1032">
    <path fill="${sky}" d="M-16-16h832v1032H-16z"/>
    <circle fill="${sun}" cx="236" cy="439" r="121"/>
    <path fill="${light}" d="M-16 397H84l77 8H-16zm93 27h112l-38 6H43zm191 54h112l73 9H219z"/>
    <path fill="${ink}" d="M355 342q32-9 51 10 9-28 52-31-37 14-47 45-23-19-56-24zM448 383q17-7 34 4 9-18 35-17-23 8-33 27-15-12-36-14z"/>
    <path fill="${cliff}" d="M-16 470l89 23 31 31 61 15 43 34H-16zM816 260l-117 42-52 48-66 24-75 78-80 22-88 64-81 26 559 68z"/>
    <path fill="${bay}" d="M-16 516l75 9 40 25 57 17-172 24zM816 282l-94 37-54 62-81 35-26 39-37 4-82 44-63 56-92 15 529 53z"/>
    <path fill="${sea}" d="M-16 562h832v454H-16z"/>
    <path fill="${bay}" d="M-16 562h388l-138 18-250-7zm0 126 155-11-89-6 204-10 145 12-77 14-338 15zm0 114 281-41 327 28-139 20 363-3v210H-16z"/>
    <path fill="${ink}" d="M816 333l-89 13-53 64-34 15-29 31-93 17-59 55-54-2-87 43 311 44 187 47z"/>
    ${villas}
    <path fill="${ink}" d="M816 483l-84 49-94 12-70 28-59-11-71 16-91-5 79 22 102 2 25 19 73 10 50 43 108 1 32 23z"/>
    <path fill="${bay}" d="M816 670l-211-13 83-9-141-19 85-2 99 10 85-33zm-9 37-188-12-79-17 276 7z"/>
    <path fill="${light}" d="M36 589h119l-73 7zm115 23h115l-29 8zm-32 30 94-11 90 7-113 5zm175-52 98-3-42 8zm61 32 88-8 89 9zm139 97 89-7 96 9-83 7zm-317 30 150-14 91 8-113 9zm309 46 125-24 180 10-99 13z"/>
    <g transform="translate(375 535)">
      <path fill="${ink}" d="M49 0h4v167h-4zM-35 166h177l-31 20H-12z"/>
      <path fill="${light}" d="M41 35v121h-72zM60 12q23 56 73 144H60z"/>
      <path fill="${sun}" d="M60 46q16 52 45 103H60z"/>
      <path fill="${bay}" d="M-17 191l121 3-60 12z"/>
    </g>
    <path fill="${ink}" d="M816 712l-115 66-19 43-125 54-80 81-194 60h533z"/>
    <path fill="${sky}" d="M-16 957q108-46 252-42l120 31 165 70H-16z"/>
    <g transform="rotate(-13 170 720)">
      <path stroke="${ink}" stroke-width="12" d="M170 698v315"/>
      <path fill="${sun}" d="M-99 872Q-30 734 170 700q196 27 273 172z"/>
      <path fill="${light}" d="M-55 872Q0 741 170 700 60 761 30 872zm159 0q3-103 66-172 59 75 63 172zm201 0q-20-106-135-172 160 46 220 172z"/>
      <path fill="${ink}" d="M-99 872h542q-21 49-53 0-40 48-85 0-28 51-72 0-65 58-129 0-35 48-74 0-40 51-85 0-29 42-44 0z"/>
    </g>
    <path fill="${sea}" d="M484 1016Q472 942 520 883q13 69-1 100 7-113 104-180-6 81-69 145 83-99 153-87-38 54-113 102 81-46 169-18-88 22-123 71z"/>
    <path fill="${ink}" d="M548 1016q43-81 158-120l-99 94 92-28-50 54z"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
