import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { observer } from 'mobx-react-lite';
import { ArrowRight, Check, Download, FileJson, Image, PencilRuler, Plus, ShoppingBag } from 'lucide-react';
import { PolotnoContainer, WorkspaceWrap } from 'polotno';
import { Workspace } from 'polotno/canvas/workspace';
import { setGoogleFonts } from 'polotno/config';
import { createStore } from 'polotno/model/store';
import { Toolbar } from 'polotno/toolbar/toolbar';
import { Button, Input } from 'polotno/primitives';
import 'polotno/ui.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-serif-display/latin-400.css';
import './styles.css';
import { addField, fieldsOf, inks, key, original, renderArtwork } from './template';
import tote from './tote.svg';

setGoogleFonts([]);
const store = createStore({ key, showCredit: true });
store.loadJSON(original);

// These actions require a side panel, which the merchant view doesn't mount.
const controls = { TextFilters: () => null, SvgFilters: () => null, TextAiWrite: () => null };

function defaults(template) {
  return Object.fromEntries(fieldsOf(template).map((field) => [
    field.name, field.value ?? field.default ?? '',
  ]));
}

function saveOrder(template, values) {
  const order = { product: 'wildflower-tote', side: 'front', values, template };
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(order, null, 2)], { type: 'application/json' }));
  link.download = 'wildflower-order.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function Product({ src }) {
  const [print, setPrint] = useState(false);
  return (
    <section className="product" aria-label="Product preview">
      <div className="stage">
        <div className={print ? 'artwork' : 'tote'}>
          {!print && <img src={tote} alt="Natural canvas tote" />}
          {src && <img className="print" src={src} alt="Personalized print artwork" />}
        </div>
      </div>
      <div className="switcher">
        <Button variant="ghost" aria-pressed={!print} onClick={() => setPrint(false)}><ShoppingBag />Tote</Button>
        <Button variant="ghost" aria-pressed={print} onClick={() => setPrint(true)}><Image />Artwork</Button>
      </div>
    </section>
  );
}

