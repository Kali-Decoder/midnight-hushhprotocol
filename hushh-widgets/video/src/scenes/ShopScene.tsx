import { CheckoutButton } from "../../../src";
import { forever, Shot, ShotTrack, type Helpers } from "../Shot";
import { Browser, Lines, PlatformScene } from "../ui";
import { C, MONO } from "../theme";

const pay = (h: Helpers) => h.click("Pay with hushh");

export const SHOP_DURATION = 270;

/** 02 · Online stores: product page with a CheckoutButton. */
export function ShopScene() {
  const props = {
    merchant: "Nightgate",
    item: "Midnight hoodie",
    detail: "Heavyweight · size M",
    amount: 48,
    invoiceId: "NG-2041",
    lines: [
      { label: "Hoodie", amount: 44 },
      { label: "Shipping", amount: 4 },
    ],
  };
  return (
    <PlatformScene
      n="02"
      kicker="ONLINE STORES"
      title={<>Checkout without the paper trail.</>}
      points={["Buyer identity stays hidden", "Invoice id rides with the payment", "Paid state in one callback"]}
      tag="<CheckoutButton />"
    >
      <Browser url="nightgate.store/checkout">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 36px", borderBottom: `1px solid ${C.line}` }}>
          <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>NIGHTGATE</span>
          <span style={{ fontFamily: MONO, fontSize: 14, color: C.graphite }}>Cart (1)</span>
        </div>
        <div style={{ display: "flex", gap: 36, padding: "34px 36px" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                height: 330,
                borderRadius: 20,
                background: "radial-gradient(circle at 30% 25%, #3a3d3b, #0a0a0a 70%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="170" height="170" viewBox="0 0 24 24" fill="none" stroke="#f4f2ed" strokeWidth="1.1" strokeLinejoin="round">
                <path d="M8 3 4 6v5h3v10h10V11h3V6l-4-3c-.5 1.7-2 3-4 3s-3.5-1.3-4-3Z" />
              </svg>
            </div>
            <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>Midnight hoodie</span>
            <span style={{ fontSize: 18, color: C.graphite }}>48 NIGHT · ships worldwide</span>
            <Lines widths={[100, 90, 70]} />
          </div>
          <div style={{ width: 468, position: "relative", height: 560 }}>
            <ShotTrack
              align="flex-start"
              shots={[
                {
                  from: 0,
                  dur: 96,
                  el: (
                    <Shot enter cursor={{ target: "Pay with hushh", at: 80 }}>
                      <CheckoutButton {...props} onPay={forever} />
                    </Shot>
                  ),
                },
                {
                  from: 84,
                  fade: 0,
                  dur: 76,
                  el: (
                    <Shot script={pay}>
                      <CheckoutButton {...props} onPay={forever} />
                    </Shot>
                  ),
                },
                {
                  from: 152,
                  dur: 118,
                  el: (
                    <Shot script={pay}>
                      <CheckoutButton {...props} onPay={async () => {}} />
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
