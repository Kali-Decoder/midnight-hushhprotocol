// Claim links: `https://hushh.accuracy.wtf/c?p=<secret>`, where <secret> is the
// 32-byte link secret in base64url without padding (43 characters), the same
// encoding as the SDK's encodeLinkSecret. Whoever holds the secret can claim.

const SECRET_RE = /^[A-Za-z0-9_-]{43}$/;

/**
 * Pull the encoded secret out of anything a user might paste: the full claim
 * URL (`?p=`, `?s=` or `#…`), a path ending in the secret, or the bare secret.
 * Returns null when there's no valid secret in it.
 */
export function parseClaimLink(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (SECRET_RE.test(raw)) return raw;
  try {
    const url = new URL(raw, "https://hushh.invalid");
    const candidates = [
      url.searchParams.get("p"),
      url.searchParams.get("s"),
      url.hash.replace(/^#/, ""),
      url.pathname.split("/").filter(Boolean).pop() ?? "",
    ];
    for (const c of candidates) if (c && SECRET_RE.test(c)) return c;
  } catch {
    /* not a URL */
  }
  return null;
}

/** `hushh…/c?p=eyJraW5kIjoi…` for display. Never shows the whole secret. */
export function shortClaimLink(input: string, keep = 14): string {
  const secret = parseClaimLink(input);
  if (!secret) return input;
  let host = "hushh";
  try {
    host = new URL(input).host.split(".")[0] || host;
  } catch {
    /* bare secret */
  }
  return `${host}…/c?p=${secret.slice(0, keep)}…`;
}

/** Build the share URL for a secret. */
export function claimUrl(secret: string, base = "https://hushh.accuracy.wtf"): string {
  return `${base.replace(/\/$/, "")}/c?p=${secret}`;
}

// ── Invoices ─────────────────────────────────────────────────────────────────
// Pay links are the app's `/@name?amount=…` URLs. An invoice adds `ref`: the
// payment reference from docs/BUSINESS_ROADMAP.md (Phase 1), i.e. the first 16
// bytes of sha256("hushh:ref:v1" || id), base64url. The SDK and app start
// sealing it into the payment note with note v2; until then it rides in the URL.

const REF_DOMAIN = "hushh:ref:v1";

function b64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Opaque 16-byte reference for an order / customer id, base64url (22 chars). */
export async function refFromString(id: string): Promise<string> {
  const data = new TextEncoder().encode(REF_DOMAIN + id);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return b64url(digest.slice(0, 16));
}

/** References people type: letters, digits and `_ - . :`, up to 64 characters. */
export function isValidReference(ref: string): boolean {
  return /^[A-Za-z0-9_.:-]{1,64}$/.test(ref.trim());
}

/** `1234.5` → `"1234.5"` without float noise, for URLs. */
function amountParam(n: number): string {
  return String(Number(n.toFixed(6)));
}

/** `https://hushh.accuracy.wtf/@name?amount=250&ref=…` */
export function invoiceUrl(to: string, amount: number, ref: string, base = "https://hushh.accuracy.wtf"): string {
  const name = to.trim().replace(/^@/, "").replace(/\.night$/i, "").toLowerCase();
  const q = new URLSearchParams({amount: amountParam(amount), ref});
  return `${base.replace(/\/$/, "")}/@${encodeURIComponent(name)}?${q}`;
}
