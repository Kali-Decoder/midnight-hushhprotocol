import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Grain } from "../ui";
import { C, FONT, MONO } from "../theme";

export const PROBLEM_DURATION = 180;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SWEEP = 84; // frame where the row gets sealed

const CELLS = [
  { k: "FROM", pub: "0x7a3f…c21e", note: "your wallet" },
  { k: "TO", pub: "0x91b2…04ad", note: "their wallet" },
  { k: "AMOUNT", pub: "25.00", note: "what you paid" },
  { k: "HISTORY", pub: "1,284 txs", note: "everything else" },
];

/** "Payments are public" → "Hushh kit seals them". */
export function Problem() {
  const frame = useCurrentFrame();
  const sealed = interpolate(frame, [SWEEP, SWEEP + 22], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: FONT, color: C.ink, alignItems: "center", justifyContent: "center" }}>
      <Grain />
      <div style={{ position: "relative", height: 200, width: 1600 }}>
        {[
          { t: <>Most payments are a <span style={{ color: "#c2410c" }}>public record.</span></>, o: 1 - sealed, y: -sealed * 30 },
          { t: <>Hushh kit makes <span style={{ color: C.signal }}>private</span> the default.</>, o: sealed, y: (1 - sealed) * 30 },
        ].map((h, i) => (
          <h1
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              margin: 0,
              textAlign: "center",
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: "200px",
              opacity: i === 0 ? interpolate(frame, [0, 14], [0, 1], clamp) * h.o : h.o,
              translate: `0px ${h.y}px`,
            }}
          >
            {h.t}
          </h1>
        ))}
      </div>
      <div
        style={{
          marginTop: 60,
          display: "flex",
          gap: 22,
          opacity: interpolate(frame, [12, 28], [0, 1], clamp),
          translate: `0px ${interpolate(frame, [12, 32], [30, 0], clamp)}px`,
        }}
      >
        {CELLS.map((c, i) => {
          const local = interpolate(frame, [SWEEP + i * 5, SWEEP + i * 5 + 14], [0, 1], clamp);
          return (
            <div
              key={c.k}
              style={{
                width: 340,
                padding: "28px 30px",
                borderRadius: 26,
                background: local > 0.5 ? C.ink : C.white,
                color: local > 0.5 ? C.paper : C.ink,
                border: `1px solid ${C.line}`,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                scale: 1 - Math.sin(local * Math.PI) * 0.05,
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 20, letterSpacing: "0.14em", color: C.graphite }}>{c.k}</span>
              <span style={{ fontFamily: MONO, fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>
                {local > 0.5 ? (
                  <span style={{ color: C.signal, display: "inline-flex", alignItems: "center", gap: 12 }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.signal} strokeWidth="2.4" strokeLinecap="round">
                      <rect x="4" y="10" width="16" height="11" rx="2.5" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                    sealed
                  </span>
                ) : (
                  c.pub
                )}
              </span>
              <span style={{ fontSize: 24, color: local > 0.5 ? "#9a968e" : C.graphite }}>{local > 0.5 ? "only they can open it" : c.note}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
