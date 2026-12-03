import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  CheckoutButton,
  ClaimLink,
  claimUrl,
  InvoiceLink,
  NameBadge,
  PassportCard,
  PayMeCard,
  ProofProgress,
  RecipientInput,
  TipButton,
} from "../../../src";
import { forever, Shot, type Helpers } from "../Shot";
import { Mark, Rise } from "../ui";
import { C, FONT, MONO } from "../theme";

export const OUTRO_DURATION = 210;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const qr = (h: Helpers) => h.wait(() => h.root.querySelector("[role=img] svg"), "QR");
const unclaimed = (h: Helpers) => h.wait(() => h.byText("Claim privately"), "claim");

// Four columns of real widgets drifting past.
const COLUMNS: { drift: number; items: { el: ReactNode; script?: (h: Helpers) => Promise<unknown> }[] }[] = [
  {
    drift: -160,
    items: [
      { el: <TipButton to="midnight_skills" onTip={forever} /> },
      { el: <PassportCard name="nikkudotdev" passportId="HP-DCFB-8EF6" issued="#0006" xHandle="itsnikku876" emailVerified interactive={false} /> },
    ],
  },
  {
    drift: 140,
    items: [
      { el: <PayMeCard name="beo_halfhand" link="https://hushh.accuracy.wtf/@beo_halfhand" amount={20} />, script: qr },
      { el: <ProofProgress progress={64} current={1} /> },
    ],
  },
  {
    drift: -120,
    items: [
      { el: <CheckoutButton merchant="Nightgate" item="Midnight hoodie" amount={48} onPay={forever} /> },
      { el: <RecipientInput defaultKind="username" /> },
      {
        el: (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <NameBadge name="alice" />
            <NameBadge name="studio" size="sm" />
          </div>
        ),
      },
    ],
  },
  {
    drift: 170,
    items: [
      { el: <InvoiceLink to="studio" defaultAmount={1200} defaultReference="INV-2026-042" /> },
      {
        el: <ClaimLink link={claimUrl("Hk7pQ2xVb9TzLmN4sWc8RyEaUo1jFgD6hKiP3vXqZ0w")} inspect={async () => ({ amount: 50, claimed: false })} />,
        script: unclaimed,
      },
    ],
  },
];

/** Wall of real widgets + end card. */
export function Outro() {
  const frame = useCurrentFrame();
  const veil = interpolate(frame, [40, 70], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: FONT, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -200, right: -200, bottom: -400, display: "flex", justifyContent: "center", gap: 44, top: -260, rotate: "-6deg", scale: 1.08 }}>
        {COLUMNS.map((col, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 36,
              translate: `0px ${interpolate(frame, [0, OUTRO_DURATION], [col.drift > 0 ? -col.drift : 0, col.drift > 0 ? 0 : col.drift])}px`,
            }}
          >
            {[...col.items, ...COLUMNS[(i + 2) % COLUMNS.length].items].map((it, j) => (
              <Shot key={j} enter script={it.script} zoom={1.15} width={360} fadeIn={0}>
                {it.el}
              </Shot>
            ))}
          </div>
        ))}
      </div>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1000px 640px at 50% 50%, rgba(10,10,10,0.94), rgba(10,10,10,0.82) 70%)`,
          opacity: veil,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.paper, opacity: veil }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <Rise delay={46}>
            <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <Mark size={96} dark={false} />
              <span style={{ fontSize: 120, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1 }}>
                hushh<span style={{ color: C.signal }}> kit</span>
              </span>
            </div>
          </Rise>
          <Rise delay={56}>
            <span style={{ fontSize: 46, fontWeight: 500, color: "#d6d2c9", letterSpacing: "-0.02em" }}>
              Privacy your users can see. In minutes.
            </span>
          </Rise>
          <Rise delay={66}>
            <div style={{ display: "flex", gap: 16, fontFamily: MONO, fontSize: 24 }}>
              {["11 widgets live", "22 on the roadmap", "React + script tag"].map((t) => (
                <span key={t} style={{ padding: "12px 24px", borderRadius: 99, border: "1px solid #333", color: "#cfcac0" }}>
                  {t}
                </span>
              ))}
            </div>
          </Rise>
          <Rise delay={80}>
            <div style={{ display: "flex", gap: 40, fontFamily: MONO, fontSize: 28, color: C.signal, marginTop: 10 }}>
              <span>hushh.accuracy.wtf</span>
              <span style={{ color: "#555" }}>·</span>
              <span>@hushhprotocol</span>
            </div>
          </Rise>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
