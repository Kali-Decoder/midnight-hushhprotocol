# Hushh kit: build plan

Hushh is moving from a single app to a **kit** that other Midnight apps embed: an SDK, React
widgets, web components, and hosted pages for anything that needs a passport. On top of the kit
come the business features: invoices, checkout, webhooks, payroll and refunds.

Two constraints shape the whole plan.

1. **Contract changes mean a redeploy.** A redeploy means new addresses, new Vercel env vars,
   and a vault whose inbox starts empty. So the plan avoids contract changes where it can, and
   puts every vault change it does need (batching, view tags, refunds) into **one vault v2
   deploy**.
2. **Passkeys belong to the site that created them.** A passport passkey made on
   `hushh.accuracy.wtf` can't be used directly on another site. So every widget is either
   *inline* (runs in the host app with the host's wallet) or *hosted* (runs on the Hushh domain
   in an iframe or popup). See [Inline vs hosted](#inline-vs-hosted).

---

## Packages and repo layout

| Package | What it is | Status |
|---|---|---|
| `@nikku876/hushh-sdk` | resolve, pay, pay links, scan, claim; later refs, invoices, refunds | in `packages/sdk`, 0.1.0 ready to publish |
| `hushh-tokens` | colours, radius, fonts, light and dark themes, as CSS variables and TS | new |
| `hushh-react` | headless hooks (`useResolve`, `useSend`, …) and styled widgets on top of them | new |
| `hushh-elements` | web components (`<hushh-tip>`, …) built from the React widgets, for sites without React | new |
| `hushh-merchant` | Node watcher: scans payments with a view key and sends signed webhooks | new (Phase 3) |

Package names other than the SDK depend on the npm scope decision (see [Decisions
needed](#decisions-needed)). Until then, read them as `@<scope>/hushh-*`.

```
midnight-hushh-protocol/          npm workspaces (root package.json)
├─ packages/
│  ├─ sdk/          protocol logic, no UI
│  ├─ tokens/       design tokens taken from the current app theme
│  ├─ react/        hooks + widgets
│  ├─ elements/     web components
│  └─ merchant/     watcher + webhooks (Phase 3)
├─ apps/
│  ├─ storybook/    every widget, every state
│  └─ playground/   demo site + copy-paste snippets (Phase 5)
├─ midnight/        Compact contracts, deploy scripts, e2e
└─ frontend/        the Hushh app, rebuilt on the kit; also serves /embed/* hosted pages
```

**Tooling.** Stay on npm workspaces rather than moving to pnpm + Turborepo. The SDK already
builds and tests this way, and a migration buys nothing until the build is slow. The frontend
(currently its own pnpm project) joins the workspace when it switches from the path alias to the
package. Versioning with changesets.

Every widget comes in **two layers**:
- a **hook with no UI** (`useResolve()`, `useSend()`, `useInbox()`, `useGift()`), so apps can
  build their own UI;
- a **styled widget** on top (`<RecipientInput/>`, `<SendModal/>`, `<TipButton/>`), which is
  what most apps will use.

---

## Inline vs hosted

| Mode | How it works | Widgets |
|---|---|---|
| **Inline** (in the host app's page) | Uses the host's wallet connector (1AM). No passkey needed. | RecipientInput, SendModal, TipButton, PassportCard, NameBadge, GiftCreator, ReceiptCard, InvoiceLink, CheckoutButton, PaymentStatus, BatchPayout, Lookout |
| **Hosted** (iframe or popup on the Hushh domain) | Needs the user's passport keys: sign-in, decrypting the inbox, claiming. | Passkey sign-in, Inbox, ClaimLink, ScratchClaim, ConnectSocials |

Browsers can allow passkey use inside a cross-origin iframe
(`allow="publickey-credentials-get"`), but support and the PRF extension behave differently
across browsers. **Spike this in Phase 0** before building any hosted widget. A popup is the
fallback, and every hosted widget must support it either way.

---

## Phase 0: foundations (week 1)

**Already done**
- ✅ SDK moved to `packages/sdk`, built with tsup to ESM + `.d.ts`. `@midnightntwrk/*` packages
  are peer deps; `compact-runtime` is pinned exactly.
- ✅ `Hushh.connect` / `HushhReader` with `resolve`, `pay`, `payLink`, `scan`, `claim`,
  `claimLink`, `findLink`.
- ✅ Network registry generated from `midnight/deployments/*.json`
  (`packages/sdk/src/networks.generated.ts`). Integrators never paste contract addresses.
- ✅ ZK keys are not bundled. The SDK takes zk asset URLs.
- ✅ CI publishes on `sdk-v*` tags (`.github/workflows/sdk.yml`).

**Still to do**
- Publish `@nikku876/hushh-sdk@0.1.0` (needs a 2FA-bypass token or an OTP).
- Move what's left of the protocol logic out of `frontend/src/lib/api.ts` (registration,
  attestation and social-link wrappers) so `api.ts` is only a UI adapter (wallet, toasts,
  progress).
- Switch the frontend from the tsconfig/webpack path alias to the workspace package.
- `packages/tokens`: taken from the current theme **without changing colours or fonts**.
- `packages/react`: `<HushhProvider>` (network, wallet connector, theme) and `<HushhTheme>`.
- Shared primitives: Button, Pill, AmountPicker, ProofProgress, NameBadge.
- Storybook and changesets.
- **Spike:** a hosted page at `/embed/test`, embedded from another origin, that signs in with
  the passkey and derives keys. Test in Chrome, Safari and Firefox. Record the result as the
  inline-vs-hosted decision.

**Done when** the Hushh app works with all its protocol logic coming from the SDK package, and
the iframe-vs-popup question has an answer.

---

## Phase 1: core widgets (weeks 2–3, no contract change)

1. `<RecipientInput/>` + `useResolve()`: live lookup of `@handle`, `name.night` or email, an
   owner check, and a "no passport yet" state that offers a pay link.
2. `<SendModal/>` + `useSend()`: confirm card, proving progress, success, errors.
3. `<TipButton/>`: preset amounts that open the SendModal.
4. `<PassportCard/>` and `<NameBadge/>`: read-only identity.
5. `<Inbox/>` (hosted): Unclaimed / Gift cards / Claimed, and the claim.

Rebuild the matching screens in the Hushh app with these components.

**Done when** a plain HTML test page on another origin can tip `@midnight_skills`, and the
recipient claims it through the hosted Inbox.

---

## Phase 2: gifts, links, references and invoices (week 4, no contract change)

### Gift widgets
- `<GiftCreator/>`: amount, message, and a claim link (built on `payLink`).
- `<ScratchClaim/>` (hosted) and `<ClaimLink/>`: open and claim a link.
- `<ReceiptCard/>`: Copy image / Share on X.

### Payment references: they fit in the current 64-byte sealed note
**Goal.** A business like Nightgate gives each customer their own pay link. When a payment
arrives, it knows which account to credit.

The note plaintext is 48 bytes (`packages/sdk/src/notes.ts`):

| Bytes | v1 (today) | v2 (proposed) |
|---|---|---|
| 0..8 | magic `HUSHHv1\0` | `[0]` version byte `0x02` |
| 8..16 | amount (u64) | — |
| 16..48 | rho (32 B, top byte always 0) | `[1..32)` rho (31 B) |
| — | — | `[32..48)` **ref, 16 bytes** |

v2 drops two things, and loses nothing by it:
- **The amount.** The UI already shows the on-chain amount, not the ciphertext's, so the copy
  in the note is unused.
- **Most of the magic.** `nacl.box` already authenticates the plaintext, so one version byte is
  enough to tell the formats apart.

`randomRho()` already returns only 31 bytes, so rho is unchanged. `SealedNote.box` stays
`Bytes<64>`, so the vault is untouched and old tips still decrypt (`openTip` branches on the
format).

Work:
- `sealTip` / `openTip` / `scanInbox` handle v1 and v2. `OwnedTip` gets `ref?: Uint8Array`.
- The ref is **opaque 16 bytes**. `refFromString(id)` returns the first 16 bytes of
  `sha256("hushh:ref:v1" || id)`, so integrators can pass their own customer or invoice IDs.
  Only the recipient can read it: it is encrypted to their key and never public.
- Pay links: `/@nightgate?ref=<base64url>&amount=…` (extend `frontend/src/lib/payLink.ts`). The
  send flow carries the ref through to `pay()`. QR posters get the same parameter.
- **Invoice** = `{ to, amount, ref, expiresAt? }`, encoded into the link. Expiry and exact
  amount are checked by the merchant, not the chain. A payment is "valid for invoice X" when its
  ref matches and the on-chain amount is at least the invoice amount.
- `<InvoiceLink/>`: build and share an invoice link or QR.
- Merchant inbox view: tips grouped by ref, plus CSV export.

Honest limits to put in the docs:
- The amount and the payer's wallet are public, as they are today.
- Anyone can send a payment carrying any ref. That only ever credits the account it names, and
  it uses the payer's own money, so it is harmless. Merchants must still check the on-chain
  amount.

**Done when** a gift link made on a third-party page can be scratched and claimed in the hosted
flow, and a test merchant sees payments grouped by ref.

---

## Phase 3: checkout and webhooks (weeks 5–6, no contract change)

### Checkout
- Hosted page `/checkout?invoice=<encoded>&return=<url>`. It shows the merchant's `.night` name
  and avatar, the amount, and Connect + Pay. On success it redirects to
  `return?status=paid&tx=…&ref=…`.
- `<CheckoutButton/>` ("Pay with Hushh") in `hushh-react` and as a web component. It opens the
  checkout in a popup and resolves a promise with `{ txId, ref }`.
- `<PaymentStatus/>`: shows pending → confirmed for a given ref.
- **The redirect is not proof of payment.** Merchants confirm through the watcher below.

### Watcher and webhooks: key separation is what makes this safe
A passport already derives **separate keys** from the passkey master secret
(`packages/sdk/src/keys.ts`):
- **View key** (`x25519` box secret): can decrypt notes and read refs, but **cannot claim**.
- **Spend key** (`tipKey`): needed to claim.

So a server can watch payments with only the view key. If that server is compromised, the
attacker learns who paid, but cannot take the funds.

- Add `exportViewKey()` to the passport, plus an "API / Developers" section on the account page
  to show it once.
- **`hushh-merchant`** (Node). It subscribes to vault `contractActions` on the indexer, scans
  each new inbox entry with the view key, waits N blocks for finality, and then POSTs:
  ```json
  { "event": "payment.received", "ref": "…", "amount": "5000000",
    "commitment": "…", "txId": "…", "block": 123, "inboxIndex": 42 }
  ```
  Each POST carries an HMAC-SHA256 signature header. The webhook says *paid*, never *who* paid.
  Retries back off. Deliveries are idempotent on `commitment`, and the watcher keeps a
  persistent `inboxIndex` cursor.
- **Ship self-hosted first** (the merchant keeps their own view key). A Hushh-hosted watcher
  is an optional later service. It means Hushh holds merchant view keys, and the docs must say
  so plainly.
- Merchant sweep: an auto-claim job using the spend key, kept separate from the watcher. Until
  vault v2, that's one claim transaction per tip.

### Inbox scanning has to scale
`scanInbox` trial-decrypts the **whole** inbox on every call, so the cost grows with every tip
anyone sends.
- Now: incremental scans from a saved cursor (`fromIndex`), cached in the browser, in the
  hosted Inbox and in the merchant watcher.
- Vault v2: a **view tag** (below).

**Done when** a test merchant (or Nightgate) accepts a checkout payment and credits the right
account from the webhook.

---

## Phase 4: vault v2, the one redeploy (weeks 7–8)

### Contract changes, all in one deploy
| Change | Why | Widgets it unlocks |
|---|---|---|
| `deposit_batch(N)`: N commitments, amounts and notes, one `receiveUnshielded` of the sum | Payroll and group payouts in one transaction | `<BatchPayout/>`, `<GroupGift/>` |
| `claim_batch(N)`: claim up to N owned tips to one wallet | Merchant sweeps; recipients with many tips | "Claim all" in Inbox |
| `view_tag: Bytes<1>` on `InboxEntry` | Clients skip about 255/256 of entries without `nacl.box.open` | faster Inbox |
| **Refund after expiry**: each deposit can carry a refund commitment and an expiry; the sender reclaims an unclaimed deposit after expiry by proving the refund secret | Safety net that makes gifts and pay links comfortable to send | refund in `<ReceiptCard/>`, `useGift()` |

Refund details to settle in the contract work:
- The refund secret is generated by the SDK at send time and returned to the sender (stored in
  the sender's local history, like pay-link secrets today). The payer may not have a passport,
  so it can't depend on passport keys.
- Claim and refund are mutually exclusive: whichever happens first spends the deposit.
- The expiry check needs a block-time comparison in the circuit. Confirm the exact Compact
  standard-library function against the current compiler before writing it.
- Privacy: a refund links back to its deposit, just as a claim does today (plain-map design).

N is fixed per circuit, because Compact circuits have a fixed size; pad unused slots. Pick N by
measuring prover-key size and proving time (say 4 / 8 / 16). Remember how large the ECDSA
prover key got. Every contract change goes through compile, simulator tests
(`packages/sdk/test/vault.test.ts`) and the verify flow before deploy. The claim check stays a
plain map.

Migration: the SDK reads **both** vaults (v1 is read-only). The Inbox scans v1 and v2 so no old
tip is lost. Only new deposits go to v2.

### Payroll / grants product
- An organisation is a passport (an org `.night` name). It uploads a CSV of `@handle |
  name.night | email, amount, memo-ref` into `<BatchPayout/>`.
- Recipients with a passport get a sealed tip. Recipients without one get a claim link,
  delivered by email or DM by the org.
- Chunk the payout into `deposit_batch` calls. Keep a local payout manifest (ref → recipient)
  for the org's own books. It is never published.
- **Privacy, stated plainly:** observers see that the org's wallet paid N tips with these
  amounts. They do **not** see who the recipients are. When a recipient claims, that claim can
  be linked to its deposit (plain-map design), so "the org paid wallet W" becomes visible at
  claim time. Don't market this as hiding amounts or as fully unlinkable.

**Done when** v2 is deployed to preprod, old v1 tips still show and claim, a batch payout of N
recipients lands in one transaction, and an expired gift can be refunded.

---

## Phase 5: ship to other teams (weeks 9–10)

- **SDK 1.0.** The contract version is the SDK major: vault v2 → SDK 1.0. Publish the SDK,
  `hushh-react`, `hushh-elements` and `hushh-merchant` with provenance.
- Remaining widgets: `<Lookout/>`, `<ConnectSocials/>` (hosted), `<HushhBell/>`.
- **Playground site:** quickstart (resolve + pay in about 20 lines), every widget live with
  copy-paste snippets, invoices, checkout, webhooks, payroll, and a privacy model page that
  reuses the README's "Private / Not private" section.
- Example integrations: a Nightgate-style account-crediting server (watcher + webhook → DB) and
  a Next.js checkout button.
- CI: typecheck, simulator tests, Storybook build, and a localnet e2e
  (`midnight/src/node/e2e.ts`) on every release.
- Pilot integrations with 2–3 Midnight apps (a wallet, Nightgate, a community or DAO).

**Done when** at least two outside apps are live with Hushh widgets.

---

## Rules every widget follows

- **Privacy defaults built in:** no fallback to a plain wallet address, the sender is never
  shown, and an owner freshness check runs right before every send.
- **Every state in Storybook:** loading, resolving, not found, stale owner, proving, success,
  error, wallet missing.
- **Accessible and themeable:** keyboard support and ARIA labels, light and dark, all styling
  through tokens.
- **Small bundles:** proving and contract code load only when a send or claim starts.

## Who does what (team of two or three)

- **SDK and contracts:** finishing extraction, refs, merchant watcher, vault v2 (batch, view
  tags, refunds).
- **UI:** tokens, primitives, widgets, Storybook, playground.
- **Shared:** hosted embed pages, the iframe spike, pilot integrations, docs.

---

## Sequence at a glance

| Phase | Weeks | Contract change | Unlocks |
|---|---|---|---|
| 0 Foundations | 1 | none | SDK 0.1 on npm; kit scaffolding; iframe-vs-popup answer |
| 1 Core widgets | 2–3 | none | outside sites can tip and recipients claim |
| 2 Gifts, refs, invoices | 4 | none (note v2) | gift links; per-customer crediting |
| 3 Checkout + webhooks | 5–6 | none | "Pay with Hushh" for apps |
| 4 Vault v2 + payroll | 7–8 | **one redeploy** | batch payouts, sweeps, fast scan, refunds |
| 5 SDK 1.0 + playground + pilots | 9–10 | — | other Midnight apps build on Hushh |

## Decisions needed

1. **npm scope.** Create the `hushh` npm org (for `@hushh/sdk`, `@hushh/react`, …) or stay on
   `@nikku876/hushh-*`? Decide before publishing a second package: renaming later breaks
   everyone who installed the old names.
2. **Iframe or popup** for hosted widgets. Decided by the Phase 0 spike.
3. **Ref size.** Is 16 bytes enough? Yes for hashed IDs; it rules out free-text memos. Longer
   memos would need a bigger `box` in vault v2.
4. **Hosted watcher.** Self-hosted only, or also a Hushh-hosted watcher that holds merchant view
   keys?
5. **Batch size N** for `deposit_batch` / `claim_batch`. Decide after measuring prover keys.
6. **Refund expiry.** Default expiry for gifts and pay links (for example 30 days), and whether
   senders can pick "never".
7. **License.** The SDK is `UNLICENSED`. Pick an open licence (MIT or Apache-2.0) before other
   teams build on it.
