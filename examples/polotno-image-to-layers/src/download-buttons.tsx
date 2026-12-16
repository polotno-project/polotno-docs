import React from 'react';
import { Button } from 'polotno/primitives';
import type { StoreType } from 'polotno/model/store';
import type { DesignInput } from '@polotno/pdf-export';
import { POLOTNO_KEY } from './key';

// The store types its arrays as readonly. Both exporters accept the serialized design.
const designOf = (store: StoreType) => store.toJSON() as DesignInput;

// Each exporter loads on its first use.
const FORMATS: { label: string; run: (store: StoreType) => Promise<unknown> }[] = [
  { label: 'PNG', run: (store) => store.saveAsImage({ fileName: 'design.png' }) },
  {
    label: 'PDF',
    run: async (store) => {
      const { jsonToPDF } = await import('@polotno/pdf-export');
      await jsonToPDF(designOf(store), 'design.pdf', { key: POLOTNO_KEY });
    },
  },
  {
    label: 'PowerPoint',
    run: async (store) => {
      const { jsonToPPTX } = await import('@polotno/pptx-export');
      await jsonToPPTX(designOf(store), 'design.pptx', { key: POLOTNO_KEY });
    },
  },
];

export const DownloadButtons = ({ store, disabled }: { store: StoreType; disabled: boolean }) => {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const download = async ({ label, run }: (typeof FORMATS)[number]) => {
    setBusy(true);
    setError(null);
    try {
      await run(store);
    } catch (err) {
      setError(`Couldn’t export to ${label}. Try again or choose another format.`);
      window.reportError(err);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
      {FORMATS.map((format) => (
        <Button key={format.label} variant="outline" disabled={disabled || busy} onClick={() => download(format)}>
          {format.label}
        </Button>
      ))}
      {error && <div role="alert" style={{ gridColumn: '1 / -1', color: 'var(--destructive)' }}>{error}</div>}
    </div>
  );
};
