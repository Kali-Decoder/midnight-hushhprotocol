// Glue between @nikku876/hushh-sdk and the widgets.
//
// Typed structurally, so the kit doesn't depend on the SDK package: pass in a
// HushhReader (or anything with the same `resolve`) and get back the callbacks
// the widgets expect.
//
//   import {HushhReader} from "@nikku876/hushh-sdk";
//   const reader = HushhReader.reader({network: "preprod", publicDataProvider});
//   <RecipientInput resolve={createResolver(reader)} />

import type {Recipient, RecipientKind} from "./types";
import type {ClaimLinkInfo} from "./widgets/ClaimLink";

/** NIGHT has 6 decimals: 1 NIGHT = 1_000_000 base units. */
export const NIGHT_DECIMALS = 6;

/** Base units (bigint) → whole NIGHT for display. */
export function fromUnits(units: bigint, decimals = NIGHT_DECIMALS): number {
  return Number(units) / 10 ** decimals;
}

/** The fields of the SDK's NameRecord the widgets use. */
export interface NameRecordLike {
  name: string;
  /** `x:<handle>` when an X account is linked. */
  social: string | null;
  /** Set when an email is linked (only its hash is on-chain). */
  emailHash: Uint8Array | null;
  tipPk: bigint;
  index: bigint;
}

export interface ReaderLike {
  resolve(input: string): Promise<NameRecordLike | null>;
}

/** Turn what the user typed plus the selected tab into the SDK's resolve input. */
export function queryFor(query: string, kind: RecipientKind): string {
  const q = query.trim().replace(/^@/, "");
  if (kind === "email") return q;
  if (kind === "night") return q.toLowerCase().endsWith(".night") ? q : `${q}.night`;
  return `@${q}`;
}

/** SDK record → the widget's Recipient. Never exposes keys or addresses. */
export function toRecipient(r: NameRecordLike): Recipient {
  const x = r.social?.startsWith("x:") ? r.social.slice(2) : undefined;
  const verified: ("x" | "email")[] = [];
  if (x) verified.push("x");
  if (r.emailHash) verified.push("email");
  return {name: r.name, hasPassport: true, verified, xHandle: x};
}

/** `HP-DCFB-8EF6`, the same short passport number the Hushh app shows. */
export function passportNumber(tipPk: bigint): string {
  const hex = tipPk.toString(16).padStart(64, "0").toUpperCase();
  return `HP-${hex.slice(-8, -4)}-${hex.slice(-4)}`;
}

/** `#0006`: registration order, as in the app. */
export function issuedLabel(index: bigint): string {
  return `#${String(index + 1n).padStart(4, "0")}`;
}

/** A RecipientInput `resolve` backed by an SDK reader. */
export function createResolver(reader: ReaderLike) {
  return async (query: string, kind: RecipientKind): Promise<Recipient | null> => {
    const r = await reader.resolve(queryFor(query, kind));
    return r ? toRecipient(r) : null;
  };
}

/** What the dev API (and any server you write) returns for a lookup. */
export interface ResolvedPassport extends Recipient {
  passportId: string;
  issued: string;
  emailVerified: boolean;
}

export function toPassport(r: NameRecordLike): ResolvedPassport {
  const base = toRecipient(r);
  return {...base, passportId: passportNumber(r.tipPk), issued: issuedLabel(r.index), emailVerified: !!r.emailHash};
}

/**
 * A RecipientInput `resolve` that asks an HTTP endpoint instead of running the
 * SDK in the page: `GET {base}/resolve?q=…&kind=…` → ResolvedPassport | null.
 * The kit's dev server provides this endpoint (see dev/hushh-dev-api.ts).
 */
export function httpResolver(base: string) {
  return async (query: string, kind: RecipientKind): Promise<ResolvedPassport | null> => {
    const res = await fetch(`${base}/resolve?q=${encodeURIComponent(query)}&kind=${kind}`);
    if (!res.ok) throw new Error((await res.text()) || `Lookup failed (${res.status})`);
    return (await res.json()) as ResolvedPassport | null;
  };
}

/** The part of the SDK's HushhReader used to inspect claim links. */
export interface LinkReaderLike {
  findLink(link: string): Promise<{tip: {amount: bigint; claimed: boolean} | null}>;
}

/** A ClaimLink `inspect` backed by an SDK reader. Read-only: nothing is claimed. */
export function createLinkInspector(reader: LinkReaderLike) {
  return async (secret: string): Promise<ClaimLinkInfo | null> => {
    const {tip} = await reader.findLink(secret);
    return tip ? {amount: fromUnits(tip.amount), claimed: tip.claimed} : null;
  };
}

/** A ClaimLink `inspect` that asks `GET {base}/link?p=<secret>` (see dev/hushh-dev-api.ts). */
export function httpLinkInspector(base: string) {
  return async (secret: string): Promise<ClaimLinkInfo | null> => {
    const res = await fetch(`${base}/link?p=${encodeURIComponent(secret)}`);
    if (!res.ok) throw new Error((await res.text()) || `Link check failed (${res.status})`);
    return (await res.json()) as ClaimLinkInfo | null;
  };
}
