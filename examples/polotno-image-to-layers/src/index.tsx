import ReactDOM from 'react-dom/client';
import { PolotnoContainer, SidePanelWrap, WorkspaceWrap } from 'polotno';
import { Toolbar } from 'polotno/toolbar/toolbar';
import { ZoomButtons } from 'polotno/toolbar/zoom-buttons';
import { SidePanel, DEFAULT_SECTIONS } from 'polotno/side-panel';
import { Workspace } from 'polotno/canvas/workspace';
import { createStore } from 'polotno/model/store';
import { setAiTools, setTokenFunc } from 'polotno/config';
import 'polotno/ui.css';
import { ImageSection, openImage } from './image-section';
import { POLOTNO_KEY } from './key';
import { SAMPLES } from './samples';

// Separate layers on Polotno AI takes these two calls. The image toolbar then
// shows "Separate layers" for a selected image.
//
// Paid calls carry a short-lived token. Your server mints it with its server
// key, which never reaches the page; polotno.com mints this demo's.
// Setup: https://polotno.com/docs/polotno-ai
setTokenFunc(async () => (await fetch('/api/demo-token', { method: 'POST' })).json());
setAiTools(['ai.image.separate-layers']);

const store = createStore({ key: POLOTNO_KEY, showCredit: true });

// For the browser console: try store.toJSON()
Object.assign(window, { store });

const { image, width, height } = SAMPLES[0];
openImage(store, image, width, height);

const sections = [
  ImageSection,
  ...DEFAULT_SECTIONS.filter(({ name }) =>
    ['layers', 'text', 'photos', 'elements', 'upload'].includes(name),
  ),
];

export const App = () => (
  <PolotnoContainer style={{ width: '100vw', height: '100vh' }}>
    <SidePanelWrap>
      <SidePanel store={store} sections={sections} defaultSection={ImageSection.name} />
    </SidePanelWrap>
    <WorkspaceWrap>
      {/* The panel has the downloads. */}
      <Toolbar store={store} components={{ ActionControls: () => null }} />
      <Workspace store={store} />
      <ZoomButtons store={store} />
    </WorkspaceWrap>
  </PolotnoContainer>
);

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
