/**
 * Hushh kit stylesheet.
 *
 * Colours, fonts and card treatment come from the Hushh app theme
 * (frontend/src/app/globals.css): paper, ink, fog, graphite, signal, amber;
 * Plus Jakarta Sans for UI and Geist Mono for labels and hashes; flat cards
 * with a hairline ink border; ink pill buttons.
 *
 * Everything is scoped under `.hk-root` and prefixed `hk-`, so widgets can be
 * dropped into any host page without leaking styles in either direction.
 * Kept as a TS string so every bundler (Vite, tsup, the script-tag build)
 * handles it the same way with no CSS loader.
 */

const light = `
  --hk-ink: #0a0a0a;
  --hk-paper: #f4f2ed;
  --hk-fog: #e3dedb;
  --hk-graphite: #6b6b6b;
  --hk-signal: #00a676;
  --hk-amber: #e8b54a;
  --hk-danger: #dc2626;
  --hk-warn-text: #a16207;
  --hk-ink-edge: transparent;

  --hk-bg: #ffffff;
  --hk-sunken: color-mix(in srgb, var(--hk-paper) 35%, white);
  --hk-text: var(--hk-ink);
  --hk-muted: var(--hk-graphite);
  --hk-line: color-mix(in srgb, var(--hk-ink) 8%, transparent);
  --hk-line-strong: color-mix(in srgb, var(--hk-ink) 16%, transparent);
  --hk-solid: var(--hk-ink);
  --hk-on-solid: var(--hk-paper);
  --hk-shadow: 0 1px 2px color-mix(in srgb, var(--hk-ink) 4%, transparent),
    0 10px 28px -18px color-mix(in srgb, var(--hk-ink) 22%, transparent);
`;

const dark = `
  --hk-warn-text: var(--hk-amber);
  --hk-ink-edge: color-mix(in srgb, var(--hk-paper) 10%, transparent);
  --hk-bg: #141414;
  --hk-sunken: #1b1b1a;
  --hk-text: var(--hk-paper);
  --hk-muted: #a3a09a;
  --hk-line: color-mix(in srgb, var(--hk-paper) 10%, transparent);
  --hk-line-strong: color-mix(in srgb, var(--hk-paper) 20%, transparent);
  --hk-solid: var(--hk-paper);
  --hk-on-solid: var(--hk-ink);
  --hk-shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 14px 32px -20px rgba(0, 0, 0, 0.7);
`;

