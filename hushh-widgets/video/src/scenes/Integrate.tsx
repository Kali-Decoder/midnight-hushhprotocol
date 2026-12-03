import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { TipButton } from "../../../src";
import { forever, Shot } from "../Shot";
import { Rise } from "../ui";
import { C, FONT, MONO } from "../theme";

export const INTEGRATE_DURATION = 240;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Token colours for a tiny hand-highlighted snippet.
const T = { tag: "#7dd3b0", attr: "#e8b54a", str: "#f4f2ed", com: "#6b6b6b", fn: "#9ec5ff", txt: "#d6d2c9" };
type Tok = [string, string];
const CODE: Tok[][] = [
  [[T.tag, "<script "], [T.attr, "src"], [T.txt, "="], [T.str, '"hushh-kit.js"'], [T.tag, "></script>"]],
  [],
  [[T.com, "<!-- drop a widget anywhere -->"]],
  [[T.tag, "<div "], [T.attr, "data-widget"], [T.txt, "="], [T.str, '"TipButton"']],
  [[T.attr, "     data-to"], [T.txt, "="], [T.str, '"midnight_skills"'], [T.tag, "></div>"]],
  [],
  [[T.com, "<!-- your app does the payment -->"]],
  [[T.tag, "<script>"]],
  [[T.txt, "  document."], [T.fn, "addEventListener"], [T.txt, "("], [T.str, '"hushh:tip"'], [T.txt, ", (e) =>"]],
  [[T.txt, "    e.detail."], [T.fn, "respondWith"], [T.txt, "("], [T.fn, "pay"], [T.txt, "(e.detail.data)));"]],
  [[T.tag, "</script>"]],
];
const TOTAL = CODE.reduce((n, l) => n + l.reduce((m, [, s]) => m + s.length, 0) + 1, 0);

/** "One script tag": code types itself, the real widget appears. */
export function Integrate() {
  const frame = useCurrentFrame();
  let budget = Math.floor(interpolate(frame, [10, 120], [0, TOTAL], clamp));
  return (
    <AbsoluteFill style={{ background: C.ink, fontFamily: FONT, color: C.paper }}>
      <AbsoluteFill style={{ background: "radial-gradient(900px 600px at 75% 50%, rgba(0,166,118,0.16), transparent 70%)" }} />
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <Rise>
          <h1 style={{ margin: 0, fontSize: 84, fontWeight: 800, letterSpacing: "-0.04em" }}>
            One script tag. <span style={{ color: C.signal }}>Done.</span>
          </h1>
        </Rise>
        <Rise delay={8}>
          <p style={{ margin: "18px 0 0", fontSize: 36, color: "#a9a59c", fontWeight: 500 }}>Any site, any stack. Or import it in React.</p>
        </Rise>
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 380,
          width: 960,
          padding: "36px 40px",
          borderRadius: 28,
          background: "#141414",
          border: "1px solid #262626",
          fontFamily: MONO,
          fontSize: 27,
          lineHeight: 1.6,
          whiteSpace: "pre",
          opacity: interpolate(frame, [4, 16], [0, 1], clamp),
        }}
      >
        {CODE.map((line, i) => {
          const parts = line.map(([c, str], j) => {
            const shown = str.slice(0, Math.max(0, budget));
            budget -= str.length;
            return (
              <span key={j} style={{ color: c }}>
                {shown}
              </span>
            );
          });
          budget -= 1;
          return <div key={i}>{parts.length ? parts : " "}</div>;
        })}
      </div>
      <div style={{ position: "absolute", right: 150, top: 380 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 20,
            letterSpacing: "0.14em",
            color: C.graphite,
            marginBottom: 20,
            opacity: interpolate(frame, [100, 116], [0, 1], clamp),
          }}
        >
          RENDERS AS ↓
        </div>
        <div style={{ opacity: interpolate(frame, [110, 126], [0, 1], clamp), translate: `0px ${interpolate(frame, [110, 134], [40, 0], clamp)}px` }}>
          <Sequence from={104} layout="none" name="Live TipButton">
            <Shot enter fadeIn={0} zoom={1.4}>
              <TipButton to="midnight_skills" note="Writes The Night Shift" onTip={forever} />
            </Shot>
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
}
