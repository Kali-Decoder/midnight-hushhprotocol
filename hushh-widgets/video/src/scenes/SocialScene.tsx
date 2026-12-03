import { interpolate } from "remotion";
import { RecipientInput, SendPanel, type Recipient } from "../../../src";
import { Shot, ShotTrack, type Helpers } from "../Shot";
import { Browser, PlatformScene } from "../ui";
import { C } from "../theme";

const NAME = "nikkudotdev";
const found: Recipient = { name: NAME, hasPassport: true, verified: ["x", "email"], xHandle: "itsnikku876" };
const resolveNow = async () => found;

const typeName = async (h: Helpers) => {
  await h.type("input", NAME);
  await h.wait(() => h.byText(NAME, ".hk-title, .hk-person, p, span"), "found card");
};
const send = (h: Helpers) => h.click("Send privately");

// Proof progress follows the timeline: seal → prove → submit.
const proving = (f: number) => {
  const progress = interpolate(f, [0, 78], [4, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { progress, step: progress < 22 ? 0 : progress < 84 ? 1 : 2 };
};

export const SOCIAL_DURATION = 330;

const CHATS = [
  { n: "Ava", m: "sent the deck 🙌", c: "#c9b8ff" },
  { n: "nikkudotdev", m: "lunch is on me next time", c: "#9fe3c9", active: true },
  { n: "Studio team", m: "invoice for October?", c: "#ffd59e" },
  { n: "Marco", m: "gm", c: "#ffb4a8" },
];

/** 03 · Wallets & social apps: send to a .night name from a chat app. */
export function SocialScene() {
  const panel = { to: NAME, balance: 320, amounts: [10, 25, 50], defaultAmount: 25 };
  return (
    <PlatformScene
      n="03"
      kicker="WALLETS & SOCIAL APPS"
      title={<>Send to a name, never an address.</>}
      points={["Look up @handle, email or .night", "ZK proof built right in the card", "Receipt says From: Hidden"]}
      tag="<RecipientInput /> + <SendPanel />"
    >
      <Browser url="app.lumen.chat/dm/nikkudotdev">
        <div style={{ display: "flex", height: "100%" }}>
          <div style={{ width: 380, borderRight: `1px solid ${C.line}`, padding: "26px 22px", display: "flex", flexDirection: "column", gap: 10, background: "#fbfaf7" }}>
            <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", padding: "0 10px 12px" }}>Messages</span>
            {CHATS.map((c) => (
              <div
                key={c.n}
                style={{
                  display: "flex",
                  gap: 14,
                  alignItems: "center",
                  padding: "14px 12px",
                  borderRadius: 16,
                  background: c.active ? C.white : "transparent",
                  boxShadow: c.active ? "0 0 0 1px rgba(10,10,10,0.07)" : "none",
                }}
              >
                <span style={{ width: 44, height: 44, borderRadius: 99, background: c.c, flex: "none" }} />
                <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontWeight: 700, fontSize: 17 }}>{c.n}</span>
                  <span style={{ fontSize: 15, color: C.graphite }}>{c.m}</span>
                </span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1, position: "relative", background: C.paper }}>
            <ShotTrack
              shots={[
                {
                  from: 0,
                  dur: 72,
                  el: (
                    <Shot enter zoom={1.22} typing={{ selector: "input", text: (f) => NAME.slice(0, Math.max(0, Math.floor((f - 14) / 3.2))) }}>
                      <RecipientInput resolve={resolveNow} debounceMs={60_000} defaultKind="username" />
                    </Shot>
                  ),
                },
                {
                  from: 64,
                  fade: 0,
                  dur: 66,
                  el: (
                    <Shot script={typeName} zoom={1.22}>
                      <RecipientInput resolve={resolveNow} debounceMs={0} defaultKind="username" />
                    </Shot>
                  ),
                },
                {
                  from: 122,
                  dur: 64,
                  el: (
                    <Shot zoom={1.22} cursor={{ target: "Send privately", at: 50 }}>
                      {(capture) => <SendPanel {...panel} onSend={capture} />}
                    </Shot>
                  ),
                },
                {
                  from: 178,
                  fade: 0,
                  dur: 90,
                  el: (
                    <Shot script={send} zoom={1.22} progress={proving}>
                      {(capture) => <SendPanel {...panel} onSend={capture} />}
                    </Shot>
                  ),
                },
                {
                  from: 262,
                  dur: 68,
                  el: (
                    <Shot script={send} zoom={1.22}>
                      <SendPanel {...panel} onSend={async () => ({ txId: "00a1f3c94e…" })} />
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
