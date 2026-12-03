import type { ComponentType } from "react";
import { Composition, Folder } from "remotion";
import { HushhShowcase, KitStyle, SHOWCASE_DURATION } from "./HushhShowcase";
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

const video = { width: 1920, height: 1080, fps: 30 };

/** A scene on its own still needs the kit style. */
const withStyle = (C: ComponentType) => {
  const Wrapped = () => (
    <>
      <KitStyle />
      <C />
    </>
  );
  return Wrapped;
};

const SCENES: [string, ComponentType, number][] = ([
  ["Intro", Intro, INTRO_DURATION],
  ["Problem", Problem, PROBLEM_DURATION],
  ["Creators", CreatorScene, CREATOR_DURATION],
  ["Stores", ShopScene, SHOP_DURATION],
  ["Social", SocialScene, SOCIAL_DURATION],
  ["Invoices", InvoiceScene, INVOICE_DURATION],
  ["Gifts", GiftScene, GIFT_DURATION],
  ["Communities", CommunityScene, COMMUNITY_DURATION],
  ["Integrate", Integrate, INTEGRATE_DURATION],
  ["Outro", Outro, OUTRO_DURATION],
] as const).map(([id, C, d]) => [id as string, withStyle(C as ComponentType), d as number]);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="HushhShowcase" component={HushhShowcase} durationInFrames={SHOWCASE_DURATION} {...video} />
      <Folder name="Scenes">
        {SCENES.map(([id, C, d]) => (
          <Composition key={id} id={id} component={C} durationInFrames={d} {...video} />
        ))}
      </Folder>
    </>
  );
};
