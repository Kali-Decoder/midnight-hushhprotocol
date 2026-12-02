/**
 * Script-tag entry: `<script src=".../hushh-kit.js"></script>`.
 *
 * Finds every `[data-widget]` element, reads its props from `data-*`
 * attributes and renders the widget into it. All widgets share one React
 * root (portals into each element), like the original dappify widgets.
 *
 *   <div data-widget="TipButton" data-to="nikkudotdev" data-amounts="5,10,25"></div>
 *   el.addEventListener("hushh:tip", (e) => e.detail.respondWith(pay(e.detail.data)));
 *
 * Theme per element: data-mode="light|dark|auto", data-radius, data-accent, data-symbol.
 */
import {createPortal} from "react-dom";
import {createRoot, type Root} from "react-dom/client";
import {useMemo, useSyncExternalStore} from "react";
import {HushhTheme, type ThemeMode, type ThemeRadius} from "../theme/HushhTheme";
import {injectKitStyles} from "../theme/styles";
import {propsFor, widgets} from "./registry";

let root: Root | null = null;
let mounted: HTMLElement[] = [];
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));

function Mount({el}: {el: HTMLElement}) {
  const name = el.dataset.widget ?? "";
  const props = useMemo(() => propsFor(name, el), [name, el]);
  const def = widgets[name];
  if (!def || !props) return createPortal(<span>Unknown Hushh widget: {name}</span>, el);
  const Component = def.component;
  const d = el.dataset;
  return createPortal(
    <HushhTheme
      mode={(d.mode as ThemeMode) || undefined}
      radius={(d.radius as ThemeRadius) || undefined}
      accent={d.accent || undefined}
      symbol={d.symbol || undefined}
    >
      <Component {...props} />
    </HushhTheme>,
    el,
  );
}

function App() {
  const els = useSyncExternalStore(subscribe, () => mounted);
  return (
    <>
      {els.map((el, i) => (
        <Mount key={el.id || i} el={el} />
      ))}
    </>
  );
}

/** Mount any `[data-widget]` elements not mounted yet. Safe to call again after adding elements. */
export function init(scope: ParentNode = document): HTMLElement[] {
  injectKitStyles();
  const found = Array.from(scope.querySelectorAll<HTMLElement>("[data-widget]")).filter(
    (el) => !mounted.includes(el),
  );
  if (found.length === 0) return [];
  for (const el of found) {
    if (!widgets[el.dataset.widget ?? ""]) console.warn(`[hushh-kit] Unknown widget "${el.dataset.widget}"`);
  }
  mounted = [...mounted, ...found];
  if (!root) {
    const host = document.createElement("div");
    host.hidden = true;
    host.setAttribute("data-hushh-kit-root", "");
    document.body.appendChild(host);
    root = createRoot(host);
    root.render(<App />);
  }
  listeners.forEach((l) => l());
  return found;
}

/** Unmount every widget and remove the hidden root. */
export function destroy(): void {
  root?.unmount();
  root = null;
  mounted = [];
  document.querySelector("[data-hushh-kit-root]")?.remove();
}

export const available = Object.keys(widgets);

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => init(), {once: true});
  } else {
    init();
  }
}
