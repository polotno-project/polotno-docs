import React from "react";
import ReactDOM from "react-dom/client";
import { observer } from "mobx-react-lite";
import { PolotnoContainer, SidePanelWrap, WorkspaceWrap } from "polotno";
import { Toolbar } from "polotno/toolbar/toolbar";
import { PagesTimeline } from "polotno/pages-timeline";
import { ZoomButtons } from "polotno/toolbar/zoom-buttons";
import { SidePanel, DEFAULT_SECTIONS } from "polotno/side-panel";

// Only the panels this demo needs: no generic templates, no resize, no drawing.
const SECTIONS = DEFAULT_SECTIONS.filter((s) =>
  ["text", "photos", "elements", "upload", "background", "layers"].includes(s.name)
);
import { Workspace } from "polotno/canvas/workspace";
import { PageControls as DefaultPageControls } from "polotno/canvas/page-controls";
import { Button } from 'polotno/primitives';

import { createStore } from "polotno/model/store";
import "polotno/ui.css";

const store = createStore({
  key: "nFA5H9elEytDyPyvKL7T", // you can create it here: https://polotno.com/sdk/sign-up
  // you can hide back-link on a paid license
  // but it will be good if you can keep it for Polotno project support
  showCredit: true,
});
store.setSize(1000, 1000);
const frontPage = store.addPage();

frontPage.addElement({
  type: "svg",
  src: "./front.svg",
  width: 2500,
  height: 2500,
  x: -750,
  y: -400,
  showInExport: false,
  selectable: false,
});

const backPage = store.addPage();

backPage.addElement({
  type: "svg",
  src: "./back.svg",
  width: 2500,
  height: 2500,
  x: -750,
  y: -400,
  showInExport: false,
  selectable: false,
});

store.selectPage(frontPage.id);

const PageControls = observer(({ xPadding, yPadding, store, page }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: "10px",
        left: "10px",
        display: "flex",
        gap: "8px",
        zIndex: 10,
      }}
    >
      <Button
        variant={store.pages.indexOf(store.activePage) === 0 ? 'secondary' : 'ghost'}
        onClick={() => {
          store.selectPage(store.pages[0].id);
        }}
      >
        Front
      </Button>
      <Button
        variant={store.pages.indexOf(store.activePage) === 1 ? 'secondary' : 'ghost'}
        onClick={() => {
          store.selectPage(store.pages[1].id);
        }}
      >
        Back
      </Button>
    </div>
  );
});

export const App = ({ store }) => {
  return (
    <PolotnoContainer style={{ width: "100vw", height: "100vh" }}>
      <SidePanelWrap>
        <SidePanel store={store} sections={SECTIONS} />
      </SidePanelWrap>
      <WorkspaceWrap>
        <Toolbar store={store} downloadButtonEnabled />
        <Workspace
          store={store}
          renderOnlyActivePage
          components={{ PageControls }}
          paddingX={100}
          paddingY={100}
          backgroundColor="transparent"
          // pageBorderColor="transparent"
        />
        <ZoomButtons store={store} />
        <PagesTimeline store={store} />
      </WorkspaceWrap>
    </PolotnoContainer>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App store={store} />);
