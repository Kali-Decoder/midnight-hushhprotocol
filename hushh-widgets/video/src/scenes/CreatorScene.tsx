import { TipButton } from "../../../src";
import { forever, Shot, ShotTrack, type Helpers } from "../Shot";
import { Browser, Lines, PlatformScene } from "../ui";
import { C, MONO } from "../theme";

const pick25 = (h: Helpers) => h.click(h.byText("25", "[role=radio]")!);
const tip = async (h: Helpers) => {
  await pick25(h);
  await h.click("Tip 25");
};

export const CREATOR_DURATION = 270;

/** 01 · Creator platforms: a newsletter with a TipButton in the sidebar. */
export function CreatorScene() {
  const props = { to: "midnight_skills", note: "Writes The Night Shift" };
  return (
    <PlatformScene
      n="01"
      kicker="CREATOR PLATFORMS"
      title={<>Fans tip. Nobody gets doxxed.</>}
      points={["Tip a handle, not a wallet", "Sender is never shown", "No account, no seed phrase"]}
      tag="<TipButton />"
    >
      <Browser url="nightshift.blog/why-privacy-is-a-feature">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 36px", borderBottom: `1px solid ${C.line}` }}>
          <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.03em" }}>The Night Shift</span>
          <span style={{ display: "flex", gap: 26, fontSize: 16, color: C.graphite, fontWeight: 500 }}>
            <span>Essays</span>
            <span>Archive</span>
            <span style={{ color: C.ink }}>Subscribe</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 36, padding: "34px 36px" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            <span style={{ fontFamily: MONO, fontSize: 13, letterSpacing: "0.12em", color: C.signal }}>ESSAY · 6 MIN</span>
            <span style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.03em" }}>Why privacy is a feature, not a setting</span>
            <div style={{ height: 150, borderRadius: 16, background: "linear-gradient(135deg,#111 0%,#2b2f2c 60%,#00a676 140%)" }} />
            <Lines widths={[100, 96, 88, 100, 72, 94, 60]} />
          </div>
          <div style={{ width: 468, position: "relative", height: 560 }}>
            <ShotTrack
              align="flex-start"
              shots={[
                {
                  from: 0,
                  dur: 84,
                  el: (
                    <Shot enter cursor={{ target: "25", selector: "[role=radio]", at: 70 }}>
                      <TipButton {...props} onTip={forever} />
                    </Shot>
                  ),
                },
                {
                  from: 74,
                  fade: 0,
                  dur: 70,
                  el: (
                    <Shot script={pick25} cursor={{ target: "Tip 25", at: 56 }}>
                      <TipButton {...props} onTip={forever} />
                    </Shot>
                  ),
                },
                {
                  from: 134,
                  fade: 0,
                  dur: 60,
                  el: (
                    <Shot script={tip}>
                      <TipButton {...props} onTip={forever} />
                    </Shot>
                  ),
                },
                {
                  from: 186,
                  dur: 84,
                  el: (
                    <Shot script={tip}>
                      <TipButton {...props} onTip={async () => {}} />
                    </Shot>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </Browser>
    </PlatformScene>
  );
}
