// Demo-only fakes. No network, no wallet, no SDK: just timers.
import type {ProgressReporter, Recipient, RecipientKind} from "../src";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const directory: Record<string, Recipient> = {
  midnight_skills: {name: "midnight_skills", hasPassport: true, verified: ["x"], xHandle: "midnight_skills"},
  nikkudotdev: {name: "nikkudotdev", hasPassport: true, verified: ["x", "email"], xHandle: "itsnikku876"},
  beo_halfhand: {name: "beo_halfhand", hasPassport: true, verified: ["x"]},
  "dev@studio.io": {name: "studio", hasPassport: true, verified: ["email"]},
};

/** Known names resolve; anything containing "error" fails; the rest have no passport. */
export async function mockResolve(query: string, _kind: RecipientKind): Promise<Recipient | null> {
  await sleep(450);
  const key = query.toLowerCase().replace(/\.night$/, "");
  if (key.includes("error")) throw new Error("lookup failed");
  return directory[key] ?? null;
}

/** Fake seal → prove → submit with progress, ~3s. Amounts over 1000 fail. */
export async function mockSend(amount: number, report: ProgressReporter) {
  const plan: [number, number][] = [
    [8, 0], [18, 0], [30, 1], [44, 1], [58, 1], [72, 1], [86, 2], [100, 2],
  ];
  for (const [progress, step] of plan) {
    await sleep(340);
    report({progress, step});
  }
  if (amount > 1000) throw new Error("Wallet rejected the transaction.");
  return {txId: "00a1" + Math.random().toString(16).slice(2, 10) + "…"};
}

export async function mockAction(ms = 1200) {
  await sleep(ms);
}

/** Demo claim links (fake secrets, nothing on-chain). */
export const DEMO_LINK = "https://hushh.accuracy.wtf/c?p=eyJraW5kIjoiZ2lmdCIsImFtb3VudCI6NTB9DemoRdy";
export const DEMO_LINK_USED = "https://hushh.accuracy.wtf/c?p=eyJraW5kIjoiZ2lmdCIsImNsYWltZWQiOnRydWV9Use";

/** The ready link holds 50 NIGHT, the used one is claimed, anything else isn't on-chain. */
export async function mockInspect(secret: string) {
  await sleep(600);
  if (secret === "eyJraW5kIjoiZ2lmdCIsImFtb3VudCI6NTB9DemoRdy") return {amount: 50, claimed: false};
  if (secret === "eyJraW5kIjoiZ2lmdCIsImNsYWltZWQiOnRydWV9Use") return {amount: 25, claimed: true};
  return null;
}

/** Fake claim: fills the button over ~3s. */
export async function mockClaim(_secret: string, report: ProgressReporter) {
  for (const [progress, step] of [[10, 0], [24, 0], [38, 1], [52, 1], [64, 1], [78, 1], [90, 2], [100, 2]] as const) {
    await sleep(330);
    report({progress, step});
  }
  return {txId: "00b7" + Math.random().toString(16).slice(2, 10) + "…"};
}
