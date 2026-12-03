import type {ReactNode} from "react";
import {CheckIcon, MailIcon, ShieldCheckIcon, XLogoIcon} from "../icons";
import {avatarGradient, normalizeName} from "../format";
import {useHushhTheme} from "../theme/HushhTheme";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: number;
  shape?: "circle" | "square";
}

/** Image avatar, or a gradient generated from the name when there's no image. */
export function Avatar({name, src, size = 32, shape = "circle"}: AvatarProps) {
  return (
    <span
      className="hk-avatar"
      data-shape={shape}
      style={{width: size, height: size, background: src ? undefined : avatarGradient(name), fontSize: size * 0.4}}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" /> : null}
    </span>
  );
}

export interface BadgeProps {
  tone?: "neutral" | "success" | "warning" | "danger" | "solid";
  dot?: boolean;
  children: ReactNode;
}

export function Badge({tone = "neutral", dot = false, children}: BadgeProps) {
  return (
    <span className="hk-badge" data-tone={tone}>
      {dot ? <span className="hk-badge-dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

/** `alice` + `.night` with the suffix muted. Accepts `@alice`, `alice` or `alice.night`. */
export function NightName({name}: {name: string}) {
  return (
    <span className="hk-truncate">
      {normalizeName(name)}
      <span className="hk-tld">.night</span>
    </span>
  );
}

export interface NameBadgeProps {
  name: string;
  /** Show the verified check. Default true. */
  verified?: boolean;
  avatar?: boolean | string;
  size?: "sm" | "md" | "lg";
}

/** Inline `.night` identity chip, for chat lines, comments and lists. */
export function NameBadge({name, verified = true, avatar = true, size = "md"}: NameBadgeProps) {
  const px = size === "sm" ? 16 : size === "lg" ? 24 : 20;
  const label = `${normalizeName(name)}.night${verified ? ", verified" : ""}`;
  return (
    <span className="hk-name-badge" data-size={size} title={label} aria-label={label}>
      {avatar ? <Avatar name={name} src={typeof avatar === "string" ? avatar : undefined} size={px} /> : null}
      <span className="hk-truncate">
        {normalizeName(name)}
        <span className="hk-tld">.night</span>
      </span>
      {verified ? <CheckIcon className="hk-check" /> : null}
    </span>
  );
}

export interface PersonProps {
  name: string;
  avatar?: string;
  /** Green check next to the name. */
  verified?: boolean;
  /** Line under the name. Defaults to proof icons, or `name.night`. */
  sub?: ReactNode;
  proofs?: readonly ("x" | "email" | "github")[];
  size?: number;
  /** Signal ring around the avatar. */
  ring?: boolean;
  /** Show `@name` instead of `name.night` as the title. */
  handle?: boolean;
}

/** Avatar + name + proofs. The identity row every payment widget uses. */
export function Person({name, avatar, verified = false, sub, proofs, size = 36, ring = false, handle = false}: PersonProps) {
  const n = normalizeName(name);
  const av = <Avatar name={n} src={avatar} size={size} />;
  return (
    <div className="hk-person">
      {ring ? <span className="hk-avatar-ring">{av}</span> : av}
      <div style={{minWidth: 0}}>
        <div className="hk-row" style={{gap: "0.35rem"}}>
          <span className="hk-person-name hk-truncate">
            {handle ? (
              `@${n}`
            ) : (
              <>
                {n}
                <span className="hk-tld">.night</span>
              </>
            )}
          </span>
          {verified ? (
            <span className="hk-verified" title="Verified passport">
              <CheckIcon />
            </span>
          ) : null}
        </div>
        {sub !== undefined ? (
          <div className="hk-sub">{sub}</div>
        ) : proofs && proofs.length ? (
          <div className="hk-proofs">
            {proofs.map((p) => (
              <span key={p} className="hk-proof">
                {p === "x" ? <XLogoIcon /> : <MailIcon />}
                {p === "x" ? "X linked" : p === "email" ? "Email" : "GitHub"}
              </span>
            ))}
          </div>
        ) : handle ? (
          <div className="hk-sub">
            {n}
            .night
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** One-line privacy statement with a shield, for widget footers. */
export function PrivacyNote({children}: {children: ReactNode}) {
  return (
    <p className="hk-privacy">
      <ShieldCheckIcon />
      <span>{children}</span>
    </p>
  );
}

export interface AmountProps {
  value: number | string;
  size?: "sm" | "md" | "lg";
  symbol?: string;
}

/** Big tabular amount with a small symbol: `100 NIGHT`. */
export function Amount({value, size = "md", symbol}: AmountProps) {
  const theme = useHushhTheme();
  const shown = typeof value === "number" ? value.toLocaleString("en-US", {maximumFractionDigits: 6}) : value;
  return (
    <span className="hk-amount" data-size={size}>
      <span className="hk-amount-value">{shown}</span>
      <span className="hk-amount-symbol">{symbol ?? theme.symbol}</span>
    </span>
  );
}
