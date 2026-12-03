import {useId, useState} from "react";
import {Button} from "../primitives/Button";
import {Amount} from "../primitives/Identity";
import {QrCode} from "../primitives/QrCode";
import {CheckIcon, CopyIcon, LinkIcon, ShieldCheckIcon, XLogoIcon} from "../icons";
import {invoiceUrl, isValidReference, refFromString} from "../links";
import {normalizeName} from "../format";
import {useAction} from "../types";
import {useHushhTheme} from "../theme/HushhTheme";

export interface Invoice {
  /** Payee `.night` name, without the suffix. */
  to: string;
  amount: number;
  /** What you typed, e.g. `order_1042`. Stays with you. */
  reference: string;
  /** Opaque 16-byte payment reference (base64url) that travels with the payment. */
  ref: string;
  link: string;
}

export interface InvoiceLinkProps {
  /** Your `.night` name: who gets paid. */
  to: string;
  defaultAmount?: number;
  defaultReference?: string;
  /** Pay-link origin. Default the Hushh app. */
  baseUrl?: string;
  /**
   * Build the link yourself (e.g. on your server, to store the invoice).
   * Default builds `{baseUrl}/@to?amount=…&ref=…` in the browser.
   */
  createLink?: (draft: Omit<Invoice, "link">) => string | Promise<string>;
  /** Fires once the link exists, e.g. to save the invoice. */
  onCreate?: (invoice: Invoice) => void;
  onCopy?: (link: string) => void;
  /** Line under the link. */
  note?: string;
}

/** Make a payment link for an order: amount + your reference → link and QR. */
export function InvoiceLink({
  to,
  defaultAmount,
  defaultReference = "",
  baseUrl,
  createLink,
  onCreate,
  onCopy,
  note = "Payer stays private. The reference travels with the payment.",
}: InvoiceLinkProps) {
  const id = useId();
  const {symbol} = useHushhTheme();
  const name = normalizeName(to);
  const [amount, setAmount] = useState(defaultAmount != null ? String(defaultAmount) : "");
  const [reference, setReference] = useState(defaultReference);
  const [copied, setCopied] = useState(false);

  const n = Number(amount);
  const amountOk = amount.trim() !== "" && Number.isFinite(n) && n > 0;
  const refOk = isValidReference(reference);
  const showRefError = reference.trim() !== "" && !refOk;

  const create = useAction(async (): Promise<Invoice> => {
    const ref = await refFromString(reference.trim());
    const draft = {to: name, amount: n, reference: reference.trim(), ref};
    const link = createLink ? await createLink(draft) : invoiceUrl(name, n, ref, baseUrl);
    const invoice = {...draft, link};
    onCreate?.(invoice);
    return invoice;
  });
  const invoice = create.status === "success" ? create.result : null;

  const edit = (fn: () => void) => {
    fn();
    if (create.status !== "idle") create.reset();
  };

  const copy = async () => {
    if (!invoice) return;
    try {
      await navigator.clipboard?.writeText(invoice.link);
    } catch {
      /* clipboard blocked */
    }
    onCopy?.(invoice.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const share = () => {
    if (!invoice) return;
    const text = `Pay ${invoice.amount} ${symbol} to ${name}.night privately (ref ${invoice.reference})`;
    window.open(
      `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(invoice.link)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="hk-card">
      <div className="hk-between">
        <p className="hk-label">Payment link</p>
        <span className="hk-sub">
          to <strong style={{color: "var(--hk-text)"}}>{name}</strong>
          <span className="hk-tld">.night</span>
        </span>
      </div>

      <form
        className="hk-stack"
        style={{gap: "0.8rem"}}
        onSubmit={(e) => {
          e.preventDefault();
          if (amountOk && refOk) void create.run();
        }}
      >
        <div className="hk-invoice-grid">
          <div className="hk-stack" style={{gap: "0.4rem"}}>
            <label className="hk-label" htmlFor={`${id}-amount`}>
              Amount
            </label>
            <span className="hk-field">
              <input
                id={`${id}-amount`}
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder="0"
                value={amount}
                onChange={(e) => edit(() => setAmount(e.target.value))}
                style={{fontWeight: 700, fontSize: 17}}
              />
              <span className="hk-field-prefix" style={{fontSize: 12}} aria-hidden="true">
                {symbol}
              </span>
            </span>
          </div>
          <div className="hk-stack" style={{gap: "0.4rem"}}>
            <label className="hk-label" htmlFor={`${id}-ref`}>
              Reference
            </label>
            <span className="hk-field" data-state={showRefError ? "missing" : undefined}>
              <input
                id={`${id}-ref`}
                className="hk-mono"
                placeholder="order_1042"
                value={reference}
                onChange={(e) => edit(() => setReference(e.target.value))}
                spellCheck={false}
                autoComplete="off"
                aria-invalid={showRefError || undefined}
                style={{fontSize: 13.5}}
              />
            </span>
          </div>
        </div>
        {showRefError ? (
          <p className="hk-error" role="alert">
            Use letters, numbers and _ - . : (up to 64).
          </p>
        ) : null}

        {invoice ? null : (
          <Button type="submit" block icon={<LinkIcon />} loading={create.status === "pending"} disabled={!amountOk || !refOk}>
            Create payment link
          </Button>
        )}
        {create.status === "error" && create.error ? (
          <p className="hk-error" role="alert">
            {create.error}
          </p>
        ) : null}
      </form>

      {invoice ? (
        <div className="hk-stack" style={{gap: "0.75rem", animation: "hk-rise 360ms var(--hk-ease) both"}}>
          <div className="hk-inner hk-row" style={{alignItems: "center", gap: "0.9rem", background: "var(--hk-bg)"}}>
            <QrCode value={invoice.link} size={84} label={`QR code for invoice ${invoice.reference}`} />
            <div className="hk-stack" style={{gap: "0.3rem", minWidth: 0}}>
              <p className="hk-mono hk-truncate" style={{fontSize: 12.5}} title={invoice.link}>
                {invoice.link.replace(/^https?:\/\//, "").replace(/\?.*$/, "")}
                <span style={{color: "var(--hk-muted)"}}>?ref…</span>
              </p>
              <div className="hk-row" style={{gap: "0.5rem"}}>
                <Amount value={invoice.amount} size="sm" />
                <span className="hk-badge hk-mono">{invoice.reference}</span>
              </div>
              <p className="hk-sub">{note}</p>
            </div>
          </div>
          <div className="hk-row">
            <Button variant="ghost" size="sm" block icon={copied ? <CheckIcon /> : <CopyIcon />} onClick={copy}>
              {copied ? "Copied" : "Copy link"}
            </Button>
            <Button size="sm" block icon={<XLogoIcon />} onClick={share}>
              Share
            </Button>
          </div>
          <button type="button" className="hk-text-btn" onClick={() => create.reset()}>
            New payment link
          </button>
        </div>
      ) : null}

      <p className="hk-privacy">
        <ShieldCheckIcon />
        <span>Payers never see your wallet address.</span>
      </p>
    </div>
  );
}
