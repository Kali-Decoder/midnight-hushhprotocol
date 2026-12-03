import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Mark, Rise } from "../ui";
import { C, FONT, MONO } from "../theme";

export const INTRO_DURATION = 120;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Wordmark + one-line promise. */
export function Intro() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1100px 700px at 50% 45%, #16201c 0%, ${C.ink} 65%)`,
        fontFamily: FONT,
        color: C.paper,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 30,
            scale: interpolate(frame, [0, 26], [0.86, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
            opacity: interpolate(frame, [0, 14], [0, 1], clamp),
          }}
        >
          <Mark size={120} dark={false} />
          <span style={{ fontSize: 150, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1 }}>
            hushh<span style={{ color: C.signal }}> kit</span>
          </span>
        </div>
        <Rise delay={22}>
          <span style={{ fontSize: 54, fontWeight: 500, color: "#d6d2c9", letterSpacing: "-0.02em" }}>Private payments, as drop-in UI.</span>
        </Rise>
        <Rise delay={36}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 24,
              letterSpacing: "0.16em",
              color: C.graphite,
              border: "1px solid #2a2a2a",
              borderRadius: 99,
              padding: "12px 26px",
            }}
          >
            REACT · SCRIPT TAG · BUILT ON MIDNIGHT
          </span>
        </Rise>
      </div>
    </AbsoluteFill>
  );
}
