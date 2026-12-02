# Hushh for business and developers: build plan

Four features, ordered so each one builds on the last:

1. Payment references and invoices
2. "Pay with Hushh" checkout and webhooks
3. Private payroll and grants
4. Published `@nikku876/hushh-sdk`

The plan is built around one constraint. **Contract changes mean a redeploy.** That means new
addresses, new Vercel env vars, and a vault whose inbox starts empty. So the work avoids
contract changes where it can, and puts every vault change it does need into a single
**vault v2** deploy.

---

## Phase 0: make the SDK the only integration point

The rest of the plan needs this first. Every later feature is an SDK function first and UI
second.

Today the SDK lives at `midnight/src/sdk`. The frontend pulls it in through a tsconfig path
alias (`frontend/tsconfig.json`, `frontend/next.config.ts`). Some protocol logic also sits in
`frontend/src/lib/api.ts`: resolve, send, link tips and claim-link encoding.

- Move protocol logic out of `frontend/src/lib/api.ts` and into the SDK. Keep `api.ts` as a
  thin UI adapter (wallet, toasts, progress).
- Split it into a workspace package, `packages/sdk` (`@nikku876/hushh-sdk`), built with tsup to ESM and
  `.d.ts`. Declare the `@midnightntwrk/*` packages as **peer deps**, pinned to the Ledger 9 set
  in the README, so apps don't end up with two copies of the runtime.
- Add a **network registry** inside the SDK: `{ preprod: { registry, vault }, local: … }`,
  generated from `midnight/deployments/*.json`. Integrators should never paste contract
  addresses.
- Don't bundle ZK keys. They're large, so the SDK takes a `zkConfigProvider` and documents the
  hosted key URL (the same assets `scripts/sync-zk.mjs` copies).

Target API, version 0.x:

```ts
const hushh = await Hushh.connect({ network: 'preprod', providers });
await hushh.resolve('@alice' | 'alice.night');      // -> { name, tipPk, encPk } | null
await hushh.pay({ to: '@alice', amount, ref? });     // -> { txId, commitment }
await hushh.payLink({ amount, ref? });               // claim link for someone without a passport
await hushh.scan(viewKey, { fromIndex? });           // -> tips (+ ref), with a resume cursor
await hushh.claim(tip, spendKey, recipientWallet);
```

**Done when** the frontend imports only `@nikku876/hushh-sdk` and no longer uses the path alias.

---

## Phase 1: payment references and invoices (no contract change)

**Goal.** A business like Nightgate gives each customer their own pay link. When a payment
arrives, it knows which account to credit.

**Key finding: a reference fits in the current 64-byte sealed note.** The note plaintext is
48 bytes (`midnight/src/sdk/notes.ts`):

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
- The ref is **opaque 16 bytes**. The SDK helper `refFromString(id)` returns the first 16 bytes
  of `sha256("hushh:ref:v1" || id)`, so integrators can pass their own customer or invoice IDs.
  Only the recipient can read it. It is encrypted to their key and never public.
- Pay links: `/@nightgate?ref=<base64url>&amount=…` (extend `frontend/src/lib/payLink.ts`). The
  send form carries the ref through to `pay()`. QR posters get the same parameter.
- **Invoice** = `{ to, amount, ref, expiresAt? }`, encoded into the link. Expiry and exact
  amount are checked by the merchant, not the chain. A payment is "valid for invoice X" when its
  ref matches and the on-chain amount is at least the invoice amount.
- Merchant inbox view: tips grouped by ref, plus CSV export.

Honest limits to put in the docs:
- The amount and the payer's wallet are public, as they are today.
- Anyone can send a payment carrying any ref. That only ever credits the account it names, and
  it uses the payer's own money, so it is harmless. Merchants must still check the on-chain
  amount.

---

## Phase 2: "Pay with Hushh" checkout and webhooks

### Checkout
- Hosted page `/checkout?invoice=<encoded>&return=<url>`. It shows the merchant's `.night` name
  and avatar, the amount, and Connect + Pay. On success it redirects to
  `return?status=paid&tx=…&ref=…`.
- Embeddable button: a small `hushh-button.js` (or `@hushh/checkout`) that opens the checkout
  in a popup and resolves a promise with `{ txId, ref }`.
- **The redirect is not proof of payment.** Merchants confirm through the watcher below.

### Watcher and webhooks: key separation is what makes this safe
A passport already derives **separate keys** from the passkey master secret
(`midnight/src/sdk/keys.ts`):

- **View key** (`x25519` box secret): can decrypt notes and read refs, but **cannot claim**.
- **Spend key** (`tipKey`): needed to claim.

So a server can watch payments with only the view key. If that server is compromised, the
attacker learns who paid, but cannot take the funds.

- Add `exportViewKey()` to the passport, plus an "API / Developers" section on the account page
  to show it once.
