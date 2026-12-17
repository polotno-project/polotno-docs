import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { observer } from 'mobx-react-lite';
import { Building2, Check, Download, RectangleVertical, Square, Type } from 'lucide-react';
import { PolotnoContainer, WorkspaceWrap } from 'polotno';
import { Workspace } from 'polotno/canvas/workspace';
import { createStore } from 'polotno/model/store';
import { Toolbar } from 'polotno/toolbar/toolbar';
import { Button, Input } from 'polotno/primitives';
import 'polotno/ui.css';
import './styles.css';
import { colors, exportCampaign, KEY, listings, missingField, template } from './campaign';

const store = createStore({ key: KEY, showCredit: true });
store.loadJSON(template);
store.selectPage('post');

const controls = {
  // Unlocking a field would allow one listing's text to replace its CRM token.
  Lock: () => null,
  ContextMenu: () => null,
  // Both actions require a side panel, which this editor doesn't mount.
  TextFilters: () => null,
  TextAiWrite: () => null,
};

// Use the editor's own undo history for edits to shared campaign fields.
function updateFields(changes) {
  store.setVariables(store.variables.map((field) => ({
    ...field, value: changes[field.name] ?? field.value,
  })));
}

function switchFormat(id) {
  store.selectElements([]);
  store.selectPage(id);
}

function addText() {
  const label = store.activePage.addElement({
    type: 'text', x: 110, y: 200, width: 650, text: 'By appointment',
    fontFamily: 'DM Sans', fontSize: 46, fill: '#ffffff',
    backgroundEnabled: true, backgroundColor: '#151e1c',
  });
  store.selectElements([label.id]);
}

const Campaign = observer(() => {
  const [selected, setSelected] = useState(listings);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const values = Object.fromEntries(store.variables.map(({ name, value }) => [name, value]));
  const page = store.activePage;
  const count = selected.length * store.pages.length;

  async function download() {
    setError('');
    try {
      const snapshot = store.toJSON();
      const missing = missingField(snapshot);
      if (missing) {
        setError(`No listing data for “${missing}”. Remove that field or replace it with a listing variable.`);
        return;
      }
      const blob = await exportCampaign(snapshot, values, selected, setProgress);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'coast-campaign.zip';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch (err) {
      console.error(err);
      setError('Export failed. Check that photos and fonts loaded, then retry.');
    } finally {
      setProgress(0);
    }
  }

  return (
    <>
      <header>
        <Building2 size={23} />
        <strong>Coast Realty</strong>
        <span className="breadcrumb">/　Listing campaigns</span>
        <Button onClick={download} disabled={!!progress || !count || !values.headline.trim()} style={{ marginLeft: 'auto' }}>
          <Download size={16} />
          {progress ? 'Rendering ' + progress + ' of ' + count : 'Download ' + count + ' PNGs'}
        </Button>
      </header>
      {error && <div role="alert">{error}</div>}
      <main>
        <aside>
          <h1>Social campaign</h1>
          <p>Preview a listing by clicking its photo. Tick the listings to include in your ZIP.</p>
          <h2>Listings <span>{selected.length} of {listings.length}</span></h2>
          {listings.map((home) => (
            <div className="listing" key={home.id}>
              <input type="checkbox" disabled={!!progress} checked={selected.includes(home)} aria-label={'Include ' + home.address}
                onChange={(event) => setSelected(event.target.checked
                  ? [...selected, home] : selected.filter((item) => item !== home))} />
              <button aria-label={'Preview ' + home.address} aria-pressed={values.id === home.id}
                onClick={() => updateFields(home)}>
                <img src={home.photo} alt="" />
                <span>{home.address}<small>{home.price}</small></span>
              </button>
            </div>
          ))}
          <h2>Both formats</h2>
          <label htmlFor="headline">Campaign headline</label>
          <Input id="headline" value={values.headline} maxLength={36}
            onChange={(event) => updateFields({ headline: event.target.value })} />
          {!values.headline.trim() && <small role="alert">Enter a headline to export.</small>}
          <div className="colors">
            Brand color
            {Object.entries(colors).map(([name, color]) => (
              <button key={name} aria-label={name} aria-pressed={values.brand === color}
                onClick={() => updateFields({ brand: color })} style={{ background: color }}>
                {values.brand === color && <Check size={16} />}
              </button>
            ))}
          </div>
          <p>Move or style text on the canvas. Layout changes apply to every listing in that format.</p>
        </aside>
        <section>
          <div className="formats">
            <Button variant={page.id === 'post' ? 'secondary' : 'ghost'} size="sm" aria-pressed={page.id === 'post'} onClick={() => switchFormat('post')}>
              <Square size={15} />Post
            </Button>
            <Button variant={page.id === 'story' ? 'secondary' : 'ghost'} size="sm" aria-pressed={page.id === 'story'} onClick={() => switchFormat('story')}>
              <RectangleVertical size={15} />Story
            </Button>
            <span>{page.computedWidth} × {page.computedHeight}</span>
            <Button size="sm" variant="outline" style={{ marginLeft: 'auto' }} onClick={addText}><Type size={15} />Add text</Button>
          </div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <PolotnoContainer style={{ width: '100%', height: '100%' }}>
              <WorkspaceWrap>
                <Toolbar store={store} components={controls} />
                <Workspace store={store} components={controls} backgroundColor="#e9edea" renderOnlyActivePage pageControlsEnabled={false} paddingX={25} paddingY={25} />
              </WorkspaceWrap>
            </PolotnoContainer>
          </div>
        </section>
      </main>
    </>
  );
});

createRoot(document.getElementById('root')).render(<Campaign />);
