// Types for `@nikku876/hushh-kit/embed` (dist/hushh-kit.js).
// The file is a self-starting script: importing it (or loading it with a
// <script> tag) mounts every element with a `data-widget` attribute and sets
// the `HushhKit` global.

export interface HushhEventDetail<T = unknown> {
  /** What the widget is asking for, e.g. `{amount, to}` for `hushh:tip`. */
  data: T;
  /** Hand the widget a promise (or value): it shows busy, then success or the error. */
  respondWith(result: Promise<unknown> | unknown): void;
}

export interface HushhKitGlobal {
  /** Mount widgets under `scope` (default: the whole document). Returns the elements mounted. */
  init(scope?: ParentNode): HTMLElement[];
  /** Unmount every widget. */
  destroy(): void;
  /** Names usable in `data-widget`. */
  available: string[];
}

declare global {
  interface Window {
    HushhKit: HushhKitGlobal;
  }
  interface DocumentEventMap {
    "hushh:tip": CustomEvent<HushhEventDetail<{amount: number; to: string}>>;
    "hushh:resolve": CustomEvent<HushhEventDetail>;
    "hushh:resolved": CustomEvent<HushhEventDetail>;
    "hushh:send": CustomEvent<HushhEventDetail>;
    "hushh:copy": CustomEvent<HushhEventDetail>;
    "hushh:pay": CustomEvent<HushhEventDetail>;
    "hushh:inspect-link": CustomEvent<HushhEventDetail<{secret: string}>>;
    "hushh:claim-link": CustomEvent<HushhEventDetail<{secret: string}>>;
    "hushh:invoice": CustomEvent<HushhEventDetail>;
  }
}

export {};
