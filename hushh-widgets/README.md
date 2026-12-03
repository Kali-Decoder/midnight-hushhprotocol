# hushh kit

Drop-in private payment widgets for Midnight apps, styled with the Hushh theme. Use them as
React components or as a script tag with no build step.

The widgets are **UI only**. They don't talk to a wallet, the SDK or the network. Every action
(tip, send, pay, look up a name) is a callback, or a DOM event in the script-tag build, so the
host app decides what happens. Wiring in `@nikku876/hushh-sdk` comes later.

## Run it

This folder is an npm workspace of the Hushh repo. From the repo root:

```bash
npm install
npm run kit:dev        # gallery at http://localhost:5174, embed test at /embed.html
npm run kit:test       # vitest + Testing Library
npm run kit:typecheck
npm run kit:build      # dist/index.js (+ .d.ts) and dist/hushh-kit.js (script tag)
```

## Live SDK testing (local only)

The gallery's **Live · SDK** section does real, read-only lookups on Midnight through
`@nikku876/hushh-sdk`. The SDK runs inside the Vite dev server (`dev/hushh-dev-api.ts`), not in
the page, and that bridge is never part of the published kit.

```bash
cp hushh-widgets/.env.example hushh-widgets/.env.local   # add the preprod indexer URL
npm run sdk:build                                         # the bridge loads the SDK's dist
npm run kit:dev
```

`HUSHH_NETWORK=local` uses the local Docker stack on `localhost:8088` instead. Endpoints:
`/api/hushh/status`, `/api/hushh/resolve?q=…&kind=username|email|night`, `/api/hushh/names`,
`/api/hushh/link?p=<claim link>`.

In your own app, `createResolver(reader)` turns a `HushhReader` into a `RecipientInput`
resolver, and `httpResolver(url)` does the same against a server that runs the SDK.

## Components

| Group | Component | What it does |
|---|---|---|
| Payments | `TipButton` | "Support @name" card: preset amounts, custom amount, one button |
| | `RecipientInput` | Pay-by-name: handle / email / `.night`, debounced lookup, found / no passport / error |
| | `SendPanel`, `SendModal` | Amount → proof progress → sent, inline or as a dialog |
| | `PayMeCard` | QR (rendered locally) + copy link + share on X |
| | `CheckoutButton` | "Pay with hushh" merchant card with invoice number |
| Gifts & links | `ClaimLink` | Open a claim link: amount, already-claimed check, claim with a filling proof button |
| Business | `InvoiceLink` | Amount + order reference → pay link with a hashed 16-byte ref, QR, copy, share |
| Identity | `PassportCard` | Passport holder, passkey, linked X and email |
| | `NameBadge` | Inline `name.night` chip with verified check |
| Utilities | `ProofProgress` | Seal / Prove / Submit, ring or bar |
| | `AmountPicker`, `Button`, `Chip`, `Badge`, `Avatar`, `Amount`, `QrCode` | Building blocks |
| | `HushhTheme` | Scopes styles; `mode` light/dark/auto, `radius` pill/round/sharp, `accent`, `symbol` |

## React

```tsx
import {HushhTheme, TipButton, SendModal} from "@nikku876/hushh-kit";

<HushhTheme mode="auto">
  <TipButton to="@nikkudotdev" amounts={[5, 10, 25]} onTip={(amount) => pay(amount)} />
  <SendModal
    open={open}
    onClose={close}
    to="@midnight_skills"
    balance={4084}
    onSend={async (amount, report) => {
      report({progress: 30, step: 1}); // drives the proof ring
      return {txId: await send(amount)};
    }}
  />
</HushhTheme>
```

Return a promise from any `on*` callback to show the busy state. Reject it to show the error
message in the widget.

## Script tag

```html
<script src="hushh-kit.js"></script>
<div data-widget="TipButton" data-to="nikkudotdev" data-amounts="5,10,25" data-mode="dark"></div>
<script>
  document.addEventListener("hushh:tip", (e) => {
    // e.detail.data = {amount, to}
    e.detail.respondWith(pay(e.detail.data.amount)); // optional: widget waits for this
  });
</script>
```

- Props come from `data-*` attributes (`data-default-amount` → `defaultAmount`).
- Theme per element: `data-mode`, `data-radius`, `data-accent`, `data-symbol`.
- Events: `hushh:tip`, `hushh:send` (`detail.data.report` drives progress), `hushh:pay`,
  `hushh:inspect-link` / `hushh:claim-link` (ClaimLink), `hushh:invoice` (InvoiceLink),
  `hushh:resolve` (answer with `respondWith(Promise<Recipient | null>)`), `hushh:resolved`,
  `hushh:copy`.
- `HushhKit.init()` mounts widgets added to the page later.

Styles are injected once, scoped under `.hk-root` and prefixed `hk-`, so they don't leak into
the host page or pick up its styles. Fonts (Plus Jakarta Sans, Geist Mono) are not loaded by the
kit. Add them to the page, or the widgets fall back to the system font.

## Layout

```
src/
  theme/       styles.ts (tokens + CSS), HushhTheme.tsx
  primitives/  Button, AmountPicker, Identity (Avatar, Badge, NameBadge, Amount), ProofProgress, QrCode
  widgets/     TipButton, RecipientInput, SendModal, PayMeCard, CheckoutButton, PassportCard
  embed/       script-tag entry + registry (data-* → props, actions → events)
demo/          gallery (index.html) and host-page embed test (embed.html), mock data only
test/          widget and embed tests
```

## Credits

The script-tag architecture (a `data-widget` registry, one React root, portals into each
element) started from [dappify-web3/widgets](https://github.com/dappify-web3/widgets) (MIT).
The thirdweb components were removed. Icons are from [Lucide](https://lucide.dev) (ISC).
