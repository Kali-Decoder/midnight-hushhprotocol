// Pay-me links: a public, bio-friendly URL like `hushh…/@name` with an
// optional requested amount (`?amount=50`), plus QR helpers for events.
//
// The amount is only a prefill for the sender's form. Nothing on-chain
// enforces it, and the sender can change it before paying.

import QRCode from "qrcode";
import {NIGHT_DECIMALS} from "@/lib/midnight/config";
import {normalizeUsernameParam} from "@/lib/routes";

/** Largest amount a pay link will carry (guards against silly/huge URLs). */
const MAX_REQUEST = 1_000_000_000;

/**
 * Parse a requested amount from a URL/query value. Returns null for anything
 * that is not a positive number with at most NIGHT_DECIMALS decimals.
 */
export function parseRequestAmount(raw: string | string[] | null | undefined): number | null {
  const v = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  if (!v) return null;
  const re = new RegExp(`^\\d+(\\.\\d{1,${NIGHT_DECIMALS}})?$`);
  if (!re.test(v)) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > MAX_REQUEST) return null;
  return n;
}

/** Format an amount for display/URLs without float noise (50, 12.5, 0.000001). */
export function formatRequestAmount(n: number): string {
  return n.toFixed(NIGHT_DECIMALS).replace(/\.?0+$/, "");
}

/** Site origin: the browser's on the client, NEXT_PUBLIC_SITE_URL on the server. */
export function siteOrigin(): string {
  if (typeof window !== "undefined") return window.location.origin;
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://hushh.accuracy.wtf").replace(/\/$/, "");
}

/** `/@name` or `/@name?amount=50`. */
export function payLinkPath(username: string, amount?: number | null): string {
  const u = normalizeUsernameParam(username);
  const q = amount != null && amount > 0 ? `?amount=${formatRequestAmount(amount)}` : "";
  return `/@${u}${q}`;
}

/** Absolute pay link. */
export function payLinkUrl(username: string, amount?: number | null): string {
  return `${siteOrigin()}${payLinkPath(username, amount)}`;
}

/** Same link without the protocol, which reads better in an X bio. */
export function payLinkDisplay(username: string, amount?: number | null): string {
  return payLinkUrl(username, amount).replace(/^https?:\/\//, "");
}

/** Printable poster for events: `/name/qr?amount=50`. */
export function payPosterPath(username: string, amount?: number | null): string {
  const u = normalizeUsernameParam(username);
  const q = amount != null && amount > 0 ? `?amount=${formatRequestAmount(amount)}` : "";
  return `/${u}/qr${q}`;
}

/** Send-form deep link the profile's Pay button uses. */
export function sendPath(username: string, amount?: number | null): string {
  const params = new URLSearchParams({to: normalizeUsernameParam(username)});
  if (amount != null && amount > 0) params.set("amount", formatRequestAmount(amount));
  return `/send?${params.toString()}`;
}

const QR_OPTS = {
  errorCorrectionLevel: "M" as const,
  margin: 1,
  color: {dark: "#0a0a0a", light: "#ffffff"},
};

/** QR code as an SVG string (crisp at any size, good for print). */
export function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, {...QR_OPTS, type: "svg"});
}

/** QR code as a PNG data URL. */
export function qrPngDataUrl(text: string, width = 1024): Promise<string> {
  return QRCode.toDataURL(text, {...QR_OPTS, width});
}

/** Download the QR for a pay link as a PNG. */
export async function downloadPayQr(username: string, amount?: number | null): Promise<void> {
  const url = await qrPngDataUrl(payLinkUrl(username, amount));
  const a = document.createElement("a");
  a.href = url;
  a.download = amount
    ? `pay-${normalizeUsernameParam(username)}-${formatRequestAmount(amount)}-night.png`
    : `pay-${normalizeUsernameParam(username)}.png`;
  a.click();
}
