import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill } from "remotion";
import { SHOT_CSS } from "./Shot";
import { CommunityScene, COMMUNITY_DURATION } from "./scenes/CommunityScene";
import { CreatorScene, CREATOR_DURATION } from "./scenes/CreatorScene";
import { GiftScene, GIFT_DURATION } from "./scenes/GiftScene";
import { Integrate, INTEGRATE_DURATION } from "./scenes/Integrate";
import { Intro, INTRO_DURATION } from "./scenes/Intro";
import { InvoiceScene, INVOICE_DURATION } from "./scenes/InvoiceScene";
import { Outro, OUTRO_DURATION } from "./scenes/Outro";
import { Problem, PROBLEM_DURATION } from "./scenes/Problem";
import { ShopScene, SHOP_DURATION } from "./scenes/ShopScene";
import { SocialScene, SOCIAL_DURATION } from "./scenes/SocialScene";

const T = 15; // transition length in frames

const SCENES = [
  { name: "Intro", C: Intro, d: INTRO_DURATION },
  { name: "Problem", C: Problem, d: PROBLEM_DURATION },
  { name: "Creators", C: CreatorScene, d: CREATOR_DURATION },
  { name: "Stores", C: ShopScene, d: SHOP_DURATION },
  { name: "Social", C: SocialScene, d: SOCIAL_DURATION },
  { name: "Invoices", C: InvoiceScene, d: INVOICE_DURATION },
  { name: "Gifts", C: GiftScene, d: GIFT_DURATION },
  { name: "Communities", C: CommunityScene, d: COMMUNITY_DURATION },
  { name: "Integrate", C: Integrate, d: INTEGRATE_DURATION },
  { name: "Outro", C: Outro, d: OUTRO_DURATION },
];

export const SHOWCASE_DURATION = SCENES.reduce((n, s) => n + s.d, 0) - T * (SCENES.length - 1);

/** Style the kit needs inside the video (animations follow the timeline). */
export function KitStyle() {
  return <style>{SHOT_CSS}</style>;
}

/** Hushh kit showcase: how platforms use the widgets. */
export function HushhShowcase() {
  return (
    <AbsoluteFill style={{ background: "#0a0a0a" }}>
      <KitStyle />
      <TransitionSeries>
        {SCENES.flatMap(({ name, C, d }, i) => {
          const seq = (
            <TransitionSeries.Sequence key={name} name={name} durationInFrames={d}>
              <C />
            </TransitionSeries.Sequence>
          );
          if (i === 0) return [seq];
          const platform = i >= 3 && i <= 7;
          return [
            <TransitionSeries.Transition
              key={`${name}-t`}
              presentation={platform ? slide({ direction: "from-right" }) : fade()}
              timing={linearTiming({ durationInFrames: T })}
            />,
            seq,
          ];
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
}
