import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, FONT, MONO } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

/** Fade + rise in, starting at `delay` frames. */
export function Rise({ delay = 0, y = 28, children, style }: { delay?: number; y?: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        opacity: interpolate(frame, [delay, delay + 16], [0, 1], clamp),
        translate: `0px ${interpolate(frame, [delay, delay + 22], [y, 0], { ...clamp, easing: out })}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Check({ size = 30 }: { size?: number }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: 99,
        background: "rgba(0,166,118,0.12)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
      }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke={C.signal} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

/** Hushh mark: the eye-off glyph in a dark tile. */
export function Mark({ size = 56, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: dark ? C.ink : C.paper,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
      }}
    >
      <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 24 24" fill="none" stroke={dark ? C.paper : C.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
        <path d="m2 2 20 20" stroke={C.signal} />
      </svg>
    </span>
  );
}

/** A browser window with an address bar. */
export function Browser({
  url,
  width = 1000,
  height = 780,
  children,
  style,
}: {
  url: string;
  width?: number;
  height?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        background: C.white,
        boxShadow: "0 40px 90px -30px rgba(10,10,10,0.35), 0 0 0 1px rgba(10,10,10,0.08)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div style={{ height: 54, display: "flex", alignItems: "center", gap: 18, padding: "0 20px", borderBottom: `1px solid ${C.line}`, background: "#faf9f6", flex: "none" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
          ))}
        </div>
        <div
          style={{
            flex: 1,
            height: 32,
            borderRadius: 99,
            background: C.white,
            border: `1px solid ${C.line}`,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 16px",
            fontFamily: MONO,
            fontSize: 15,
            color: C.graphite,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={C.graphite} strokeWidth="2.4">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          {url}
        </div>
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden", fontFamily: FONT, color: C.ink }}>{children}</div>
    </div>
  );
}

/** Grey placeholder text lines. */
export function Lines({ widths, gap = 12, h = 12, color = "#ebe8e2" }: { widths: number[]; gap?: number; h?: number; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {widths.map((w, i) => (
        <span key={i} style={{ width: `${w}%`, height: h, borderRadius: 99, background: color }} />
      ))}
    </div>
  );
}

/**
 * Platform scene: what kind of platform + why it matters on the left,
 * a mock of that platform with the live widget on the right.
 */
export function PlatformScene({
  n,
  kicker,
  title,
  points,
  tag,
  children,
}: {
  n: string;
  kicker: string;
  title: ReactNode;
  points: string[];
  tag: string;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: FONT, color: C.ink }}>
      <Grain />
      <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 640, display: "flex", flexDirection: "column", justifyContent: "center", gap: 34 }}>
        <Rise delay={2}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", color: C.graphite }}>
            <span style={{ color: C.signal, fontWeight: 600 }}>{n}</span>
            <span style={{ width: 34, height: 2, background: C.fog }} />
            {kicker}
          </div>
        </Rise>
        <Rise delay={6}>
          <h1 style={{ margin: 0, fontSize: 76, lineHeight: 1.04, letterSpacing: "-0.035em", fontWeight: 800 }}>{title}</h1>
        </Rise>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {points.map((p, i) => (
            <Rise key={p} delay={14 + i * 5}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 500, color: "#2b2b2b" }}>
                <Check />
                {p}
              </div>
            </Rise>
          ))}
        </div>
        <Rise delay={30}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              fontFamily: MONO,
              fontSize: 24,
              padding: "12px 22px",
              borderRadius: 99,
              background: C.ink,
              color: C.paper,
            }}
          >
            <span style={{ width: 9, height: 9, borderRadius: 99, background: C.signal }} />
            {tag}
          </span>
        </Rise>
      </div>
      <div
        style={{
          position: "absolute",
          right: 100,
          top: 150,
          opacity: interpolate(frame, [0, 14], [0, 1], clamp),
          translate: `${interpolate(frame, [0, 26], [80, 0], { ...clamp, easing: out })}px 0px`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
}

/** Soft background glow so flat paper doesn't look empty. */
export function Grain() {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(900px 600px at 78% 40%, rgba(0,166,118,0.10), transparent 70%), radial-gradient(700px 500px at 10% 100%, rgba(232,181,74,0.10), transparent 70%)",
      }}
    />
  );
}