- New package **`@hushh/merchant`** (Node). It subscribes to vault `contractActions` on the
  indexer, scans each new inbox entry with the view key, waits N blocks for finality, and then
  POSTs:
  ```json
  { "event": "payment.received", "ref": "…", "amount": "5000000",
    "commitment": "…", "txId": "…", "block": 123, "inboxIndex": 42 }
  ```
  Each POST carries an HMAC-SHA256 signature header. Retries back off. Deliveries are
  idempotent on `commitment`, and the watcher keeps a persistent `inboxIndex` cursor.
- **Ship self-hosted first** (the merchant keeps their own view key). A Hushh-hosted watcher
  is an optional later service. It means Hushh holds merchant view keys, and that tradeoff has
  to be stated plainly in the docs.
- Merchant sweep: an auto-claim job using the spend key, kept separate from the watcher. Until
  vault v2, that's one claim transaction per tip.

### Inbox scanning has to scale
`scanInbox` trial-decrypts the **whole** inbox on every call, so the cost grows with every
tip anyone sends. Two fixes:
- Now: incremental scans from a saved cursor (`fromIndex`), cached in the browser and in the
  merchant watcher.
- Vault v2: a **view tag** (1 byte from the shared secret, stored next to the ciphertext).
  Clients then skip about 255/256 of entries without running `nacl.box.open`.

---

## Phase 3: vault v2 (the one redeploy) and payroll / grants

### Contract changes, all in one deploy
| Change | Why |
|---|---|
| `deposit_batch(N)`: N commitments, amounts and notes, one `receiveUnshielded` of the sum | Payroll in one transaction; cheaper checkout settlement |
| `claim_batch(N)`: claim up to N owned tips to one wallet | Merchant sweeps and payroll recipients with many tips |
| `view_tag: Bytes<1>` on `InboxEntry` | Faster scanning (Phase 2) |

N is fixed per circuit, because Compact circuits have fixed size; pad unused slots. Pick N by
measuring prover-key size and proving time (say 4 / 8 / 16). Remember how large the ECDSA
prover key got. Every contract change goes through compile, simulator tests
(`midnight/test/vault.test.ts`), and the verify flow before deploy. The claim check stays a
plain map.

Migration: the SDK reads **both** vaults (v1 is read-only). The inbox scans v1 and v2 so no old
tip is lost. Only new deposits go to v2.

### Payroll / grants product
- An organisation is a passport (an org `.night` name). Upload a CSV of `@handle | name.night |
  email, amount, memo-ref`.
- Recipients with a passport get a sealed tip. Recipients without one get a claim link,
  delivered by email or DM by the org.
- Chunk the payout into `deposit_batch` calls. Keep a local payout manifest (ref → recipient)
  for the org's own books. It is never published.
- **Privacy, stated plainly:** observers see that the org's wallet paid N tips with these
  amounts. They do **not** see who the recipients are. When a recipient claims, that claim can
  be linked to its deposit (plain-map design), so "the org paid wallet W" becomes visible at
  claim time. Don't market this as hiding amounts or as fully unlinkable.

---

## Phase 4: `@nikku876/hushh-sdk` 1.0 on npm

- Claim the `@hushh` npm scope. Publish `@nikku876/hushh-sdk`, `@hushh/merchant`, `@hushh/checkout`.
- Use semver, with the **contract version in the SDK major**: vault v2 → SDK 1.0.
- Docs site pages: quickstart (resolve + pay in about 20 lines), invoices, checkout, webhooks,
  payroll, and a privacy model page that reuses the README's "Private / Not private" section.
- Example integrations: a Nightgate-style account-crediting server (watcher + webhook → DB),
  and a Next.js checkout button.
- CI: typecheck, simulator tests and a localnet e2e (`midnight/src/node/e2e.ts`) on every SDK
  release. Publish with provenance.

---

## Sequence at a glance

| Phase | Contract change | Unlocks |
|---|---|---|
| 0 SDK extraction (publish 0.x early) | none | Nightgate can integrate today |
| 1 Refs + invoices | none (note v2) | per-customer crediting |
| 2 Checkout + watcher/webhooks | none | "Pay with Hushh" for apps |
| 3 Vault v2 + payroll | **one redeploy** | batch payouts, sweeps, fast scan |
| 4 SDK 1.0 + docs | — | other Midnight apps build on Hushh |

## Decisions needed
1. **Ref size.** Is 16 bytes enough? (Yes for hashed IDs; it rules out free-text memos.) Longer
   memos would need a bigger `box` in vault v2.
2. **Hosted watcher.** Self-hosted only, or also offer a Hushh-hosted watcher that holds
   merchant view keys?
3. **Batch size N** for `deposit_batch` / `claim_batch`. Decide after measuring prover keys.
4. **npm scope** `@hushh`: is it available or already owned?
5. **Refunds.** The chain doesn't know the payer's identity. Should invoices carry an optional
   refund `.night` name, sealed in the note?
