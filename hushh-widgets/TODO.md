# Hushh kit: component status

Last updated 2026-12-03 (ClaimLink and InvoiceLink added). Covers the 22 components on the kit reference sheet.

**Legend:** ✅ done · 🟡 partly done · ❌ not started · — not applicable

**Columns:**
- **Built:** the component exists in `src/` and is exported.
- **Tested:** unit tests in `test/` cover its main states. 🟡 means some states are untested; the gaps are listed.
- **Embed:** it can be used from the script tag (`data-widget="…"`).
- **SDK:** it is connected to `@nikku876/hushh-sdk` and shows or changes real Midnight data. The connection is read-only for now and works only through the local dev bridge.
- **Gallery:** it has a Preview / Code entry in `demo/`.

## Summary

| | Count |
|---|---|
| Built | 11 of 22 |
| Fully tested | 6 of 22 |
| Integrated with the SDK | 3 of 22, read-only |
| Not started | 11 of 22 |

## Payments

| # | Component | Built | Tested | Embed | SDK | Gallery | What's missing |
|---|---|---|---|---|---|---|---|
| 01 | `TipButton` | ✅ | ✅ | ✅ | ❌ | ✅ | Real payment through the 1AM wallet (`Hushh.pay`) |
| 02 | `RecipientInput` | ✅ | ✅ | ✅ | ✅ read | ✅ | Embed test for the `hushh:resolve` event |
| 03 | `SendPanel` / `SendModal` | ✅ | 🟡 | 🟡 | ❌ | ✅ | **Tests:** error then Try again, "Not enough NIGHT", modal backdrop click. **Embed:** `SendPanel` only; `SendModal` isn't in the embed. **SDK:** real payment and real proof progress. |
| 04 | `PayMeCard` | ✅ | 🟡 | ✅ | ❌ | ✅ | **Tests:** Share button. **SDK:** build the pay link from the SDK, with payment references once roadmap Phase 2 lands. |
| 05 | `CheckoutButton` | ✅ | 🟡 | ✅ | ❌ | ✅ | **Tests:** `lines` breakdown, error state. **SDK:** checkout payment, plus webhook / payment status (roadmap Phase 3). |

## Gifts & links

| # | Component | Built | Tested | Embed | SDK | Gallery | What's missing |
|---|---|---|---|---|---|---|---|
| 06 | `GiftCreator` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Uses `payLink` from the SDK. |
| 07 | `ScratchClaim` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Hosted page (needs the passkey); uses `findLink` / `claimLink`. |
| 08 | `GroupGift` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Needs `deposit_batch` (vault v2). |
| 09 | `ClaimLink` | ✅ | ✅ | ✅ | 🟡 read | ✅ | **SDK:** reading a link (`findLink`) is live through the dev bridge. Claiming (`claimLink`) needs the wallet + in-browser proving. |

## Identity

| # | Component | Built | Tested | Embed | SDK | Gallery | What's missing |
|---|---|---|---|---|---|---|---|
| 10 | `PassportCard` | ✅ | 🟡 | ✅ | ✅ read | ✅ | **Tests:** "On-chain" badge when `unlocked` isn't passed, pointer tilt, `issued`. **SDK:** "Unlocked" state from the user's own passkey (hosted). |
| 11 | `NameBadge` | ✅ | ✅ | ✅ | ❌ | ✅ | Read the verified state from the registry instead of a prop. |
| 12 | `ConnectSocials` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Hosted page; uses the X / email attestation flow. |
| 13 | `PassportSignIn` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Hosted page; blocked on the passkey-in-iframe spike. |

## Receiving

