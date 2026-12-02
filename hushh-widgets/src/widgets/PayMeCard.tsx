import {useState} from "react";
import {Button} from "../primitives/Button";
import {Amount, Person, PrivacyNote} from "../primitives/Identity";
import {QrCode} from "../primitives/QrCode";
import {CheckIcon, CopyIcon, XLogoIcon} from "../icons";
import {normalizeName} from "../format";

export interface PayMeCardProps {
  /** Your `.night` name. */
  name: string;
  avatar?: string;
  /** The pay link the QR and Copy button use. */
  link: string;
  /** Fixed amount to request. Leave out to let the payer choose. */
  amount?: number;
  note?: string;
  /** Text for the X post. Defaults to a short request with the link. */
  shareText?: string;
  onCopy?: (link: string) => void;
  /** Override sharing. Default opens an X post in a new tab. */
  onShare?: (link: string) => void;
}

/** "Pay me" card with a QR, for profiles, posters and invoices. */
export function PayMeCard({name, avatar, link, amount, note, shareText, onCopy, onShare}: PayMeCardProps) {
  const [copied, setCopied] = useState(false);
  const handle = normalizeName(name);
  const shortLink = link.replace(/^https?:\/\//, "");

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(link);
    } catch {
      /* clipboard blocked: still report the click */
    }
    onCopy?.(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const share = () => {
    if (onShare) return onShare(link);
    const text = shareText ?? `Pay me privately on Midnight → ${handle}.night`;
    const url = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="hk-card">
      <div className="hk-between">
        <Person name={handle} avatar={avatar} verified ring size={38} sub="Scan to pay privately" />
        <span className="hk-label">Request</span>
      </div>

      <div className="hk-qr-frame">
        <QrCode value={link} size={164} label={`QR code to pay ${handle}.night`} />
      </div>

      <div className="hk-center hk-stack" style={{alignItems: "center", gap: "0.3rem"}}>
        {amount != null ? <Amount value={amount} size="md" /> : <p className="hk-title">Any amount</p>}
        {note ? <p className="hk-sub">“{note}”</p> : null}
        <p className="hk-mono hk-sub hk-truncate" style={{maxWidth: "100%", fontSize: 11}}>
          {shortLink}
        </p>
      </div>

      <div className="hk-row">
        <Button variant="ghost" size="sm" block icon={copied ? <CheckIcon /> : <CopyIcon />} onClick={copy}>
          {copied ? "Copied" : "Copy link"}
        </Button>
        <Button size="sm" block icon={<XLogoIcon />} onClick={share}>
          Share
        </Button>
      </div>
      <PrivacyNote>Payers never see your wallet address.</PrivacyNote>
    </div>
  );
}
