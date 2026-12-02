"use client";

import Link from "next/link";
import {useState} from "react";
import {explorerAddress} from "@/lib/config";
import {shortAddr} from "@/lib/address";
import {formatRequestAmount, payLinkUrl, sendPath} from "@/lib/payLink";
import {toast} from "@/lib/toast";
import type {PublicUser} from "@/shared";
import {UserAvatar} from "@/components/UserAvatar";
import {CheckIcon, CopyIcon, ExternalLinkIcon} from "@/components/icons";
import {PayQr} from "@/components/PayQr";
import {Panel} from "@/components/ui";

export function PublicProfileView({
  user,
  amount = null,
}: {
  user: PublicUser;
  /** Requested amount from a pay-me link. */
  amount?: number | null;
}) {
  const [copied, setCopied] = useState(false);
  const link = payLinkUrl(user.username, amount);

  function copyLink() {
    void navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Pay link copied.");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Panel className="space-y-6 text-left">
      <div className="flex items-center gap-4">
        <UserAvatar address={user.wallet} size="lg" showName />
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full bg-signal/10 px-3 py-1.5 text-signal">
            <CheckIcon className="h-4 w-4" />
            <p className="text-xs font-semibold tracking-wide">Claimed</p>
          </div>
          <p className="mt-3 truncate text-3xl font-bold tracking-tight">
            @{user.username}
          </p>
          <p className="mt-1 font-mono text-xs text-graphite">{user.username}.night</p>
          {user.twitterUsername ? (
            <p className="mt-1 text-sm text-graphite">
              X · @{user.twitterUsername} · verified on-chain
            </p>
          ) : null}
        </div>
      </div>

      {amount ? (
        <div className="rounded-2xl border border-signal/30 bg-signal/6 px-4 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-graphite">
            Payment request
          </p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
            {formatRequestAmount(amount)}{" "}
            <span className="text-graphite">NIGHT</span>
          </p>
          <p className="mt-1 text-xs text-graphite">
            Suggested by @{user.username}. You can change it before paying.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 rounded-2xl border border-fog/80 bg-white/80 p-4 sm:flex-row sm:items-center">
        <PayQr
          value={link}
          label={`QR code to pay @${user.username}`}
          className="mx-auto w-40 shrink-0 rounded-xl sm:mx-0 sm:w-32"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-graphite">
            Pay link
          </p>
          <p className="mt-2 break-all font-mono text-sm leading-relaxed text-ink">
            {link.replace(/^https?:\/\//, "")}
          </p>
          <button
            type="button"
            onClick={copyLink}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition-opacity hover:opacity-70"
          >
            {copied ? (
              <CheckIcon className="h-3.5 w-3.5 text-signal" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5" />
            )}
            Copy link
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-fog/80 bg-white/80 px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-graphite">
          Passport tip key
        </p>
        <p
          className="mt-2 font-mono text-sm leading-relaxed text-ink"
          title={user.wallet}
        >
          {shortAddr(user.wallet)}
        </p>
        {explorerAddress(user.wallet) ? (
          <a
            href={explorerAddress(user.wallet)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition-opacity hover:opacity-70"
          >
            View on explorer
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </div>

      <Link href={sendPath(user.username, amount)} className="btn-primary">
        {amount
          ? `Pay ${formatRequestAmount(amount)} NIGHT to @${user.username}`
          : `Pay @${user.username}`}
      </Link>
    </Panel>
  );
}
