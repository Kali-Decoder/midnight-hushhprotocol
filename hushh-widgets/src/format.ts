/** `1234.5` → `1,234.5`. Display only: amounts stay numbers in props. */
export function formatAmount(n: number): string {
  return n.toLocaleString("en-US", {maximumFractionDigits: 6});
}

/** Strip a leading `@` and a trailing `.night`, lower-case. */
export function normalizeName(input: string): string {
  return input.trim().replace(/^@/, "").replace(/\.night$/i, "").toLowerCase();
}

/** Deterministic two-colour gradient for an avatar, from the name. */
export function avatarGradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `linear-gradient(135deg, hsl(${hue} 85% 62%), hsl(${(hue + 40) % 360} 80% 52%))`;
}
