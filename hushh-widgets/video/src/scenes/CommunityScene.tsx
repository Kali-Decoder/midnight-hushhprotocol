import { interpolate, useCurrentFrame } from "remotion";
import { NameBadge, PassportCard } from "../../../src";
import { Shot } from "../Shot";
import { Browser, Lines, PlatformScene, Rise } from "../ui";
import { C } from "../theme";

export const COMMUNITY_DURATION = 210;

const COMMENTS = [
  { name: "beo_halfhand", text: "Shipped the zk voting demo, feedback welcome", w: [92, 60] },
  { name: "midnight_skills", text: "Tipped! Great write-up on view keys", w: [80] },
  { name: "ava", text: "Joining the Friday build call", w: [70, 40], verified: false },
];

/** 06 · Communities: a forum profile with a Passport and verified name badges. */
export function CommunityScene() {
  const frame = useCurrentFrame();
  const tilt = (a: number) => interpolate(Math.sin((frame / 30) * a), [-1, 1], [-5, 5]);
  return (
    <PlatformScene
      n="06"
      kicker="COMMUNITIES & DAOS"
      title={<>Real people. Private wallets.</>}
      points={["Verified .night passports", "X and email proofs, no address", "Name badges for every comment"]}
      tag="<PassportCard /> + <NameBadge />"
    >
      <Browser url="forum.nightdevs.xyz/u/nikkudotdev">
        <div style={{ display: "flex", gap: 30, padding: "30px 32px" }}>
          <div style={{ width: 470, perspective: 1200 }}>
            <div style={{ rotate: `x ${tilt(1.3)}deg`, translate: "0 0" }}>
              <div style={{ rotate: `y ${tilt(0.9) * 1.4}deg` }}>
                <Shot enter width={360} zoom={1.3} fadeIn={0}>
                  <PassportCard name="nikkudotdev" passportId="HP-DCFB-8EF6" issued="#0006" xHandle="itsnikku876" emailVerified interactive={false} />
                </Shot>
              </div>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
            <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Recent replies</span>
            {COMMENTS.map((c, i) => (
              <Rise key={c.name} delay={24 + i * 10}>
                <div style={{ padding: "16px 16px", borderRadius: 16, background: "#faf9f6", border: `1px solid ${C.line}`, display: "flex", flexDirection: "column", gap: 10 }}>
                  <Shot width={260} zoom={1.15} fadeIn={0}>
                    <NameBadge name={c.name} verified={c.verified ?? true} />
                  </Shot>
                  <span style={{ fontSize: 16, lineHeight: 1.35 }}>{c.text}</span>
                  <Lines widths={c.w} h={9} gap={8} />
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </Browser>
    </PlatformScene>
  );
}
