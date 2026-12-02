"use client";

import {useEffect, useState} from "react";
import {resolveUser} from "@/lib/api";
import {
  downloadPayQr,
  formatRequestAmount,
  payLinkDisplay,
  payLinkPath,
  payLinkUrl,
} from "@/lib/payLink";
import type {PublicUser} from "@/shared";
import {PayQr} from "@/components/PayQr";
import {UserAvatar} from "@/components/UserAvatar";
import {DownloadIcon, LoaderIcon} from "@/components/icons";
import {MidnightMark} from "@/components/story/MidnightMark";

/**
 * Printable "scan to pay" poster for events. Printing hides the site chrome
 * and keeps only the poster card.
 */
export function PayPoster({username, amount}: {username: string; amount: number | null}) {
  const [user, setUser] = useState<PublicUser | null | undefined>(undefined);
  const url = payLinkUrl(username, amount);

  useEffect(() => {
    let cancelled = false;
    void resolveUser(username)
      .then((u) => !cancelled && setUser(u))
      .catch(() => !cancelled && setUser(null));
    return () => {
      cancelled = true;
    };
  }, [username]);

  if (user === undefined) {
    return (
      <div className="flex justify-center py-24">
        <LoaderIcon className="h-6 w-6 animate-spin text-graphite" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <p className="text-2xl font-bold tracking-tight">@{username}</p>
        <p className="text-sm text-graphite">
          {username}.night is not claimed yet, so there is nothing to pay.
        </p>
        <a href="/register" className="btn-primary">
          Claim this username
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <style>{`
        @media print {
          @page { margin: 12mm; }
          body * { visibility: hidden !important; }
          #pay-poster, #pay-poster * { visibility: visible !important; }
          #pay-poster { position: absolute; left: 0; right: 0; top: 0; margin: 0 auto; box-shadow: none !important; }
        }
      `}</style>

      <div
        id="pay-poster"
        className="panel overflow-hidden !p-0 text-center"
      >
        <div className="relative overflow-hidden bg-ink px-6 pb-8 pt-7 text-paper">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-signal/20 blur-3xl"
          />
          <p className="relative inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/60">
            <MidnightMark className="h-3.5 w-3.5 text-signal" />
            Scan to pay privately
          </p>
          <p className="relative mt-3 text-4xl font-extrabold tracking-[-0.04em]">
            @{user.username}
          </p>
          <p className="relative mt-1 font-mono text-xs text-paper/60">{user.username}.night</p>
        </div>

        <div className="space-y-5 px-6 pb-7 pt-6">
          <div className="flex items-center justify-center gap-3">
            <UserAvatar address={user.wallet} size="md" />
            {amount ? (
              <p className="text-3xl font-bold tracking-tight text-ink">
                {formatRequestAmount(amount)} <span className="text-graphite">NIGHT</span>
              </p>
            ) : (
              <p className="text-lg font-semibold text-ink">Any amount in NIGHT</p>
            )}
          </div>

          <PayQr
            value={url}
            label={`QR code to pay @${user.username}`}
            className="mx-auto w-full max-w-[18rem] rounded-2xl ring-1 ring-fog"
          />

          <p className="break-all font-mono text-sm text-ink">{payLinkDisplay(username, amount)}</p>
          <p className="text-xs text-graphite">
            Tips are sealed to their Midnight passport. Only @{user.username} can claim them.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className="btn-primary !w-auto px-6">
          Print poster
        </button>
        <button
          type="button"
          onClick={() => void downloadPayQr(username, amount)}
          className="btn-ghost inline-flex !w-auto items-center gap-2 px-5"
        >
          <DownloadIcon className="h-4 w-4" />
          QR image
        </button>
        <a href={payLinkPath(username, amount)} className="btn-ghost !w-auto px-5">
          Open profile
        </a>
      </div>
    </div>
  );
}
