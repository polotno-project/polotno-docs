import "react";
import ReactDOM from "react-dom/client";
import { PolotnoContainer, SidePanelWrap, WorkspaceWrap } from "polotno";
import { Toolbar } from "polotno/toolbar/toolbar";
import { PagesTimeline } from "polotno/pages-timeline";
import { ZoomButtons } from "polotno/toolbar/zoom-buttons";
import { SidePanel } from "polotno/side-panel";
import { Workspace } from "polotno/canvas/workspace";
import { createStore } from "polotno/model/store";
import { jsx, jsxs } from "react/jsx-runtime";
// editor/index.jsx
var store = createStore({
	key: "nFA5H9elEytDyPyvKL7T",
	showCredit: true
});
store.addPage();
var App = ({ store }) => {
	return /* @__PURE__ */ jsxs(PolotnoContainer, {
		style: {
			width: "100vw",
			height: "100vh"
		},
		children: [/* @__PURE__ */ jsx(SidePanelWrap, { children: /* @__PURE__ */ jsx(SidePanel, { store }) }), /* @__PURE__ */ jsxs(WorkspaceWrap, { children: [
			/* @__PURE__ */ jsx(Toolbar, { store }),
			/* @__PURE__ */ jsx(Workspace, { store }),
			/* @__PURE__ */ jsx(ZoomButtons, { store }),
			/* @__PURE__ */ jsx(PagesTimeline, { store })
		] })]
	});
};
var createEditor = ({ container }) => {
	ReactDOM.createRoot(container).render(/* @__PURE__ */ jsx(App, { store }));
};
window.createEditor = createEditor;
export { App, createEditor };
