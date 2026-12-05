# Changelog

All notable changes to `@nikku876/hushh-kit`. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[semantic versioning](https://semver.org/). Beta releases are published under the `beta` npm tag.

## 0.1.0-beta.0 - Unreleased

First public beta.

### Widgets

- Payments: `TipButton`, `RecipientInput`, `SendPanel` / `SendModal`, `PayMeCard`, `CheckoutButton`.
- Links: `ClaimLink`, `InvoiceLink`.
- Identity: `PassportCard`, `NameBadge`.
- Utilities: `ProofProgress`, `HushhTheme` (light / dark / auto, radius, accent, token symbol).

### Integration

- React components (React 18 or 19), server-render safe.
- Script-tag build `dist/hushh-kit.js` (React bundled): `data-widget` elements and `hushh:*` DOM events,
  with types for the `HushhKit` global at `@nikku876/hushh-kit/embed`.
- SDK adapters with no SDK dependency: `createResolver`, `httpResolver`, `createLinkInspector`,
  `httpLinkInspector`.
- Link helpers: `parseClaimLink`, `claimUrl`, `invoiceUrl`, `refFromString` (16-byte payment reference).

### Known limits

- The widgets are UI only: payments run in your callbacks.
- Invoice references travel in the URL; sealing them into the payment note needs SDK note v2.
