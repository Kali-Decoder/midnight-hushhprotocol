import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  continueRender,
  delayRender,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { HushhTheme, type ProgressReporter, type ProgressUpdate } from "../../src";

// A Shot mounts a REAL kit widget and puts it into the state we want to film by
// clicking and typing in the DOM, exactly like a user would. Each frame is held
// (delayRender) until the script has finished, so every frame is deterministic,
// even when Remotion renders frames in parallel tabs.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tick = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

export interface Helpers {
  root: HTMLElement;
  /** First element (default: button) whose text contains `text`. */
  byText: (text: string, selector?: string) => HTMLElement | null;
  wait: <T extends Element>(find: () => T | null | undefined, what: string) => Promise<T>;
  click: (target: string | HTMLElement) => Promise<void>;
  type: (target: string | HTMLElement, value: string) => Promise<void>;
}

function helpers(root: HTMLElement): Helpers {
  const byText = (text: string, selector = "button, [role=tab], [role=radio]") =>
    ([...root.querySelectorAll<HTMLElement>(selector)].find((el) => el.textContent?.includes(text)) ??
      null) as HTMLElement | null;
  const wait: Helpers["wait"] = async (find, what) => {
    for (let i = 0; i < 600; i++) {
      const el = find();
      if (el) return el;
      await sleep(10);
    }
    throw new Error(`Shot: timed out waiting for ${what}`);
  };
  const resolve = (t: string | HTMLElement, sel?: string) =>
    typeof t === "string" ? wait(() => byText(t, sel), `"${t}"`) : Promise.resolve(t);
  return {
    root,
    byText,
    wait,
    click: async (t) => {
      (await resolve(t)).click();
      await tick();
    },
    type: async (t, value) => {
      const el = (await (typeof t === "string"
        ? wait(() => root.querySelector<HTMLInputElement>(t), t)
        : Promise.resolve(t))) as HTMLInputElement;
      setValue(el, value);
      await tick();
    },
  };
}

