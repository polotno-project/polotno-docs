import React from 'react';
import { ArrowLeft, Download, Eye } from 'lucide-react';
import { PolotnoContainer, SidePanelWrap, WorkspaceWrap } from 'polotno';
import { createStore } from 'polotno/model/store';
import { Button, Input } from 'polotno/primitives';
import { SidePanel, TextSection, ElementsSection, LayersSection, SizeSection } from 'polotno/side-panel';
import { Toolbar } from 'polotno/toolbar/toolbar';
import { Workspace } from 'polotno/canvas/workspace';
import { ZoomButtons } from 'polotno/toolbar/zoom-buttons';
import { AssetsSection } from './assets';
import { key, saveProject } from './storage';
import { mark } from './campaigns';

const sections = [AssetsSection, TextSection, ElementsSection, LayersSection, SizeSection];
const noop = () => {};

export function Editor({ project, canEdit, back, account }) {
  const [store] = React.useState(() => {
    const editor = createStore({ key });
    editor.loadJSON(project.design);
    editor.setRole(canEdit ? 'user' : 'viewer');
    return editor;
  });
  const [draft, setDraft] = React.useState(project);
  const [saved, setSaved] = React.useState(project);
  const [failed, setFailed] = React.useState(null);
  const [downloading, setDownloading] = React.useState(false);
  const [downloadError, setDownloadError] = React.useState(false);
  const title = draft.name.trim() || 'Untitled project';
  const saving = draft !== saved && draft !== failed;
  const status = saving ? 'Saving…' : draft === failed ? 'Save failed' : 'Saved locally';

  React.useEffect(() => {
    if (!canEdit) return;
    return store.on('change', (design) => setDraft((prev) => ({ ...prev, design })));
  }, [store, canEdit]);

  // Coalesce rapid changes from dragging. An older write completing cannot
  // mark the current draft saved because every edit creates a new snapshot.
  React.useEffect(() => {
    if (!canEdit || !saving) return;
    const save = async () => {
      try {
        await saveProject({ ...draft, name: title });
        setSaved(draft);
      } catch (err) {
        console.error(err);
        setFailed(draft);
      }
    };
    const timer = setTimeout(save, 160);
    window.addEventListener('pagehide', save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', save);
    };
  }, [draft, title, canEdit, saving]);

  function rename(name) {
    setDraft((prev) => ({ ...prev, name }));
  }

  async function download() {
    setDownloading(true);
    setDownloadError(false);
    try {
      await store.waitLoading();
      await store.saveAsImage({ fileName: title + '.png', pageId: store.activePage.id });
    } catch (err) {
      console.error(err);
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main style={{ height: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="bar">
        <img className="wide" src={mark} alt="Northline" width="33" />
        <Button variant="ghost" aria-label="Projects" disabled={saving} onClick={back}>
          <ArrowLeft /><span className="wide">Projects</span>
        </Button>
        {canEdit ? (
          <Input aria-label="Project name" maxLength={80} value={draft.name} style={{ maxWidth: 265, minWidth: 0 }}
            onChange={(e) => rename(e.target.value)} onBlur={() => { if (title !== draft.name) rename(title); }}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
        ) : <strong style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{title}</strong>}
        <span role="status" style={{ color: 'var(--muted-foreground)', fontSize: 13, whiteSpace: 'nowrap' }}>
          {canEdit ? status : <><Eye size={14} /> View only</>}
        </span>
        <Button style={{ marginLeft: 'auto' }} aria-label="Download PNG" disabled={downloading} onClick={download}>
          <Download /><span className="wide">{downloading ? 'Preparing…' : 'Download'}</span> PNG
        </Button>
        {account(saving)}
      </header>
      {status === 'Save failed' && <p role="alert">Could not save locally. Check browser space before leaving. <Button onClick={() => setFailed(null)}>Retry</Button></p>}
      {downloadError && <p role="alert">Could not export the design. Check your images and try again.</p>}
      <PolotnoContainer style={{ flex: 1, minHeight: 0 }}>
        {canEdit && (
          <SidePanelWrap>
            <SidePanel store={store} sections={sections} defaultSection={window.innerWidth < 850 ? '' : 'assets'} />
          </SidePanelWrap>
        )}
        <WorkspaceWrap>
          {canEdit && <Toolbar store={store} downloadButtonEnabled={false} />}
          <Workspace store={store} pageControlsEnabled={false} backgroundColor="#eef0ef"
            highlighterStyle={{ stroke: '#22634f' }}
            transformerStyle={{ anchorStroke: '#22634f', borderStroke: '#22634f' }}
            onKeyDown={canEdit ? undefined : noop} onPaste={canEdit ? undefined : noop} />
          <ZoomButtons store={store} />
        </WorkspaceWrap>
      </PolotnoContainer>
    </main>
  );
}
