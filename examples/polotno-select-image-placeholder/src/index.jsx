import React from 'react';
import ReactDOM from 'react-dom/client';
import { PolotnoContainer, SidePanelWrap, WorkspaceWrap } from 'polotno';
import { Toolbar } from 'polotno/toolbar/toolbar';
import { PagesTimeline } from 'polotno/pages-timeline';
import { ZoomButtons } from 'polotno/toolbar/zoom-buttons';
import { SidePanel } from 'polotno/side-panel';
import { Workspace } from 'polotno/canvas/workspace';
import { reaction } from 'mobx';

import { createStore } from 'polotno/model/store';
import 'polotno/ui.css';

const store = createStore({
  key: 'nFA5H9elEytDyPyvKL7T', // you can create it here: https://polotno.com/sdk/sign-up
  // you can hide back-link on a paid license
  // but it will be good if you can keep it for Polotno project support
  showCredit: true,
});
const page = store.addPage();

const width = 600;
const height = 400;

// A placeholder is an image bound to a template variable: `bindings.src`
// names the variable that fills it. The placeholder's own image shows until
// then. You can make your own with your own text; placehold.co is just an
// example, better to use your own image.
store.activePage.addElement(
  {
    type: 'image',
    src: 'https://placehold.co/600x400?text=Click+to+add+image',
    x: (store.width - width) / 2,
    y: (store.height - height) / 2,
    width,
    height,
    bindings: { src: 'photo' },
    // 'cover' crops an image of any shape to fill the frame, and `focus`
    // keeps its upper part in view, where faces usually are
    fit: 'cover',
    focus: { x: 0.5, y: 0.3 },
  },
  { skipSelect: true }
);

const isPlaceholder = (el) => el.type === 'image' && !!el.bindings?.src;

export function usePlaceholderSelection(store) {
  const fileInputRef = React.useRef(null);

  // react to selected elements
  React.useEffect(() => {
    // Dispose reaction when component unmounts
    const dispose = reaction(
      () => store.selectedElements,
      (selectedElements) => {
        // Check if at least one selected element is a placeholder
        const placeholder = selectedElements.find(isPlaceholder);
        if (placeholder) {
          // Trigger the hidden file input
          fileInputRef.current?.click();
        }
      }
    );
    return () => dispose();
  }, [store]);

  // handle file change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      // we will use dataURL to set the image
      // but it is recommended to upload image to the server first
      // for better performance and smaller JSON export
      const dataURL = loadEvent.target.result;
      // Find the currently selected placeholder element
      const placeholder = store.selectedElements.find(isPlaceholder);
      if (placeholder) {
        // Setting `src` by hand detaches the binding, so the image is no
        // longer a placeholder. `fit` stays and crops the upload to the frame.
        placeholder.set({ src: dataURL });
      }
    };
    reader.readAsDataURL(file);
    // Reset the file input so selecting the same file triggers onChange again
    e.target.value = null;
  };

  // Return a hidden file input to be triggered by the reaction
  return (
    <input
      ref={fileInputRef}
      type="file"
      style={{ display: 'none' }}
      accept="image/*"
      onChange={handleFileChange}
    />
  );
}

export const App = ({ store }) => {
  const fileInput = usePlaceholderSelection(store);

  return (
    <PolotnoContainer style={{ width: '100vw', height: '100vh' }}>
      <SidePanelWrap>
        <SidePanel store={store} />
      </SidePanelWrap>
      <WorkspaceWrap>
        <Toolbar store={store} downloadButtonEnabled />
        <Workspace store={store} />
        {fileInput}
        <ZoomButtons store={store} />
        <PagesTimeline store={store} />
      </WorkspaceWrap>
    </PolotnoContainer>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App store={store} />);