export function setValue(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Promise that never settles: keeps a widget in its busy state. */
export const forever = () => new Promise<never>(() => {});

export interface ShotProps {
  /** Puts the widget into the state to film. */
  script?: (h: Helpers) => Promise<unknown>;
  /** Widget, or a render prop that gets `capture` (an onSend/onClaim that hands us `report`). */
  children: ReactNode | ((capture: (...args: unknown[]) => Promise<never>) => ReactNode);
  /** Drive a captured `report` from the timeline: frame → progress. */
  progress?: (frame: number) => ProgressUpdate;
  /** Show a cursor that glides onto this button and clicks at frame `at`. */
  cursor?: { target: string; at: number; selector?: string };
  /** Per-frame typing into an input: frame → text. */
  typing?: { selector: string; text: (frame: number) => string };
  /** Play the kit's entrance animation (first shot of a scene). */
  enter?: boolean;
  /** Fade in over this many frames. */
  fadeIn?: number;
  zoom?: number;
  width?: number;
  style?: CSSProperties;
}

export function Shot({
  script,
  children,
  progress,
  cursor,
  typing,
  enter = false,
  fadeIn = 0,
  zoom = 1.3,
  width = 360,
  style,
}: ShotProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const report = useRef<ProgressReporter | null>(null);
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);
  const [handle] = useState(() => delayRender("Shot script"));

  const capture = useRef((...args: unknown[]) => {
    const r = args.find((a) => typeof a === "function") as ProgressReporter | undefined;
    if (r) report.current = r;
    return forever();
  }).current;

  // Run the script once per mount, then measure where the cursor should go.
  useLayoutEffect(() => {
    let alive = true;
    (async () => {
      await tick();
      const h = helpers(inner.current!);
      if (script) await script(h);
      if (cursor) {
        const el = await h.wait(() => h.byText(cursor.target, cursor.selector), `cursor "${cursor.target}"`);
        const o = outer.current!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const k = o.width / outer.current!.offsetWidth || 1;
        if (alive) setTarget({ x: (r.left + r.width * 0.62 - o.left) / k, y: (r.top + r.height * 0.6 - o.top) / k });
      }
      if (alive) setReady(true);
      await tick();
      continueRender(handle);
    })().catch((e) => {
      console.error(e);
      continueRender(handle);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timeline-driven updates (progress, typing) are applied before the frame is captured.
  useLayoutEffect(() => {
    if (!ready || (!progress && !typing)) return;
    const h = delayRender("Shot frame");
    if (progress && report.current) report.current(progress(frame));
    if (typing) {
      const el = inner.current!.querySelector<HTMLInputElement>(typing.selector);
      const text = typing.text(frame);
      if (el && el.value !== text) setValue(el, text);
    }
    requestAnimationFrame(() => setTimeout(() => continueRender(h), 0));
  }, [frame, ready, progress, typing]);

  // Kit CSS animations follow the timeline: paused, offset by the shot's frame.
  const t = (frame / fps) * 1000 + (enter ? 0 : 4000);

  return (
    <div
      ref={outer}
      className="hk-shot"
      style={{
        position: "relative",
        width: width * zoom,
        opacity: fadeIn
          ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : 1,
        ["--hk-t" as string]: `${-t}ms`,
        ...style,
      }}
    >
      <div ref={inner} style={{ zoom, width }}>
        <HushhTheme>{typeof children === "function" ? children(capture) : children}</HushhTheme>
      </div>
      {cursor && target ? <Cursor x={target.x} y={target.y} at={cursor.at} /> : null}
    </div>
  );
}

/** Mouse pointer that glides in, clicks at `at` and fades after. */
export function Cursor({ x, y, at }: { x: number; y: number; at: number }) {
  const frame = useCurrentFrame();
  const opt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const travel = interpolate(frame, [at - 22, at - 2], [0, 1], { ...opt, easing: Easing.bezier(0.33, 1, 0.68, 1) });
  const press = interpolate(frame, [at - 2, at, at + 4], [1, 0.82, 1], opt);
  const ring = interpolate(frame, [at, at + 14], [0, 1], opt);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        pointerEvents: "none",
        translate: `${x + (1 - travel) * 150}px ${y + (1 - travel) * 110}px`,
        opacity: interpolate(frame, [at - 24, at - 16, at + 10, at + 18], [0, 1, 1, 0], opt),
        zIndex: 10,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -26,
          top: -26,
          width: 52,
          height: 52,
          borderRadius: 99,
          border: "3px solid #00a676",
          opacity: frame >= at ? 1 - ring : 0,
          scale: 0.4 + ring * 0.9,
        }}
      />
      <svg width="34" height="38" viewBox="0 0 24 26" style={{ scale: press, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,.28))" }}>
        <path d="M2 1.5 L2 20 L7 15.5 L10.5 23.5 L14 22 L10.6 14.2 L17.5 14.2 Z" fill="#0a0a0a" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/**
 * One widget slot that plays shots back to back. Each shot runs until the next
 * one starts; `fade` on the next shot crossfades (0 = hard cut, like a click
 * swapping the UI). Only the last shot's `dur` matters.
 */
export function ShotTrack({
  shots,
  align = "center",
}: {
  shots: { from: number; dur: number; el: ReactNode; fade?: number }[];
  align?: "center" | "flex-start";
}) {
  return (
    <>
      {shots.map((sh, i) => {
        const next = shots[i + 1];
        const fadeIn = i === 0 ? 0 : (sh.fade ?? 8);
        const fadeOut = next ? (next.fade ?? 8) : 0;
        const end = next ? next.from + fadeOut : sh.from + sh.dur;
        return (
          <Sequence key={i} from={sh.from} durationInFrames={end - sh.from} name={`Shot ${i + 1}`} layout="absolute-fill">
            <Fade fadeIn={fadeIn} outAt={next ? next.from - sh.from : Infinity} fadeOut={fadeOut}>
              <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: align }}>
                {sh.el}
              </div>
            </Fade>
          </Sequence>
        );
      })}
    </>
  );
}

function Fade({ fadeIn, outAt, fadeOut, children }: { fadeIn: number; outAt: number; fadeOut: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const o = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const a = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [0, 1], o) : 1;
  const b = fadeOut > 0 && Number.isFinite(outAt) ? interpolate(frame, [outAt, outAt + fadeOut], [1, 0], o) : 1;
  return <div style={{ position: "absolute", inset: 0, opacity: a * b }}>{children}</div>;
}

/** CSS that hands the kit's animations to the timeline. */
export const SHOT_CSS = `
.hk-shot .hk-root, .hk-shot .hk-root *, .hk-shot .hk-root *::before, .hk-shot .hk-root *::after {
  animation-play-state: paused !important;
  animation-delay: var(--hk-t) !important;
  transition: none !important;
}
.hk-shot .hk-root { caret-color: transparent; }
`;
