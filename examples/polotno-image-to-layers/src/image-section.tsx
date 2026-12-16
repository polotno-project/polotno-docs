import React from 'react';
import { observer } from 'mobx-react-lite';
import { SectionTab } from 'polotno/side-panel';
import { Button, Spinner } from 'polotno/primitives';
import type { StoreType } from 'polotno/model/store';
import { DownloadButtons } from './download-buttons';
import { SAMPLES } from './samples';

// The page takes the image's shape, with this many pixels on its long side.
const PAGE_SIDE = 1600;

/** Start over with one flat image that fills the page. */
export function openImage(store: StoreType, src: string, width: number, height: number) {
  store.loadJSON({
    width,
    height,
    pages: [
      {
        id: 'page',
        children: [{ id: 'image', type: 'image', src, x: 0, y: 0, width, height }],
      },
    ],
  });
  // Selected, so the image toolbar shows its Separate layers button too.
  store.selectElements(['image']);
}

async function openFile(store: StoreType, file: File) {
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  const scale = PAGE_SIDE / Math.max(picture.naturalWidth, picture.naturalHeight);
  openImage(
    store,
    src,
    Math.round(picture.naturalWidth * scale),
    Math.round(picture.naturalHeight * scale),
  );
}

const errors = {
  upload: "Your browser can't open this file. Try a PNG, JPEG or WebP image.",
  limit: 'Demo limit reached. Please try again later.',
  separation: 'Couldn’t separate the layers. Try again or choose a different image.',
  saved: 'Couldn’t open the saved result. Please try again.',
};

const column: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 12 };
const note: React.CSSProperties = {
  margin: 0,
  fontSize: 13,
  lineHeight: 1.5,
  color: 'var(--muted-foreground)',
};

const ImagePanel = observer(({ store }: { store: StoreType }) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<keyof typeof errors | null>(null);

  const elements = store.activePage?.children ?? [];
  const count = elements.length;
  // Only the original image has this ID. Undo restores it, even after a toolbar edit.
  const image = elements.find((el) => el.id === 'image' && el.type === 'image');
  const running = loading || !!image?.pendingEdit;
  const sample = SAMPLES.find((entry) => entry.image === image?.src);

  const pickSample = (index: number) => {
    const { image, width, height } = SAMPLES[index];
    setError(null);
    openImage(store, image, width, height);
  };

  const pickFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      await openFile(store, file);
    } catch {
      setError('upload');
    } finally {
      setLoading(false);
    }
  };

  const separate = async () => {
    if (!image) return;
    setError(null);
    try {
      // One undo step: undo brings the flat image back.
      await store.setTool('separate-layers', { elementId: image.id }).run();
    } catch (err) {
      const failure = err as {
        details?: { reason?: string };
        cause?: { details?: { apiCode?: string } };
      };
      const reason = failure.details?.reason;
      if (reason === 'canceled' || reason === 'stale-result') return;
      const code = failure.cause?.details?.apiCode;
      setError(code === 'rate_limited' ? 'limit' : 'separation');
      if (!code) window.reportError(err);
    }
  };

  const openResult = async () => {
    if (!sample || !image) return;
    setLoading(true);
    try {
      const response = await fetch(sample.result);
      if (!response.ok) throw new Error(`Saved result failed: HTTP ${response.status}`);
      const result = await response.json();
      const current = store.activePage?.children;
      if (current?.length !== 1 || current[0] !== image || image.src !== sample.image) return;
      store.loadJSON(result, { keepHistory: true });
      setError(null);
    } catch (err) {
      setError('saved');
      window.reportError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...column, gap: 20, height: '100%', overflowY: 'auto', paddingTop: 16 }}>
      <div style={column}>
        <strong>1. Choose an image</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {SAMPLES.map(({ name, image }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={image === sample?.image}
              disabled={running}
              onClick={() => pickSample(index)}
              style={{
                padding: 0,
                border: 'none',
                background: 'none',
                cursor: running ? 'default' : 'pointer',
                fontSize: 12,
                color: 'inherit',
              }}
            >
              <img
                src={image}
                alt=""
                style={{
                  display: 'block',
                  width: '100%',
                  aspectRatio: '3 / 4',
                  objectFit: 'contain',
                  background: 'var(--muted)',
                  marginBottom: 4,
                  borderRadius: 6,
                  outline: image === sample?.image ? '2px solid var(--primary)' : 'none',
                  outlineOffset: 1,
                }}
              />
              {name}
            </button>
          ))}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          style={{ display: 'none' }}
          onChange={pickFile}
        />
        <Button variant="outline" disabled={running} onClick={() => inputRef.current?.click()}>
          Upload an image
        </Button>
      </div>

      <div style={column} role="group" aria-label="Separate layers">
        <strong>2. Separate the layers</strong>
        <Button disabled={!image || running} onClick={separate}>
          {running && <Spinner />}
          {loading ? 'Loading…' : image?.pendingEdit ? 'Separating layers…' : 'Separate layers'}
        </Button>
        {error ? (
          <div role="alert" style={column}>
            <p style={{ ...note, color: 'var(--destructive)' }}>{errors[error]}</p>
            {error !== 'upload' && sample && count === 1 && (
              <Button variant="outline" onClick={openResult} disabled={running}>
                Open a saved result for this image
              </Button>
            )}
          </div>
        ) : image && <p style={note}>AI processing takes about a minute.</p>}
      </div>

      <div style={column}>
        <strong>3. Edit and download</strong>
        <p style={note}>
          {count === 0
            ? 'The page is empty. Pick a sample or upload an image to start.'
            : image
              ? 'Separate the layers to edit text, photos and shapes individually. Undo restores the original image.'
              : `This page has ${count} ${count === 1 ? 'element' : 'elements'}. Select an element to edit or move it.`}
        </p>
        <DownloadButtons store={store} disabled={running || count === 0} />
      </div>
    </div>
  );
});

export const ImageSection = {
  name: 'image-to-layers',
  Tab: (props: { onClick: () => void; active: boolean }) => (
    <SectionTab name="Image" {...props}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m12 3 9 5-9 5-9-5 9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5" />
      </svg>
    </SectionTab>
  ),
  Panel: ImagePanel,
};
