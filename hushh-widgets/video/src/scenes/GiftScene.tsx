import { interpolate } from "remotion";
import { ClaimLink, claimUrl } from "../../../src";
import { forever, Shot, ShotTrack, type Helpers } from "../Shot";
import { Browser, PlatformScene } from "../ui";
import { C, MONO } from "../theme";

// Demo secret: 43 base64url chars, not on-chain.
const LINK = claimUrl("Hk7pQ2xVb9TzLmN4sWc8RyEaUo1jFgD6hKiP3vXqZ0w");
const inspect = async () => ({ amount: 50, claimed: false });

const ready = (h: Helpers) => h.wait(() => h.root.querySelector(".hk-badge") && h.byText("Claim privately"), "unclaimed");
const claim = async (h: Helpers) => {
  await ready(h);
  await h.click("Claim privately");
};

const filling = (f: number) => {
  const progress = interpolate(f, [0, 70], [6, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { progress, step: progress < 20 ? 0 : progress < 88 ? 1 : 2 };
};

export const GIFT_DURATION = 270;

/** 05 · Campaigns & gifting: a prize sent as a claim link. */
export function GiftScene() {
  return (
    <PlatformScene
      n="05"
      kicker="CAMPAIGNS & GIFTING"
      title={<>Drop NIGHT in a link.</>}
      points={["Prizes, airdrops, gift cards", "Whoever holds the link claims", "Proof progress fills the button"]}
      tag="<ClaimLink />"
    >
      <Browser url="hack.midnight.events/prize">
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(700px 420px at 50% 0%, rgba(0,166,118,0.16), transparent 70%), #fbfaf7",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, paddingTop: 36 }}>
          <span style={{ fontFamily: MONO, fontSize: 14, letterSpacing: "0.14em", color: C.signal }}>MIDNIGHT HACK WEEK · WINNER</span>
          <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.03em" }}>You won 1st place 🏆</span>
          <span style={{ fontSize: 18, color: C.graphite }}>Your prize is waiting in this link.</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 190, bottom: 0 }}>
          <ShotTrack
            align="flex-start"
            shots={[
              {
                from: 0,
                dur: 96,
                el: (
                  <Shot enter script={ready} zoom={1.25} cursor={{ target: "Claim privately", at: 80 }}>
                    <ClaimLink link={LINK} inspect={inspect} onClaim={forever} />
                  </Shot>
                ),
              },
              {
                from: 86,
                fade: 0,
                dur: 90,
                el: (
                  <Shot script={claim} zoom={1.25} progress={filling}>
                    {(capture) => <ClaimLink link={LINK} inspect={inspect} onClaim={capture} />}
                  </Shot>
                ),
              },
              {
                from: 168,
                dur: 102,
                el: (
                  <Shot script={claim} zoom={1.25}>
                    <ClaimLink link={LINK} inspect={inspect} onClaim={async () => ({ txId: "00b7e21a5c…" })} />
                  </Shot>
                ),
              },
            ]}
          />
        </div>
      </Browser>
    </PlatformScene>
  );
}
