import React from 'react';
import { observer } from 'mobx-react-lite';
import { SectionTab, type Section } from 'polotno/side-panel';
import type { StoreType } from 'polotno/model/store';
import QRCode from 'qrcode';
import * as svg from 'polotno/utils/svg';
import { Button, Input } from 'polotno/primitives';

// create svg image for QR code for input text
export async function getQR(text: string) {
  const markup = await QRCode.toString(text || 'no-data', {
    type: 'svg',
    color: { dark: '#00F', light: '#0000' },
  });
  return svg.svgToURL(markup);
}

// a QR code for a web address, an email or a phone number links to it too,
// so it is clickable in PDF, HTML and email exports. Exports drop any other
// link target, so other content gets none
export function getQRLink(text: string) {
  try {
    const { protocol } = new URL(text);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(protocol) ? text : undefined;
  } catch {
    return undefined;
  }
}

// define the new custom section
export const QrSection: Section = {
  name: 'qr',
  Tab: (props) => (
    <SectionTab name="Qr" {...props}>
      <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 18 18" fill="currentColor">
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="1" y="1" width="6" height="6" rx="1" />
          <rect x="11" y="1" width="6" height="6" rx="1" />
          <rect x="1" y="11" width="6" height="6" rx="1" />
        </g>
        <path d="M3 3h2v2H3zM13 3h2v2h-2zM3 13h2v2H3zM10 10h4v2h-2v2h-2zM16 10h2v4h-2zM14 14h2v2h-2zM10 16h4v2h-4zM16 16h2v2h-2z" />
      </svg>
    </SectionTab>
  ),
  // we need observer to update component automatically on any store changes
  Panel: observer(({ store }: { store: StoreType }) => {
    const selected = store.selectedElements[0];
    const qr = selected?.type === 'svg' && selected.name === 'qr' ? selected : null;
    const savedValue = qr?.custom?.value ?? '';
    const [value, setValue] = React.useState<string>(savedValue);
    const [error, setError] = React.useState('');

    // Older codes may have only an SVG. Selecting one must never regenerate it.
    React.useEffect(() => {
      setValue(savedValue);
      setError('');
    }, [qr, savedValue]);

    async function apply(text: string) {
      let src: string;
      try {
        src = await getQR(text);
      } catch {
        setError('Could not generate a QR code. Try shorter text.');
        return;
      }

      if (qr && store.selectedElements[0] !== qr) return;
      const data = { src, href: getQRLink(text), custom: { ...qr?.custom, value: text } };
      if (qr) {
        qr.set(data);
      } else {
        store.activePage?.addElement({
          type: 'svg',
          name: 'qr',
          x: 50,
          y: 50,
          width: 200,
          height: 200,
          ...data,
        });
      }
    }

    return (
      <div>
        <p>{qr ? 'Edit selected QR code' : 'Create a QR code'}</p>
        <Input
          onChange={(e) => {
            const text = e.target.value;
            setValue(text);
            setError('');
            if (qr) void apply(text);
          }}
          placeholder="Type qr code content"
          value={value}
          style={{ width: '100%' }}
        />
        {error && <p role="alert">{error}</p>}
        <div style={{ paddingTop: '20px' }}>
          {qr ? (
            <Button onClick={() => store.selectElements([])}>Cancel</Button>
          ) : (
            <Button disabled={!store.activePage} onClick={() => apply(value)}>
              Add new QR code
            </Button>
          )}
        </div>
      </div>
    );
  }),
};
