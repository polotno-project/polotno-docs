import React from 'react';
import ReactDOM from 'react-dom/client';
import { observer } from 'mobx-react-lite';
import { PolotnoContainer, SidePanelWrap, WorkspaceWrap } from 'polotno';
import { Toolbar } from 'polotno/toolbar/toolbar';
import { ZoomButtons } from 'polotno/toolbar/zoom-buttons';
import { SidePanel, SectionTab, DEFAULT_SECTIONS } from 'polotno/side-panel';
import { Workspace } from 'polotno/canvas/workspace';
import { Button, Switch } from 'polotno/primitives';
import { createStore } from 'polotno/model/store';
import 'polotno/ui.css';

const store = createStore({
  key: 'nFA5H9elEytDyPyvKL7T',
  showCredit: true,
});

// Add demo elements
const page = store.addPage();
page.addElement({
  type: 'text',
  text: 'Locked Title',
  fontSize: 50,
  x: store.width / 2 - 150,
  y: 50,
  width: 300,
  draggable: false,
  removable: false,
});

page.addElement({
  type: 'text',
  text: 'Editable text',
  fontSize: 60,
  x: store.width / 2 - 150,
  y: 150,
  width: 300,
  contentEditable: true,
  styleEditable: false,
});

// Lock Controls Panel
const LockPanel = observer(({ store }) => {
  const el = store.selectedElements[0];

  if (!el) {
    return <div style={{ padding: 20 }}>Select an element</div>;
  }

  const toggle = (prop) => el.set({ [prop]: !el[prop] });

  return (
    <div style={{ padding: 10 }}>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
      >
        <Switch
          checked={el.selectable}
          onCheckedChange={() => toggle('selectable')}
        />
        Selectable
      </label>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
      >
        <Switch
          checked={el.draggable}
          onCheckedChange={() => toggle('draggable')}
        />
        Draggable
      </label>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
      >
        <Switch
          checked={el.resizable}
          onCheckedChange={() => toggle('resizable')}
        />
        Resizable
      </label>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
      >
        <Switch
          checked={el.removable}
          onCheckedChange={() => toggle('removable')}
        />
        Removable
      </label>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
      >
        <Switch
          checked={el.contentEditable}
          onCheckedChange={() => toggle('contentEditable')}
        />
        Content Editable
      </label>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}
      >
        <Switch
          checked={el.styleEditable}
          onCheckedChange={() => toggle('styleEditable')}
        />
        Style Editable
      </label>

      <Button
        style={{ marginTop: 10, width: '100%' }}
        onClick={() => {
          const state = !el.locked;
          el.set({
            draggable: state,
            resizable: state,
            removable: state,
            contentEditable: state,
            styleEditable: state,
          });
        }}
      >
        {el.locked ? 'Unlock All' : 'Lock All'}
      </Button>
    </div>
  );
});

// Custom Lock Section
const LockSection = {
  name: 'locks',
  Tab: (props) => (
    <SectionTab name="Locks" {...props}>
      <span role="img" aria-label="lock">🔒</span>
    </SectionTab>
  ),
  Panel: LockPanel,
};

export const App = observer(() => {
  return (
    <PolotnoContainer style={{ width: '100vw', height: '100vh' }}>
      <SidePanelWrap>
        <SidePanel store={store} sections={[LockSection, ...DEFAULT_SECTIONS]} />
      </SidePanelWrap>
      <WorkspaceWrap>
        <Toolbar store={store} />
        <Workspace store={store} />
        <ZoomButtons store={store} />
      </WorkspaceWrap>
    </PolotnoContainer>
  );
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
