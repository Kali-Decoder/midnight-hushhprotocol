"use client";

import {useState} from "react";
import {AMOUNT_PRESETS} from "@/lib/config";
import {NIGHT_DECIMALS} from "@/lib/midnight/config";
import {
  downloadPayQr,
  formatRequestAmount,
  parseRequestAmount,
  payLinkDisplay,
  payLinkUrl,
  payPosterPath,
} from "@/lib/payLink";
import {toast} from "@/lib/toast";
import {PayQr} from "@/components/PayQr";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  QrCodeIcon,
  XBrandIcon,
} from "@/components/icons";

type CopyKind = "link" | "bio";

/**
 * The owner's shareable pay-me link: `hushh…/@name`, an optional requested
 * amount, a QR for events, and one-tap copy for an X bio.
 */
export function PayLinkCard({username}: {username: string}) {
  const [amountText, setAmountText] = useState("");
  const [copied, setCopied] = useState<CopyKind | null>(null);
  const [downloading, setDownloading] = useState(false);

  const amount = parseRequestAmount(amountText);
  const invalid = amountText.trim() !== "" && amount == null;
  const url = payLinkUrl(username, amount);
  const display = payLinkDisplay(username, amount);

  function onAmountChange(raw: string) {
    const re = new RegExp(`^\\d*\\.?\\d{0,${NIGHT_DECIMALS}}$`);
    if (raw === "" || re.test(raw)) setAmountText(raw);
  }

  function copy(kind: CopyKind) {
    // The bio copy drops the amount: a bio link should stay open-ended.
    const text = kind === "bio" ? payLinkDisplay(username) : url;
    void navigator.clipboard.writeText(text);
    setCopied(kind);
    toast.success(kind === "bio" ? "Copied. Paste it into your X bio." : "Pay link copied.");
    setTimeout(() => setCopied(null), 1500);
  }

  async function download() {
    setDownloading(true);
    try {
      await downloadPayQr(username, amount);
    } catch {
      toast.error("Could not create the QR image.");
    } finally {
      setDownloading(false);
    }
  }

  const chip =
    "inline-flex items-center justify-center gap-2 rounded-full border border-fog bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-all duration-200 hover:border-graphite active:scale-[0.98] disabled:opacity-50";

  return (
    <div className="rounded-2xl border border-fog/80 bg-white/80 p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="mx-auto w-44 shrink-0 sm:mx-0 sm:w-36">
          <PayQr
            value={url}
            label={`QR code to pay @${username}`}
            className="w-full rounded-xl ring-1 ring-fog"
          />
          <p className="mt-2 text-center text-[11px] text-graphite">
            {amount ? `${formatRequestAmount(amount)} NIGHT` : "Any amount"}
          </p>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-graphite">
              Your pay link
            </p>
            <p className="mt-1.5 break-all font-mono text-sm leading-relaxed text-ink">
              {display}
            </p>
          </div>

          <div>
            <label
              htmlFor="pay-link-amount"
              className="text-[11px] font-medium uppercase tracking-[0.14em] text-graphite"
            >
              Request an amount (optional)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <div
                className={`flex items-center rounded-full border bg-white px-3.5 py-1.5 ${
                  invalid ? "border-red-300" : "border-fog focus-within:border-graphite"
                }`}
              >
                <input
                  id="pay-link-amount"
                  inputMode="decimal"
                  placeholder="Any"
                  value={amountText}
                  onChange={(e) => onAmountChange(e.target.value)}
                  className="w-20 bg-transparent text-sm font-semibold text-ink outline-none placeholder:text-graphite/60"
                />
                <span className="text-xs font-semibold text-graphite">NIGHT</span>
              </div>
              {AMOUNT_PRESETS.map((p) => {
                const on = amount === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmountText(on ? "" : String(p))}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      on
                        ? "bg-ink text-paper"
                        : "border border-fog bg-white text-ink hover:border-graphite"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => copy("link")} className={chip}>
              {copied === "link" ? (
                <CheckIcon className="h-3.5 w-3.5 text-signal" />
              ) : (
                <CopyIcon className="h-3.5 w-3.5" />
              )}
              Copy link
            </button>
            <button type="button" onClick={() => copy("bio")} className={chip}>
              {copied === "bio" ? (
                <CheckIcon className="h-3.5 w-3.5 text-signal" />
              ) : (
                <XBrandIcon className="h-3.5 w-3.5" />
              )}
              Copy for X bio
            </button>
            <button
              type="button"
              onClick={() => void download()}
              disabled={downloading}
              className={chip}
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              QR image
            </button>
            <a
              href={payPosterPath(username, amount)}
              target="_blank"
              rel="noreferrer"
              className={chip}
            >
              <QrCodeIcon className="h-3.5 w-3.5" />
              Event poster
              <ExternalLinkIcon className="h-3 w-3 text-graphite" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
