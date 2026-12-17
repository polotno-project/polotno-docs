import React from 'react';
import { observer } from 'mobx-react-lite';
import { Images, Upload } from 'lucide-react';
import { SectionTab } from 'polotno/side-panel';
import { Button } from 'polotno/primitives';
import { localFileToURL } from 'polotno/utils/file';
import { brandAssets, palette } from './campaigns';
import { listUploads, saveUpload } from './storage';

function addAsset(store, asset) {
  const page = store.activePage;
  const scale = 0.48 * Math.min(page.computedWidth / asset.width, page.computedHeight / asset.height);
  const width = asset.width * scale;
  const height = asset.height * scale;
  const element = page.addElement({
    type: 'image', name: asset.name, src: asset.src, width, height,
    x: (page.computedWidth - width) / 2, y: (page.computedHeight - height) / 2,
  });
  store.selectElements([element.id]);
  if (window.innerWidth < 720) store.openSidePanel('');
}

const Assets = observer(({ store }) => {
  const file = React.useRef(null);
  const [uploads, setUploads] = React.useState([]);
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(true);
  React.useEffect(() => {
    listUploads().then(setUploads).catch((err) => {
      console.error(err);
      setError('Could not load uploads. Reopen this panel to try again.');
    }).finally(() => setBusy(false));
  }, []);

  async function upload(image) {
    if (!image) return;
    setError('');
    setBusy(true);
    try {
      const preview = new Image();
      preview.src = await localFileToURL(image);
      await preview.decode();
      const asset = { src: preview.src, name: image.name, width: preview.naturalWidth, height: preview.naturalHeight };
      await saveUpload(asset);
      setUploads((items) => [asset, ...items]);
    } catch (err) {
      if (err.name === 'EncodingError') {
        setError('Could not open this image. Choose a PNG, JPEG or WebP file.');
      } else {
        console.error(err);
        setError('Could not save this image. Check the available space in your browser.');
      }
    } finally {
      setBusy(false);
    }
  }

  const selected = store.selectedElements[0];
  const canFill = selected && ['text', 'figure'].includes(selected.type) && selected.styleEditable;
  const target = !selected ? 'page background' : canFill ? selected.type : null;
  return (
    <div style={{ height: '100%', overflow: 'auto', padding: 16 }}>
      <h2 style={{ margin: '0 0 16px', fontSize: 19 }}>Northline assets</h2>
      <Button style={{ width: '100%' }} disabled={busy} onClick={() => file.current.click()}>
        <Upload />Upload image
      </Button>
      <input hidden ref={file} type="file" accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          upload(event.target.files[0]);
          event.target.value = '';
        }} />
      <p style={{ margin: '8px 0 20px', fontSize: 12 }}>Available to every project in this browser.</p>
      {error && <p role="alert">{error}</p>}
      <strong>Brand colors</strong>
      <div style={{ display: 'flex', margin: '8px 0', gap: 4 }}>
        {palette.map((color) => (
          <Button key={color} aria-label={color} title={color} variant="outline" disabled={!target}
            style={{ background: color, flex: 1, padding: 0 }}
            onClick={() => selected ? selected.set({ fill: color }) : store.activePage.set({ background: color })} />
        ))}
      </div>
      <p style={{ fontSize: 12, margin: '0 0 20px' }}>
        {target ? `Apply to ${target}` : 'Select text, a shape or the page to apply a color.'}
      </p>
      <strong>Images</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 8 }}>
        {[...uploads, ...brandAssets].map((asset, i) => (
          <Button key={i} variant="outline" aria-label={'Add ' + asset.name} title={'Add ' + asset.name}
            onClick={() => addAsset(store, asset)}
            style={{ padding: 6, flexDirection: 'column', height: 'auto', fontSize: 12 }}>
            <img src={asset.src} alt="" style={{ width: '100%', height: 80, objectFit: 'contain', background: 'var(--muted)' }} />
            <span style={{ width: '100%', textOverflow: 'ellipsis', overflow: 'hidden' }}>{asset.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
});

export const AssetsSection = {
  name: 'assets',
  Tab: (props) => <SectionTab name="Assets" {...props}><Images /></SectionTab>,
  Panel: Assets,
};