| # | Component | Built | Tested | Embed | SDK | Gallery | What's missing |
|---|---|---|---|---|---|---|---|
| 14 | `Inbox` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Hosted page; uses `scan` + `claim`. |
| 15 | `HushhBell` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Polls `scan` with a cursor. |
| 16 | `ReceiptCard` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Copy image / Share on X. (`SendPanel`'s success screen is a start.) |

## Business & organisations

| # | Component | Built | Tested | Embed | SDK | Gallery | What's missing |
|---|---|---|---|---|---|---|---|
| 17 | `InvoiceLink` | ✅ | ✅ | ✅ | ❌ | ✅ | Builds a real `/@name?amount=…&ref=…` link with the roadmap's 16-byte ref. **SDK:** the ref must be sealed into the payment note (note v2, roadmap Phase 2); "paid" webhooks need the merchant watcher (Phase 3). |
| 18 | `BatchPayout` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Needs `deposit_batch` (vault v2). |
| 19 | `PaymentStatus` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Needs the merchant watcher (roadmap Phase 3). |
| 20 | `Lookout` | ❌ | ❌ | ❌ | ❌ | ❌ | Everything. Mostly `RecipientInput` + resolve; could be built next. |

## Utilities

| # | Component | Built | Tested | Embed | SDK | Gallery | What's missing |
|---|---|---|---|---|---|---|---|
| 21 | `ProofProgress` | ✅ | ✅ | ✅ | ❌ | ✅ | Driven by real proving progress once payments are wired. |
| 22 | `HushhTheme` | ✅ | ✅ | ✅ | — | 🟡 | Gallery has no theme demo (the switcher was removed on request). |

Primitives used inside the widgets:

| Primitive | Tested | Note |
|---|---|---|
| `AmountPicker` | ✅ | Both variants tested directly |
| `Button`, `Chip`, `Badge`, `Avatar`, `Amount` | 🟡 | Only tested through widgets, no tests of their own |
| `Person`, `PrivacyNote`, `QrCode` | 🟡 | Only tested through widgets |

## Infrastructure

| Piece | Built | Tested | What's missing |
|---|---|---|---|
| Script-tag embed runtime (`src/embed/`) | ✅ | ✅ | — |
| SDK glue (`src/sdk.ts`) | ✅ | ✅ | — |
| Local SDK dev bridge (`dev/hushh-dev-api.ts`) | ✅ | ❌ | Endpoint tests (`/status`, `/resolve`, `/names`, `/link`), missing-indexer error, 15 s cache. Checked by hand against preprod only. |
| Claim link + invoice helpers (`src/links.ts`) | ✅ | ✅ | — |
| Coverage reporting | ❌ | — | Add `@vitest/coverage-v8` and set a threshold |
| Browser SDK (payments in the page) | ❌ | ❌ | Load the Midnight WASM in Vite and add a 1AM wallet connector. Needed for every ❌ in the SDK column. |
| Publishing | ✅ | ✅ | MIT. `0.1.0-beta.0` ready; released by `.github/workflows/packages.yml` on `kit-v*` tags (see RELEASING.md). CI checks publint, attw and a tarball install + SSR smoke test. First publish pending. |

## Next up

**Close the test gaps in what's built**
- [ ] `SendPanel`: error then Try again; "Not enough NIGHT"; `SendModal` backdrop click
- [ ] `CheckoutButton`: `lines` breakdown; error state
- [ ] `PayMeCard`: Share opens an X post or calls `onShare`
- [ ] `PassportCard`: "On-chain" / "Unlocked" / "Locked" badge; `issued`
- [ ] Embed: `hushh:resolve` and `hushh:send` round trips
- [ ] Dev bridge: endpoint tests with a fake reader
- [ ] Coverage reporting with a threshold

**First real payments (SDK, local / preprod)**
- [ ] Browser SDK in Vite (WASM) + 1AM wallet connection
- [ ] `TipButton` → `Hushh.pay`
- [ ] `SendPanel` → `Hushh.pay` with real proof progress
- [ ] `ProofProgress` driven by real proving

**Next widgets (no contract change needed)**
- [ ] `Lookout`
- [ ] `ReceiptCard`
- [ ] `GiftCreator` (SDK `payLink`)
- [ ] `ClaimLink` claim step (SDK `claimLink`, needs wallet)
- [ ] `Inbox` (hosted)