export const KIT_CSS = `
.hk-root {
  ${light}
  --hk-accent: var(--hk-signal);
  --hk-radius-card: 1.25rem;
  --hk-radius-inner: 1rem;
  --hk-radius-control: 9999px;
  --hk-radius-field: 0.9rem;
  --hk-ease: cubic-bezier(0.16, 1, 0.3, 1);
  --hk-font: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --hk-mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;

  font-family: var(--hk-font);
  color: var(--hk-text);
  font-size: 14px;
  line-height: 1.45;
  letter-spacing: -0.011em;
  -webkit-font-smoothing: antialiased;
}
.hk-root[data-hk-mode="dark"] { ${dark} }
@media (prefers-color-scheme: dark) {
  .hk-root[data-hk-mode="auto"] { ${dark} }
}
.hk-root[data-hk-radius="round"] { --hk-radius-control: 0.9rem; }
.hk-root[data-hk-radius="sharp"] {
  --hk-radius-card: 0.5rem;
  --hk-radius-inner: 0.375rem;
  --hk-radius-control: 0.375rem;
  --hk-radius-field: 0.375rem;
}
.hk-root *, .hk-root *::before, .hk-root *::after { box-sizing: border-box; }
.hk-root :where(button, input) { font: inherit; color: inherit; letter-spacing: inherit; }
.hk-root :where(p, h1, h2, h3, h4) { margin: 0; }
.hk-root :where(button:focus-visible, input:focus-visible, a:focus-visible) {
  outline: 2px solid var(--hk-accent);
  outline-offset: 2px;
}

/* ---------- surfaces ---------- */
.hk-card {
  background: var(--hk-bg);
  border: 1px solid var(--hk-line);
  border-radius: var(--hk-radius-card);
  box-shadow: var(--hk-shadow);
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.hk-inner {
  background: var(--hk-sunken);
  border: 1px solid var(--hk-line);
  border-radius: var(--hk-radius-inner);
  padding: 0.85rem;
}
.hk-ink-panel {
  background: #0a0a0a;
  color: #f4f2ed;
  border: 1px solid var(--hk-ink-edge);
  border-radius: var(--hk-radius-inner);
  padding: 1.1rem;
}
.hk-row { display: flex; align-items: center; gap: 0.6rem; }
.hk-between { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; }
.hk-stack { display: flex; flex-direction: column; gap: 0.6rem; }
.hk-grow { flex: 1; min-width: 0; }
.hk-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ---------- text ---------- */
.hk-label {
  font-family: var(--hk-mono);
  font-size: 10.5px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--hk-muted);
}
.hk-title { font-weight: 700; font-size: 14.5px; letter-spacing: -0.015em; }
.hk-sub { font-size: 12px; color: var(--hk-muted); }
.hk-mono { font-family: var(--hk-mono); }
.hk-tld { color: var(--hk-muted); font-weight: 500; }

.hk-amount { display: inline-flex; align-items: baseline; gap: 0.35rem; font-variant-numeric: tabular-nums; }
.hk-amount-value { font-weight: 800; letter-spacing: -0.045em; line-height: 1; }
.hk-amount-symbol { font-size: 0.32em; font-weight: 600; letter-spacing: 0.02em; color: var(--hk-muted); text-transform: uppercase; }
.hk-amount[data-size="sm"] .hk-amount-value { font-size: 18px; }
.hk-amount[data-size="md"] .hk-amount-value { font-size: 30px; }
.hk-amount[data-size="lg"] .hk-amount-value { font-size: 46px; }
.hk-amount[data-size="sm"] .hk-amount-symbol { font-size: 10px; }
.hk-amount[data-size="md"] .hk-amount-symbol { font-size: 12px; }
.hk-amount[data-size="lg"] .hk-amount-symbol { font-size: 15px; }

/* ---------- buttons ---------- */
.hk-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: var(--hk-radius-control);
  border: 1.5px solid transparent;
  padding: 0.8rem 1.35rem;
  font-weight: 700;
  font-size: 14px;
  letter-spacing: -0.015em;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 180ms var(--hk-ease), transform 180ms var(--hk-ease),
    box-shadow 180ms var(--hk-ease), opacity 180ms ease, border-color 180ms ease;
}
.hk-btn[data-block="true"] { width: 100%; }
.hk-btn[data-size="sm"] { padding: 0.5rem 0.9rem; font-size: 12.5px; }
.hk-btn svg { width: 16px; height: 16px; flex-shrink: 0; }
.hk-btn[data-size="sm"] svg { width: 14px; height: 14px; }
.hk-btn:disabled { opacity: 0.35; cursor: not-allowed; box-shadow: none; }
.hk-btn:active:not(:disabled) { transform: scale(0.98); }

.hk-btn[data-variant="primary"] {
  background: var(--hk-solid);
  color: var(--hk-on-solid);
  box-shadow: 0 1px 0 color-mix(in srgb, white 14%, transparent) inset,
    0 12px 28px -14px color-mix(in srgb, var(--hk-ink) 55%, transparent);
}
.hk-btn[data-variant="primary"]:hover:not(:disabled) {
  background: color-mix(in srgb, var(--hk-solid) 86%, var(--hk-bg));
  transform: translateY(-1px);
}
.hk-btn[data-variant="ghost"] {
  background: var(--hk-bg);
  color: var(--hk-text);
  border-color: var(--hk-line-strong);
}
.hk-btn[data-variant="ghost"]:hover:not(:disabled) { border-color: var(--hk-muted); transform: translateY(-1px); }
.hk-btn[data-variant="accent"] { background: var(--hk-accent); color: #fff; }
.hk-btn[data-variant="accent"]:hover:not(:disabled) { background: color-mix(in srgb, var(--hk-accent) 88%, black); }
.hk-btn[aria-busy="true"] { cursor: progress; opacity: 0.85; }

.hk-spinner {
  width: 15px; height: 15px; border-radius: 50%;
  border: 2px solid currentColor; border-right-color: transparent;
  animation: hk-spin 0.7s linear infinite;
}

/* ---------- chips ---------- */
.hk-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.hk-chip {
  display: inline-flex; align-items: center; gap: 0.35rem;
  border: 1px solid var(--hk-line-strong);
  background: var(--hk-bg);
  border-radius: var(--hk-radius-control);
  padding: 0.38rem 0.8rem;
  font-size: 12.5px; font-weight: 600;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.hk-chip:hover:not(:disabled):not([aria-checked="true"]) { border-color: var(--hk-muted); }
.hk-chip[aria-checked="true"], .hk-chip[aria-pressed="true"] {
  background: var(--hk-solid); color: var(--hk-on-solid); border-color: var(--hk-solid);
}
.hk-chip:disabled { opacity: 0.35; cursor: not-allowed; }
.hk-chip svg { width: 13px; height: 13px; }
.hk-chip-input {
  width: 5.5rem; border: 1px solid var(--hk-accent); background: var(--hk-bg);
  border-radius: var(--hk-radius-control); padding: 0.38rem 0.7rem;
  font-size: 12.5px; font-weight: 600; outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--hk-accent) 16%, transparent);
}

/* ---------- badges ---------- */
.hk-badge {
  display: inline-flex; align-items: center; gap: 0.3rem;
  border-radius: 9999px; padding: 0.18rem 0.55rem;
  font-size: 11px; font-weight: 600; white-space: nowrap;
  background: color-mix(in srgb, var(--hk-muted) 14%, transparent); color: var(--hk-muted);
}
.hk-badge[data-tone="success"] { background: color-mix(in srgb, var(--hk-signal) 13%, transparent); color: var(--hk-signal); }
.hk-badge[data-tone="warning"] { background: color-mix(in srgb, var(--hk-amber) 20%, transparent); color: var(--hk-warn-text); }
.hk-badge[data-tone="danger"] { background: color-mix(in srgb, var(--hk-danger) 12%, transparent); color: var(--hk-danger); }
.hk-badge[data-tone="solid"] { background: var(--hk-solid); color: var(--hk-on-solid); }
.hk-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

/* ---------- avatar + name badge ---------- */
.hk-avatar { flex-shrink: 0; border-radius: 50%; display: inline-grid; place-items: center; overflow: hidden; color: #fff; font-weight: 700; }
.hk-avatar img { width: 100%; height: 100%; object-fit: cover; }
.hk-avatar[data-shape="square"] { border-radius: 28%; }

.hk-name-badge {
  display: inline-flex; align-items: center; gap: 0.35rem;
  border: 1px solid var(--hk-line-strong); background: var(--hk-bg);
  border-radius: 9999px; padding: 0.2rem 0.6rem 0.2rem 0.25rem;
  font-weight: 600; font-size: 12.5px; max-width: 100%;
}
.hk-name-badge[data-size="sm"] { font-size: 11.5px; padding: 0.15rem 0.5rem; }
.hk-name-badge[data-size="lg"] { font-size: 14px; padding: 0.3rem 0.8rem 0.3rem 0.3rem; }
.hk-name-badge .hk-check { color: var(--hk-signal); width: 13px; height: 13px; flex-shrink: 0; }

/* ---------- fields ---------- */
.hk-field {
  display: flex; align-items: center; gap: 0.5rem;
  border: 1px solid var(--hk-line-strong); background: var(--hk-bg);
  border-radius: var(--hk-radius-field); padding: 0.65rem 0.85rem;
  transition: border-color 200ms var(--hk-ease), box-shadow 200ms var(--hk-ease);
}
.hk-field:focus-within {
  border-color: var(--hk-accent);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--hk-accent) 14%, transparent);
}
.hk-field input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font-size: 14.5px; }
.hk-field input::placeholder { color: color-mix(in srgb, var(--hk-muted) 70%, transparent); }
.hk-field-prefix { color: var(--hk-muted); font-weight: 500; }
.hk-field svg { width: 16px; height: 16px; color: var(--hk-muted); flex-shrink: 0; }
.hk-field[data-state="found"] .hk-field-status { color: var(--hk-signal); }
.hk-field[data-state="missing"] { border-color: color-mix(in srgb, var(--hk-amber) 70%, transparent); }

/* ---------- progress ---------- */
.hk-steps { display: flex; gap: 0.9rem; justify-content: center; font-family: var(--hk-mono); font-size: 11px; }
.hk-step { display: inline-flex; align-items: center; gap: 0.35rem; opacity: 0.45; }
.hk-step[data-state="done"], .hk-step[data-state="active"] { opacity: 1; }
.hk-step-dot { width: 7px; height: 7px; border-radius: 50%; border: 1.5px solid currentColor; }
.hk-step[data-state="done"] .hk-step-dot { background: var(--hk-signal); border-color: var(--hk-signal); }
.hk-step[data-state="active"] .hk-step-dot { background: currentColor; animation: hk-pulse 1.2s ease-in-out infinite; }
.hk-ring-track { stroke: color-mix(in srgb, currentColor 14%, transparent); }
.hk-ring-value { stroke: var(--hk-accent); transition: stroke-dashoffset 400ms var(--hk-ease); }
.hk-bar { height: 4px; border-radius: 9999px; background: var(--hk-line-strong); overflow: hidden; }
.hk-bar > span { display: block; height: 100%; background: var(--hk-accent); border-radius: inherit; transition: width 400ms var(--hk-ease); }

/* ---------- QR ---------- */
.hk-qr { background: #fff; border-radius: 0.6rem; padding: 0.35rem; line-height: 0; flex-shrink: 0; }
.hk-qr svg { width: 100%; height: 100%; }

/* ---------- modal ---------- */
.hk-overlay {
  position: fixed; inset: 0; z-index: 2147483000;
  background: color-mix(in srgb, #0a0a0a 40%, transparent);
  backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 1rem;
  animation: hk-fade 200ms ease both;
}
.hk-dialog { width: min(100%, 380px); animation: hk-sheet 420ms var(--hk-ease) both; }
.hk-icon-btn {
  display: inline-grid; place-items: center; width: 30px; height: 30px;
  border-radius: 9999px; border: 0; background: transparent; cursor: pointer; color: var(--hk-muted);
}
.hk-icon-btn:hover { background: var(--hk-sunken); color: var(--hk-text); }
.hk-icon-btn svg { width: 16px; height: 16px; }

.hk-success-mark {
  width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; margin: 0 auto;
  background: color-mix(in srgb, var(--hk-signal) 13%, transparent); color: var(--hk-signal);
  animation: hk-pop 420ms var(--hk-ease) both;
}
.hk-success-mark svg { width: 22px; height: 22px; }
.hk-error { color: var(--hk-danger); font-size: 12.5px; }
.hk-center { text-align: center; }
.hk-card.hk-center { align-items: center; }
.hk-card.hk-center > .hk-btn[data-block="true"] { align-self: stretch; }
.hk-fine { display: flex; align-items: center; justify-content: center; gap: 0.35rem; font-size: 11.5px; color: var(--hk-muted); }
.hk-fine svg { width: 13px; height: 13px; }

/* ---------- passport ---------- */
.hk-passport { background: linear-gradient(135deg, var(--hk-bg), color-mix(in srgb, var(--hk-signal) 6%, var(--hk-bg))); }
.hk-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.45rem; }
.hk-tile { border: 1px solid var(--hk-line); border-radius: 0.7rem; padding: 0.55rem; background: var(--hk-bg); min-width: 0; }
.hk-tile svg { width: 15px; height: 15px; }
.hk-tile-value { font-weight: 700; font-size: 12px; }
.hk-tile[data-off="true"] { opacity: 0.5; }

/* ================= polish layer ================= */

/* Cards: faint top highlight, gentle entrance. */
.hk-card {
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 90%, transparent), var(--hk-shadow);
  animation: hk-rise 520ms var(--hk-ease) both;
}
.hk-card:hover { border-color: var(--hk-line-strong); }

.hk-divider { height: 1px; background: var(--hk-line); border: 0; margin: 0; }
.hk-dashed { height: 0; border: 0; border-top: 1px dashed var(--hk-line-strong); margin: 0; }

/* Segmented amount pills (the app's AmountPills). */
.hk-seg {
  display: flex; gap: 0.25rem; padding: 0.3rem;
  border: 1px solid color-mix(in srgb, var(--hk-signal) 14%, transparent);
  background: color-mix(in srgb, var(--hk-signal) 5%, var(--hk-bg));
  border-radius: calc(var(--hk-radius-inner) + 0.1rem);
}
.hk-seg-item {
  position: relative; flex: 1; min-width: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.1rem;
  border: 0; background: transparent; cursor: pointer;
  border-radius: calc(var(--hk-radius-inner) - 0.15rem);
  padding: 0.6rem 0.25rem; color: color-mix(in srgb, var(--hk-text) 70%, transparent);
  transition: background-color 200ms var(--hk-ease), color 200ms ease, box-shadow 200ms ease, transform 160ms var(--hk-ease);
}
.hk-seg-item:hover:not(:disabled):not([aria-checked="true"]) { background: var(--hk-bg); color: var(--hk-text); }
.hk-seg-item:active:not(:disabled) { transform: scale(0.97); }
.hk-seg-item[aria-checked="true"] {
  background: var(--hk-solid); color: var(--hk-on-solid);
  box-shadow: 0 10px 22px -12px color-mix(in srgb, var(--hk-ink) 60%, transparent);
}
.hk-seg-item:disabled { opacity: 0.32; cursor: not-allowed; }
.hk-seg-num { font-size: 17px; font-weight: 800; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; line-height: 1.1; }
.hk-seg-unit { font-size: 9.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.12em; opacity: 0.6; }
.hk-seg-input {
  width: 100%; border: 0; outline: none; background: transparent; text-align: center;
  font-size: 17px; font-weight: 800; letter-spacing: -0.04em; color: inherit; padding: 0;
}
.hk-seg-input::-webkit-outer-spin-button, .hk-seg-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

/* Segmented tabs (recipient kind). */
.hk-tabs { display: flex; gap: 0.2rem; padding: 0.25rem; border-radius: var(--hk-radius-control); background: var(--hk-sunken); border: 1px solid var(--hk-line); }
.hk-tab {
  flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;
  border: 0; background: transparent; cursor: pointer; padding: 0.45rem 0.6rem;
  border-radius: var(--hk-radius-control); font-size: 12.5px; font-weight: 600; color: var(--hk-muted);
  transition: background-color 200ms var(--hk-ease), color 200ms ease, box-shadow 200ms ease;
}
.hk-tab svg { width: 13px; height: 13px; }
.hk-tab:hover { color: var(--hk-text); }
.hk-tab[aria-selected="true"] { background: var(--hk-bg); color: var(--hk-text); box-shadow: 0 1px 2px color-mix(in srgb, var(--hk-ink) 10%, transparent), 0 0 0 1px var(--hk-line); }

/* Big input shell (the app's input-shell). */
.hk-shell {
  display: flex; align-items: center; gap: 0.45rem;
  border-radius: calc(var(--hk-radius-field) + 0.35rem);
  border: 1px solid color-mix(in srgb, var(--hk-fog) 85%, var(--hk-ink) 5%);
  background: var(--hk-sunken); padding: 0.35rem 0.85rem 0.35rem 0.35rem;
  box-shadow: 0 1px 2px color-mix(in srgb, var(--hk-ink) 4%, transparent), 0 18px 40px -30px color-mix(in srgb, var(--hk-ink) 30%, transparent);
  transition: border-color 280ms var(--hk-ease), box-shadow 280ms var(--hk-ease), transform 280ms var(--hk-ease), background-color 280ms var(--hk-ease);
}
.hk-shell:hover { background: var(--hk-bg); }
.hk-shell:focus-within {
  border-color: var(--hk-accent); background: var(--hk-bg); transform: scale(1.01);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--hk-accent) 14%, transparent), 0 18px 40px -22px color-mix(in srgb, var(--hk-ink) 30%, transparent);
}
.hk-shell-badge {
  flex-shrink: 0; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9999px;
  background: var(--hk-bg); border: 1px solid var(--hk-line); color: var(--hk-muted); font-weight: 700;
}
.hk-shell-badge svg { width: 15px; height: 15px; }
.hk-shell input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font-size: 16.5px; font-weight: 500; padding: 0.5rem 0.1rem; }
.hk-shell input::placeholder { color: color-mix(in srgb, var(--hk-muted) 55%, transparent); }
.hk-shell-status { display: grid; place-items: center; width: 18px; height: 18px; color: var(--hk-muted); }
.hk-shell-status svg { width: 16px; height: 16px; }
.hk-shell[data-state="found"] .hk-shell-status { color: var(--hk-signal); }
.hk-shell[data-state="missing"] { border-color: color-mix(in srgb, var(--hk-amber) 65%, transparent); }

/* Recipient / identity row. */
.hk-person { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }
.hk-person-name { font-weight: 700; font-size: 14.5px; letter-spacing: -0.02em; }
.hk-verified { display: inline-grid; place-items: center; width: 15px; height: 15px; border-radius: 50%; background: var(--hk-signal); color: #fff; flex-shrink: 0; }
.hk-verified svg { width: 10px; height: 10px; stroke-width: 3.2; }
.hk-proofs { display: inline-flex; gap: 0.3rem; }
.hk-proof { display: inline-flex; align-items: center; gap: 0.25rem; font-size: 11px; font-weight: 600; color: var(--hk-muted); }
.hk-proof svg { width: 11px; height: 11px; }
.hk-avatar-ring { padding: 2px; border-radius: 9999px; background: conic-gradient(from 200deg, var(--hk-signal), color-mix(in srgb, var(--hk-signal) 20%, var(--hk-bg)), var(--hk-signal)); flex-shrink: 0; }
.hk-avatar-ring > .hk-avatar { border: 2px solid var(--hk-bg); display: grid; }

/* Receipt-style key/value rows. */
.hk-rows { display: flex; flex-direction: column; gap: 0.5rem; }
.hk-kv { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; font-size: 12.5px; }
.hk-kv > span:first-child { color: var(--hk-muted); }
.hk-kv > span:last-child { font-weight: 600; display: inline-flex; align-items: center; gap: 0.3rem; min-width: 0; }
.hk-kv svg { width: 13px; height: 13px; }
.hk-kv-strong { font-size: 14px; }
.hk-kv-strong > span { color: var(--hk-text) !important; font-weight: 800 !important; }
.hk-private { color: var(--hk-signal); }

/* Privacy footer. */
.hk-privacy { display: flex; align-items: center; gap: 0.45rem; font-size: 11.5px; color: var(--hk-muted); }
.hk-privacy svg { width: 13px; height: 13px; color: var(--hk-signal); flex-shrink: 0; }

/* Amount number pops when it changes. */
.hk-pop { animation: hk-num 380ms var(--hk-ease) both; display: inline-block; }

/* Success mark with ring. */
.hk-success-ring { position: relative; width: 56px; height: 56px; margin: 0 auto; }
.hk-success-ring::before {
  content: ""; position: absolute; inset: 0; border-radius: 50%;
  background: color-mix(in srgb, var(--hk-signal) 18%, transparent); animation: hk-ping 1.4s var(--hk-ease) 1 both;
}
.hk-success-ring > div {
  position: absolute; inset: 6px; border-radius: 50%; display: grid; place-items: center;
  background: var(--hk-signal); color: #fff; animation: hk-pop 460ms var(--hk-ease) both;
  box-shadow: 0 10px 24px -10px color-mix(in srgb, var(--hk-signal) 80%, transparent);
}
.hk-success-ring svg { width: 22px; height: 22px; stroke-width: 3; }

/* Passport (ported from the app's MidnightPassportCard). */
.hk-passport-stage { perspective: 1200px; }
.hk-passport-card {
  --rx: 0deg; --ry: 0deg; --mx: 50%; --my: 0%;
  position: relative; overflow: hidden; isolation: isolate;
  border-radius: calc(var(--hk-radius-card) + 0.35rem); padding: 1.2rem;
  border: 1px solid color-mix(in srgb, var(--hk-fog) 88%, var(--hk-ink));
  background:
    radial-gradient(110% 80% at 100% 0%, color-mix(in srgb, var(--hk-signal) 9%, transparent), transparent 55%),
    radial-gradient(80% 60% at 0% 100%, color-mix(in srgb, var(--hk-fog) 60%, transparent), transparent 65%),
    linear-gradient(180deg, #f6f4ef 0%, #ffffff 70%);
  color: var(--hk-ink);
  box-shadow: 0 1px 0 color-mix(in srgb, white 80%, transparent) inset, 0 24px 50px -32px color-mix(in srgb, var(--hk-ink) 30%, transparent);
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 600ms var(--hk-ease), box-shadow 450ms var(--hk-ease);
  animation: hk-passport-in 700ms var(--hk-ease) both;
}
.hk-passport-stage:hover .hk-passport-card { transition: transform 120ms linear, box-shadow 450ms var(--hk-ease); }
.hk-passport-sheen {
  pointer-events: none; position: absolute; inset: 0; z-index: -1; opacity: 0; transition: opacity 400ms ease;
  background: radial-gradient(40% 55% at var(--mx) var(--my), color-mix(in srgb, white 85%, transparent), transparent 70%);
}
.hk-passport-stage:hover .hk-passport-sheen { opacity: 1; }
.hk-passport-guilloche {
  pointer-events: none; position: absolute; right: -18%; top: -40%; width: 70%; aspect-ratio: 1; border-radius: 9999px; z-index: -1;
  background: repeating-radial-gradient(circle at center, transparent 0 9px, color-mix(in srgb, var(--hk-ink) 4%, transparent) 9px 10px);
  animation: hk-spin 90s linear infinite;
}
.hk-passport-photo { background: #fff; padding: 3px; border-radius: 1rem; box-shadow: 0 0 0 1px var(--hk-fog), 0 10px 24px -18px color-mix(in srgb, var(--hk-ink) 40%, transparent); }
.hk-passport-photo .hk-avatar { border-radius: 0.8rem; }
.hk-micro { font-size: 9px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.18em; color: var(--hk-graphite); }
.hk-cred {
  min-width: 0; border-radius: 0.9rem; padding: 0.55rem 0.65rem;
  border: 1px solid color-mix(in srgb, var(--hk-signal) 25%, var(--hk-fog)); background: color-mix(in srgb, var(--hk-signal) 4%, white);
  animation: hk-rise 600ms var(--hk-ease) backwards;
}
.hk-cred:nth-child(2) { animation-delay: 80ms; }
.hk-cred:nth-child(3) { animation-delay: 160ms; }
.hk-cred[data-off="true"] { border-color: var(--hk-fog); background: color-mix(in srgb, var(--hk-paper) 40%, white); }
.hk-cred-icon { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--hk-ink); color: var(--hk-paper); }
.hk-cred[data-off="true"] .hk-cred-icon { background: var(--hk-fog); color: var(--hk-graphite); }
.hk-cred-icon svg { width: 13px; height: 13px; }
.hk-cred-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--hk-fog); }
.hk-cred:not([data-off="true"]) .hk-cred-dot { background: var(--hk-signal); animation: hk-ring-pulse 2.4s ease-out infinite; }
.hk-mrz { border-top: 1px solid var(--hk-fog); padding-top: 0.6rem; font-family: var(--hk-mono); font-size: 10px; letter-spacing: 0.18em; color: color-mix(in srgb, var(--hk-graphite) 60%, transparent); line-height: 1.6; }
.hk-mrz p { overflow: hidden; white-space: nowrap; text-overflow: clip; }

/* QR in a framed tile. */
.hk-qr-frame {
  position: relative; display: grid; place-items: center; padding: 0.75rem;
  border-radius: var(--hk-radius-inner); background: #fff; border: 1px solid var(--hk-line);
}
.hk-qr-frame::before, .hk-qr-frame::after { content: ""; position: absolute; width: 18px; height: 18px; border: 2.5px solid var(--hk-ink); }
.hk-qr-frame::before { top: 6px; left: 6px; border-right: 0; border-bottom: 0; border-top-left-radius: 8px; }
.hk-qr-frame::after { bottom: 6px; right: 6px; border-left: 0; border-top: 0; border-bottom-right-radius: 8px; }
.hk-qr-frame .hk-qr { padding: 0; border-radius: 0; }

/* Merchant header. */
.hk-logo {
  display: grid; place-items: center; flex-shrink: 0; width: 38px; height: 38px; border-radius: 0.75rem;
  background: var(--hk-ink); color: var(--hk-paper); font-weight: 800; font-size: 16px; letter-spacing: -0.04em;
}
.hk-logo img { width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
.hk-mark {
  display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: 50%;
  background: var(--hk-on-solid); color: var(--hk-solid); font-size: 11px; font-weight: 800;
}

/* Claim link field. */
.hk-link-field {
  display: flex; align-items: center; gap: 0.6rem; min-width: 0;
  border: 1px solid var(--hk-line-strong); background: var(--hk-bg);
  border-radius: var(--hk-radius-field); padding: 0.75rem 0.9rem;
  transition: border-color 200ms var(--hk-ease), box-shadow 200ms var(--hk-ease);
}
.hk-link-field:focus-within { border-color: var(--hk-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--hk-accent) 14%, transparent); }
.hk-link-field > svg { width: 16px; height: 16px; color: var(--hk-muted); flex-shrink: 0; }
.hk-link-field .hk-mono { font-size: 13px; min-width: 0; flex: 1; }
.hk-link-field input { border: 0; outline: none; background: transparent; padding: 0; }
.hk-link-field input::placeholder { color: color-mix(in srgb, var(--hk-muted) 60%, transparent); font-family: var(--hk-font); }
.hk-link-field[data-state="invalid"] { border-color: color-mix(in srgb, var(--hk-danger) 50%, transparent); }
.hk-link-field[data-state="ready"] { border-color: color-mix(in srgb, var(--hk-signal) 45%, transparent); }
.hk-link-status { width: 15px !important; height: 15px !important; }

/* Button that fills with the accent as a proof runs. */
.hk-progress-btn.hk-btn,
.hk-progress-btn.hk-btn:disabled {
  opacity: 1; cursor: progress; color: #fff;
  background: linear-gradient(90deg, var(--hk-accent) 0 var(--hk-p, 0%), var(--hk-ink) var(--hk-p, 0%) 100%);
  box-shadow: 0 12px 28px -14px color-mix(in srgb, var(--hk-accent) 60%, transparent);
}
.hk-progress-label { display: inline-flex; align-items: center; gap: 0.5rem; font-variant-numeric: tabular-nums; }

/* Invoice form. */
.hk-invoice-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 0.6rem; }
.hk-invoice-grid .hk-field { padding: 0.6rem 0.8rem; min-height: 50px; }
.hk-invoice-grid input::-webkit-outer-spin-button, .hk-invoice-grid input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.hk-text-btn {
  align-self: center; border: 0; background: none; cursor: pointer; padding: 0.2rem 0.4rem;
  font-size: 12.5px; font-weight: 600; color: var(--hk-muted); text-decoration: underline; text-underline-offset: 3px;
}
.hk-text-btn:hover { color: var(--hk-text); }

@keyframes hk-rise { from { opacity: 0; transform: translateY(10px); } }
@keyframes hk-num { 0% { opacity: 0; transform: translateY(8px) scale(0.94); filter: blur(3px); } 100% { opacity: 1; transform: none; filter: none; } }
@keyframes hk-ping { 0% { transform: scale(0.6); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
@keyframes hk-passport-in { from { opacity: 0; transform: translateY(18px) rotateX(10deg) scale(0.97); } }
@keyframes hk-ring-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--hk-signal) 60%, transparent); }
  70%, 100% { box-shadow: 0 0 0 6px transparent; }
}
@keyframes hk-spin { to { transform: rotate(360deg); } }
@keyframes hk-pulse { 50% { opacity: 0.35; } }
@keyframes hk-fade { from { opacity: 0; } }
@keyframes hk-sheet { from { opacity: 0; transform: translateY(16px) scale(0.97); } }
@keyframes hk-pop { from { opacity: 0; transform: scale(0.6); } }
@media (prefers-reduced-motion: reduce) {
  .hk-root *, .hk-root *::before, .hk-root *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; }
}
`;

const STYLE_ID = "hushh-kit-styles";

/** Inject the kit stylesheet once per document. Safe to call repeatedly. */
export function injectKitStyles(doc: Document | undefined = globalThis.document): void {
  if (!doc || doc.getElementById(STYLE_ID)) return;
  const el = doc.createElement("style");
  el.id = STYLE_ID;
  el.textContent = KIT_CSS;
  doc.head.appendChild(el);
}
