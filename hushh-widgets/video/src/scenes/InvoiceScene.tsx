import { InvoiceLink } from "../../../src";
import { Shot, ShotTrack, type Helpers } from "../Shot";
import { Browser, PlatformScene } from "../ui";
import { C, MONO } from "../theme";

const create = async (h: Helpers) => {
  await h.click("Create payment link");
  await h.wait(() => h.root.querySelector("[role=img] svg"), "QR code");
};

export const INVOICE_DURATION = 240;

const ROWS = [
  { id: "INV-2026-041", who: "Kestrel Labs", amt: "900", st: "Paid" },
  { id: "INV-2026-040", who: "Orbit Café", amt: "120", st: "Paid" },
  { id: "INV-2026-039", who: "Atlas DAO", amt: "2,400", st: "Paid" },
];

/** 04 · Freelancers & B2B: invoice link with a sealed payment reference. */
export function InvoiceScene() {
  const props = { to: "studio", defaultAmount: 1200, defaultReference: "INV-2026-042" };
  return (
    <PlatformScene
      n="04"
      kicker="FREELANCERS & B2B"
      title={<>One link per invoice.</>}
      points={["Amount + order id → link and QR", "Ref is an opaque 16-byte tag", "Client pays without seeing your wallet"]}
      tag="<InvoiceLink />"
    >
      <Browser url="ledger.studio/invoices/new">
        <div style={{ display: "flex", gap: 32, padding: "32px 36px", height: "100%" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
            <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>Invoices</span>
            <span style={{ fontSize: 16, color: C.graphite, marginBottom: 6 }}>October · Studio Ledger</span>
            {ROWS.map((r) => (
              <div key={r.id} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "16px 18px", borderRadius: 16, background: "#faf9f6", border: `1px solid ${C.line}` }}>
                <span style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700 }}>
                  {r.who}
                  <span>{r.amt}</span>
                </span>
                <span style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 13, color: C.graphite }}>
                  {r.id}
                  <span style={{ color: C.signal }}>● {r.st}</span>
                </span>
              </div>
            ))}
          </div>
          <div style={{ width: 468, position: "relative" }}>
            <ShotTrack
              align="flex-start"
              shots={[
                {
                  from: 0,
                  dur: 96,
                  el: (
                    <Shot enter cursor={{ target: "Create payment link", at: 78 }}>
                      <InvoiceLink {...props} />
                    </Shot>
                  ),
                },
                {
                  from: 86,
                  dur: 154,
                  el: (
                    <Shot script={create}>
                      <InvoiceLink {...props} />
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
