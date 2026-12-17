import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { observer } from 'mobx-react-lite';
import { Check, Download, Frame, Pencil, Sun } from 'lucide-react';
import { PolotnoContainer } from 'polotno';
import { Workspace } from 'polotno/canvas/workspace';
import { Button, Input, Switch } from 'polotno/primitives';
import { escapeText, removeTags } from '@polotno/schema/text';
import 'polotno/ui.css';
import 'polotno/themes/carbon.css';

import { palettes } from './coast';
import { store, destination, caption, sizes, setPalette, setSize, validate, downloadPrint } from './poster';

const muted = { fontSize: 13, color: 'var(--muted-foreground)', lineHeight: 1.45 };
const row = { display: 'flex', alignItems: 'center', gap: 8 };
const group = { display: 'grid', gap: 7, fontSize: 14, fontWeight: 500 };
const rule = '1px solid var(--border)';
// The customer can change the words, but the print layout is fixed.
const components = { Tooltip: () => null, ContextMenu: () => null };

function Choice({ selected, children, ...props }) {
  return (
    <Button variant="outline" aria-pressed={selected}
      style={{ height: 'auto', minHeight: 40, padding: 6, flex: 1, gap: 5,
        borderColor: selected ? 'var(--foreground)' : 'var(--border)',
        boxShadow: selected ? 'inset 0 0 0 1px var(--foreground)' : 'none' }}
      {...props}>
      {children}
    </Button>
  );
}

function FramedPrint({ src, title, width }) {
  // A half-inch moulding in both sizes. The preview image stops at the trim.
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center',
      containerType: 'size' }}>
      {src ? (
        <div style={{ width: 'min(80cqw, 66cqh)', padding: `calc(min(80cqw, 66cqh) * ${0.5 / width})`,
          boxSizing: 'content-box', background: 'repeating-linear-gradient(93deg,#c09973,#d8af87 2px,#caa27c 5px,#d2aa85 7px)',
          boxShadow: 'inset 0 0 0 1px #64381155, 3px 4px 0 #987457, 4px 7px 9px #331c0759, 12px 20px 36px #33231444' }}>
          <img alt={`Framed poster of ${title}`} src={src} style={{ display: 'block', width: '100%', boxShadow: '0 0 3px 2px #623a1c99' }} />
        </div>
      ) : <span role="status">Preparing preview…</span>}
    </div>
  );
}