function Field({ field, value, onChange }) {
  const label = field.label || field.name;
  if (field.type === 'color') {
    const color = Object.keys(inks).find((name) => inks[name] === value);
    return (
      <div role="group" aria-label={label} className="field">
        <div>{label} <span className="hint">· {color}</span></div>
        <div className="swatches">
          {Object.entries(inks).map(([name, ink]) => (
            <button key={ink} aria-label={name} title={name} aria-pressed={ink === value}
              style={{ background: ink }} onClick={() => onChange(ink)}>
              {ink === value && <Check size={18} />}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <label className="field">{label}
      <Input value={value} maxLength={32} required={field.required}
        onChange={(event) => onChange(event.target.value)} />
      {field.required && !value.trim() && <span role="alert">Enter a value to download.</span>}
    </label>
  );
}

function Shop({ template, values, onChange }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const fields = fieldsOf(template);
  const ready = preview?.values === values && !fields.some((field) => field.required && !values[field.name].trim());

  // Keep the previous print visible while typing. Only the latest render can
  // replace it, and the download points at that exact PNG.
  useEffect(() => {
    let active = true;
    setError('');
    const timer = setTimeout(async () => {
      try {
        const blob = await renderArtwork(template, values);
        if (active) setPreview({ src: URL.createObjectURL(blob), values });
      } catch (cause) {
        console.error('Print render failed', cause);
        if (active) setError('Could not render this print. Check the artwork and fonts in Merchant.');
      }
    }, 140);
    return () => { active = false; clearTimeout(timer); };
  }, [template, values]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.src);
  }, [preview]);

  return (
    <main className="shop">
      <Product src={error ? null : preview?.src} />
      <section className="details">
        <div className="options">
          <div>
            <div className="eyebrow">Natural canvas</div>
            <h1>Wildflower tote</h1>
            <p>Personalize the print on the front of your bag.</p>
          </div>
          {fields.map((field) => (
            <Field key={field.name} field={field} value={values[field.name]}
              onChange={(value) => onChange({ ...values, [field.name]: value })} />
          ))}
          <div className="downloads">
            <Button size="lg" disabled={!ready} onClick={() => {
              const link = document.createElement('a');
              link.href = preview.src;
              link.download = 'wildflower-print.png';
              link.click();
            }}><Download />Download print PNG</Button>
            <Button size="lg" variant="outline" disabled={!ready} onClick={() => saveOrder(template, values)}>
              <FileJson />Download order JSON
            </Button>
            {error ? <span role="alert">{error}</span> : <small>Transparent PNG · 2400 × 2400 px · Artwork only</small>}
          </div>
        </div>
      </section>
    </main>
  );
}

const Merchant = observer(({ publish }) => {
  const fields = fieldsOf(store);
  const hasYear = fields.some((field) => field.name === 'year');
  const [label, setLabel] = useState(hasYear ? '' : 'Year');
  const [sample, setSample] = useState(hasYear ? '' : 'Est. 2026');
  const [error, setError] = useState('');

  function publishTemplate() {
    const snapshot = store.toJSON();
    const active = fieldsOf(snapshot);
    if (snapshot.pages.length !== 1) return setError('Keep one print page for the front of the tote.');
    if (!active.length) return setError('Add a shopper field before publishing.');
    if (active.some((field) => field.name.includes('.'))) return setError('Use simple field names without dots.');
    // Omit unused required entries after the merchant deletes a field.
    snapshot.variables = snapshot.variables.filter(({ name }) => active.some((field) => field.name === name));
    publish(snapshot);
  }

  return (
    <main className="merchant">
      <section className="editor">
        <PolotnoContainer style={{ width: '100%', height: '100%' }}>
          <WorkspaceWrap>
            <Toolbar store={store} components={controls} />
            <Workspace store={store} components={controls} backgroundColor="#e8ebe4" pageControlsEnabled={false}
              paddingX={26} paddingY={26} renderOnlyActivePage />
          </WorkspaceWrap>
        </PolotnoContainer>
      </section>
      <section className="details">
        <div className="options">
          <div>
            <div className="eyebrow">Merchant</div>
            <h1>Shopper fields</h1>
            <p>Move or style the artwork on the canvas. Select a field below to find it in the design.</p>
          </div>
          <div className="field-list">
            {fields.map((field) => (
              <Button key={field.name} variant="ghost"
                onClick={() => store.selectElements(field.usages.map((usage) => usage.elementId))}>
                {field.label || field.name}
                {field.type === 'color' ? <span className="dot" style={{ background: field.value }} />
                  : <span>{field.value}</span>}
              </Button>
            ))}
          </div>
          <form onSubmit={(event) => {
            event.preventDefault();
            addField(store, label.trim(), sample.trim());
            setLabel('');
            setSample('');
            setError('');
          }}>
            <label className="field">New field label
              <Input value={label} maxLength={28} onChange={(event) => setLabel(event.target.value)} />
            </label>
            <label className="field">Sample text
              <Input value={sample} maxLength={32} onChange={(event) => setSample(event.target.value)} />
            </label>
            <Button type="submit" variant="outline" disabled={!label.trim() || !sample.trim()}><Plus />Add field</Button>
          </form>
          <div className="downloads">
            <Button size="lg" onClick={publishTemplate}>Publish template<ArrowRight /></Button>
            <small>Updates the shopper view in this tab.</small>
            {error && <span role="alert">{error}</span>}
          </div>
        </div>
      </section>
    </main>
  );
});

function App() {
  const [editing, setEditing] = useState(false);
  const [template, setTemplate] = useState(original);
  const [values, setValues] = useState(() => defaults(original));
  return (
    <>
      <header className="masthead">
        <div className="brand">
          <svg width="32" height="32" viewBox="-20 -20 40 40" fill="#eb552f" aria-hidden="true">
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <ellipse key={angle} transform={'rotate(' + angle + ')'} cy="-10" rx="6.4" ry="10" />
            ))}
            <circle r="5.5" fill="#ffe1a6" />
          </svg>
          Petal Supply
        </div>
        <nav className="switcher" aria-label="View as">
          <Button variant="ghost" aria-pressed={!editing} onClick={() => setEditing(false)}><ShoppingBag />Shopper</Button>
          <Button variant="ghost" aria-pressed={editing} onClick={() => setEditing(true)}><PencilRuler />Merchant</Button>
        </nav>
      </header>
      {editing ? <Merchant publish={(snapshot) => {
        setTemplate(snapshot);
        setValues(defaults(snapshot));
        setEditing(false);
      }} /> : <Shop template={template} values={values} onChange={setValues} />}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
