import {useRef, type PointerEvent, type ReactNode} from "react";
import {Avatar} from "../primitives/Identity";
import {FingerprintIcon, MailIcon, XLogoIcon} from "../icons";
import {normalizeName} from "../format";

export interface PassportCardProps {
  name: string;
  avatar?: string;
  /** Short passport number, e.g. `HP-DCFB-8EF6`. */
  passportId?: string;
  /** Issue number, e.g. `#0006`. */
  issued?: string;
  /** Network label. Default `preprod`. */
  network?: string;
  /**
   * Passkey unlocked on this device. Leave out when showing someone else's
   * passport: the badge then just says it's on-chain.
   */
  unlocked?: boolean;
  passkey?: boolean;
  xHandle?: string;
  emailVerified?: boolean;
  /** Tilt and sheen that follow the pointer. Default true. */
  interactive?: boolean;
}

function Cred({icon, label, value, on}: {icon: ReactNode; label: string; value: string; on: boolean}) {
  return (
    <div className="hk-cred" data-off={!on}>
      <div className="hk-between">
        <span className="hk-cred-icon">{icon}</span>
        <span className="hk-cred-dot" aria-hidden="true" />
      </div>
      <p className="hk-micro" style={{marginTop: "0.45rem"}}>
        {label}
      </p>
      <p className="hk-truncate" style={{fontSize: 12.5, fontWeight: 600, color: on ? "var(--hk-ink)" : "var(--hk-graphite)"}}>
        {value}
      </p>
    </div>
  );
}

/** Passport machine-readable zone line: fixed width, `<` padded. */
function mrz(parts: string[], width = 44): string {
  const s = parts.join("<<").toUpperCase().replace(/[^A-Z0-9<]/g, "<");
  return (s + "<".repeat(width)).slice(0, width);
}

/** Read-only Midnight Passport, styled like the Hushh app's passport card. */
export function PassportCard({
  name,
  avatar,
  passportId,
  issued,
  network = "preprod",
  unlocked,
  passkey = true,
  xHandle,
  emailVerified = false,
  interactive = true,
}: PassportCardProps) {
  const handle = normalizeName(name);
  const ref = useRef<HTMLDivElement>(null);
  const x = xHandle?.replace(/^@/, "");
  const linked = (passkey ? 1 : 0) + (x ? 1 : 0) + (emailVerified ? 1 : 0);

  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!interactive || !el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - py) * 6}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * 8}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="hk-passport-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="hk-passport-card" aria-label={`Midnight passport for ${handle}.night`}>
        <div className="hk-passport-sheen" aria-hidden="true" />
        <div className="hk-passport-guilloche" aria-hidden="true" />

        <div className="hk-between">
          <div className="hk-row" style={{gap: "0.55rem"}}>
            <span className="hk-logo" style={{width: 30, height: 30, borderRadius: 8, fontSize: 13}} aria-hidden="true">
              h
            </span>
            <div style={{lineHeight: 1.25}}>
              <p style={{fontSize: 10, fontWeight: 700, letterSpacing: "0.28em", textTransform: "uppercase"}}>Midnight passport</p>
              <p className="hk-micro" style={{letterSpacing: "0.2em"}}>
                Night ID · {network}
              </p>
            </div>
          </div>
          <span
            className="hk-badge"
            data-tone={unlocked === undefined ? "neutral" : unlocked ? "success" : "warning"}
            style={{textTransform: "uppercase", letterSpacing: "0.14em", fontSize: 9.5}}
          >
            <span className="hk-badge-dot" aria-hidden="true" />
            {unlocked === undefined ? "On-chain" : unlocked ? "Unlocked" : "Locked"}
          </span>
        </div>

        <div className="hk-row" style={{marginTop: "1.2rem", gap: "0.9rem"}}>
          <span className="hk-passport-photo">
            <Avatar name={handle} src={avatar} size={58} shape="square" />
          </span>
          <div style={{minWidth: 0, flex: 1}}>
            <p className="hk-micro">Holder</p>
            <p className="hk-truncate" style={{fontWeight: 700, fontSize: 22, letterSpacing: "-0.03em", lineHeight: 1.15}}>
              {handle}
              <span style={{color: "var(--hk-graphite)"}}>.night</span>
            </p>
            <div className="hk-row" style={{marginTop: "0.45rem", gap: "1rem"}}>
              <div style={{minWidth: 0}}>
                <p className="hk-micro">No.</p>
                <p className="hk-mono hk-truncate" style={{fontSize: 11.5}}>
                  {passportId ?? "—"}
                </p>
              </div>
              <div>
                <p className="hk-micro">Issued</p>
                <p className="hk-mono" style={{fontSize: 11.5}}>
                  {issued ?? "—"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div style={{marginTop: "1.2rem"}}>
          <div className="hk-between" style={{marginBottom: "0.5rem"}}>
            <p className="hk-micro">Credentials</p>
            <p className="hk-mono" style={{fontSize: 10, color: "var(--hk-graphite)"}}>
              {linked}/3
            </p>
          </div>
          <div className="hk-tiles">
            <Cred icon={<FingerprintIcon />} label="Passkey" value={passkey ? "Secured" : "Not set"} on={passkey} />
            <Cred icon={<XLogoIcon />} label="X" value={x ? `@${x}` : "Not linked"} on={!!x} />
            <Cred icon={<MailIcon />} label="Email" value={emailVerified ? "Verified" : "Not linked"} on={emailVerified} />
          </div>
        </div>

        <div className="hk-mrz" style={{marginTop: "1rem"}} aria-hidden="true">
          <p>{mrz(["P", "NIGHT", handle])}</p>
          <p>{mrz([(passportId ?? "HUSHH").replace(/[^A-Z0-9]/gi, ""), network])}</p>
        </div>
      </div>
    </div>
  );
}