const PrintShop = observer(() => {
  const [preview, showPreview] = useState(false);
  const [proof, setProof] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [issue, setIssue] = useState(null);
  const title = destination.text;
  const subtitle = caption.text;
  const ink = destination.fill;
  const width = store.width / store.dpi;

  useEffect(() => {
    let current = true;
    setIssue(null);
    setError('');
    validate().then((problem) => {
      if (current) setIssue(problem);
    }).catch((cause) => {
      console.error('Poster check failed', cause);
      if (current) setIssue('Could not check the type. Reload the page and try again.');
    });
    return () => { current = false; };
  }, [title, subtitle]);

  useEffect(() => {
    if (!preview) return;
    let current = true;
    setProof('');
    // An older render must never replace the most recent edit.
    const timer = setTimeout(async () => {
      try {
        await store.waitLoading();
        const src = await store.toDataURL({ pixelRatio: 0.5, includeBleed: false });
        if (current) setProof(src);
      } catch (cause) {
        console.error('Preview failed', cause);
        if (current) {
          showPreview(false);
          setError('Could not prepare the framed preview. Try again.');
        }
      }
    }, 150);
    return () => { current = false; clearTimeout(timer); };
  }, [preview, title, subtitle, ink]);

  async function download() {
    setBusy(true);
    setError('');
    try {
      await downloadPrint();
    } catch (cause) {
      console.error('PDF export failed', cause);
      setError('Could not create the PDF. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <PolotnoContainer role="main" style={{ height: '100dvh', display: 'grid',
      gridTemplateColumns: 'var(--shop-columns)', gridTemplateRows: 'var(--shop-rows)', color: 'var(--foreground)' }}>
      <section inert={busy} aria-label="Poster proof" style={{ display: 'grid', gridTemplateRows: 'auto 1fr auto',
        minHeight: 0, minWidth: 0, background: preview
          ? 'linear-gradient(122deg, #f0ebe0 15%, #ded7ca 48%, #eee9de 50%, #d4cdc0 100%)'
          : '#efece6' }}>
        <div style={{ ...row, gap: 0, justifyContent: 'center', paddingTop: 'var(--shop-gap)' }}>
          <Button variant={preview ? 'outline' : 'default'} aria-pressed={!preview} onClick={() => showPreview(false)}>
            <Pencil /> Design
          </Button>
          <Button variant={preview ? 'default' : 'outline'} aria-pressed={preview} onClick={() => showPreview(true)}>
            <Frame /> Framed preview
          </Button>
        </div>
        <div style={{ position: 'relative', minHeight: 0, minWidth: 0 }}>
          <div inert={preview} style={{ position: 'absolute', inset: 0, visibility: preview ? 'hidden' : 'visible' }}>
            <Workspace store={store} backgroundColor="#efece6" paddingX={18} paddingY={22}
              components={components} pageControlsEnabled={false} altCloneEnabled={false}
              onKeyDown={() => {}} onPaste={() => {}} />
          </div>
          {preview && <FramedPrint src={proof} title={removeTags(title)} width={width} />}
        </div>
        <div style={{ ...row, ...muted, justifyContent: 'center', paddingBottom: 'var(--shop-gap)', minHeight: 24 }}>
          {preview ? 'Oak frame for preview only' : (
            <label style={{ ...row, cursor: 'pointer' }}>
              <Switch checked={store.bleedVisible} onCheckedChange={(value) => store.toggleBleed(value)} />
              Show ⅛ in bleed
            </label>
          )}
        </div>
      </section>
      <section aria-label="Print options" style={{ minWidth: 0, overflowY: 'auto', borderLeft: rule, padding: 'var(--shop-padding)' }}>
        <div inert={busy} style={{ display: 'grid', gap: 'var(--shop-gap)' }}>
          <header>
            <div style={{ ...row, ...muted, letterSpacing: '0.13em', fontSize: 11, fontWeight: 600 }}>
              <Sun size={17} /> COASTAL SERIES
            </div>
            <h1 style={{ fontSize: 26, lineHeight: 1.2, letterSpacing: '-0.03em', margin: '6px 0 0' }}>Travel poster</h1>
          </header>
          <label style={group}>Destination
            <Input value={removeTags(title)} onChange={(event) => destination.set({ text: escapeText(event.target.value) })} />
          </label>
          <label style={group}>Caption
            <Input value={removeTags(subtitle)} onChange={(event) => caption.set({ text: escapeText(event.target.value) })} />
          </label>
          {issue && <div role="alert" style={{ ...muted, color: 'var(--destructive)' }}>{issue}</div>}
          <div style={group}>Color palette
            <div style={row}>
              {palettes.map((p) => (
                <Choice key={p.name} selected={p.ink === ink} onClick={() => setPalette(p)}>
                  <span style={{ ...group, width: '100%', fontSize: 13 }}>
                    <span style={{ display: 'flex', height: 28 }}>
                      {[p.sky, p.sun, p.sea, p.ink].map((color) => <span key={color} style={{ flex: 1, background: color }} />)}
                    </span>
                    {p.name}
                  </span>
                </Choice>
              ))}
            </div>
          </div>
          <div style={group}>Print size
            <div style={row}>
              {sizes.map((size) => (
                <Choice key={size.width} selected={width === size.width} onClick={() => setSize(size)}>
                  {width === size.width && <Check />} {size.width} × {size.height} in
                </Choice>
              ))}
            </div>
          </div>
        </div>
        <div style={{ ...group, borderTop: rule, marginTop: 'var(--shop-gap)', paddingTop: 'var(--shop-gap)' }}>
          <Button size="lg" disabled={issue !== '' || busy} onClick={download}>
            <Download /> {busy ? 'Preparing PDF…' : 'Download print PDF'}
          </Button>
          {error ? (
            <div role="alert" style={{ ...muted, color: 'var(--destructive)' }}>{error}</div>
          ) : <div style={muted}>Vector PDF with ⅛ in bleed on each side.</div>}
        </div>
      </section>
    </PolotnoContainer>
  );
});

createRoot(document.getElementById('root')).render(<PrintShop />);
