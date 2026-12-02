/** App path segments that must not be treated as usernames. */
export const RESERVED_PATHS = new Set([
  // Pages that exist
  "passport",
  "protocol",
  "send",
  "scratch",
  "inbox",
  "lookout",
  "account",
  "register",
  "privacy",
  "deploy",
  "claim",
  "c",
  "auth",
  "api",
  "favicon.ico",
  "_next",
  // Likely future pages / common links: never let a profile claim them
  "about",
  "docs",
  "help",
  "profile",
  "settings",
  "login",
  "logout",
  "signin",
  "signup",
  "terms",
  "whitepaper",
  "admin",
  "home",
  "app",
]);

export function normalizeUsernameParam(raw: string): string {
  // Route params may arrive percent-encoded (`/%40name` for `/@name`).
  let v = raw;
  try {
    v = decodeURIComponent(raw);
  } catch {
    // malformed escape: keep raw
  }
  return v.trim().toLowerCase().replace(/^@/, "");
}

/** Public profile URL: /{username} */
export function profilePath(username: string): string {
  const u = normalizeUsernameParam(username);
  return u ? `/${u}` : "/register";
}

export function isReservedPath(segment: string): boolean {
  return RESERVED_PATHS.has(normalizeUsernameParam(segment));
}

export function isAppShellPath(pathname: string): boolean {
  if (
    pathname.startsWith("/lookout") ||
    pathname.startsWith("/send") ||
    pathname.startsWith("/scratch") ||
    pathname.startsWith("/inbox") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/claim") ||
    pathname.startsWith("/deploy")
  ) {
    return true;
  }
  const seg = pathname.split("/").filter(Boolean);
  if (seg.length === 1 && !isReservedPath(seg[0]!)) return true;
  return false;
}
