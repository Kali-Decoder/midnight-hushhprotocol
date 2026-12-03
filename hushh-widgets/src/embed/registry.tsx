import type {ComponentType} from "react";
import {TipButton} from "../widgets/TipButton";
import {RecipientInput} from "../widgets/RecipientInput";
import {SendPanel} from "../widgets/SendModal";
import {PayMeCard} from "../widgets/PayMeCard";
import {CheckoutButton} from "../widgets/CheckoutButton";
import {PassportCard} from "../widgets/PassportCard";
import {ClaimLink, type ClaimLinkInfo} from "../widgets/ClaimLink";
import {InvoiceLink, type Invoice} from "../widgets/InvoiceLink";
import {NameBadge} from "../primitives/Identity";
import {ProofProgress} from "../primitives/ProofProgress";
import type {ProgressReporter, Recipient, RecipientKind} from "../types";

/**
 * Script-tag widgets talk to the host page with DOM events instead of props.
 *
 * Each action dispatches a cancelable `hushh:<action>` CustomEvent on the
 * widget element. Its `detail` carries the data plus `respondWith(promise)`:
 * call it to make the widget wait for (and show errors from) your work.
 * With no listener, or no respondWith call, the action counts as done.
 */
export interface HushhEventDetail<T> {
  data: T;
  respondWith: (p: Promise<unknown> | unknown) => void;
}

export function emit<T>(el: Element, action: string, data: T): Promise<unknown> {
  let pending: Promise<unknown> | unknown = undefined;
  const detail: HushhEventDetail<T> = {data, respondWith: (p) => (pending = p)};
  el.dispatchEvent(new CustomEvent(`hushh:${action}`, {detail, bubbles: true, cancelable: true}));
  return Promise.resolve(pending);
}

const str = (v: string | undefined) => (v === undefined || v === "" ? undefined : v);
const num = (v: string | undefined) => (str(v) === undefined || Number.isNaN(Number(v)) ? undefined : Number(v));
const bool = (v: string | undefined, fallback = false) => (v === undefined ? fallback : v !== "false");
const list = (v: string | undefined) =>
  str(v)
    ?.split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);

export interface WidgetDef {
  component: ComponentType<any>;
  getProps: (el: HTMLElement) => Record<string, unknown>;
}

export const widgets: Record<string, WidgetDef> = {
  TipButton: {
    component: TipButton,
    getProps: (el) => {
      const d = el.dataset;
      return {
        to: d.to ?? "",
        avatar: str(d.avatar),
        note: str(d.note),
        verified: bool(d.verified, true),
        amounts: list(d.amounts),
        defaultAmount: num(d.defaultAmount),
        allowCustom: bool(d.allowCustom, true),
        label: str(d.label),
        onTip: (amount: number, to: string) => emit(el, "tip", {amount, to}),
      };
    },
  },
  RecipientInput: {
    component: RecipientInput,
    getProps: (el) => {
      const d = el.dataset;
      return {
        defaultValue: d.value ?? "",
        defaultKind: (str(d.kind) as RecipientKind) ?? "username",
        label: str(d.label),
        // The host answers lookups: respondWith(Promise<Recipient | null>).
        resolve: async (query: string, kind: RecipientKind) =>
          ((await emit(el, "resolve", {query, kind})) as Recipient | null | undefined) ?? null,
        onResolved: (recipient: Recipient | null) => void emit(el, "resolved", {recipient}),
      };
    },
  },
  SendPanel: {
    component: SendPanel,
    getProps: (el) => {
      const d = el.dataset;
      return {
        to: d.to ?? "",
        balance: num(d.balance),
        amounts: list(d.amounts),
        defaultAmount: num(d.defaultAmount),
        onSend: (amount: number, report: ProgressReporter) => emit(el, "send", {amount, to: d.to, report}),
      };
    },
  },
  PayMeCard: {
    component: PayMeCard,
    getProps: (el) => {
      const d = el.dataset;
      return {
        name: d.name ?? "",
        link: d.link ?? "",
        amount: num(d.amount),
        note: str(d.note),
        shareText: str(d.shareText),
        onCopy: (link: string) => void emit(el, "copy", {link}),
      };
    },
  },
  CheckoutButton: {
    component: CheckoutButton,
    getProps: (el) => {
      const d = el.dataset;
      return {
        item: d.item ?? "",
        detail: str(d.detail),
        amount: num(d.amount) ?? 0,
        invoiceId: str(d.invoiceId),
        merchant: str(d.merchant),
        logo: str(d.logo),
        label: str(d.label),
        onPay: (p: {amount: number; invoiceId?: string}) => emit(el, "pay", p),
      };
    },
  },
  ClaimLink: {
    component: ClaimLink,
    getProps: (el) => {
      const d = el.dataset;
      return {
        link: str(d.link),
        note: str(d.note),
        label: str(d.label),
        // Host answers with respondWith(Promise<ClaimLinkInfo | null>).
        inspect: async (secret: string) =>
          ((await emit(el, "inspect-link", {secret})) as ClaimLinkInfo | null | undefined) ?? null,
        onClaim: (secret: string, report: ProgressReporter) => emit(el, "claim-link", {secret, report}),
      };
    },
  },
  InvoiceLink: {
    component: InvoiceLink,
    getProps: (el) => {
      const d = el.dataset;
      return {
        to: d.to ?? "",
        defaultAmount: num(d.amount),
        defaultReference: str(d.reference),
        baseUrl: str(d.baseUrl),
        note: str(d.note),
        onCreate: (invoice: Invoice) => void emit(el, "invoice", invoice),
        onCopy: (link: string) => void emit(el, "copy", {link}),
      };
    },
  },
  PassportCard: {
    component: PassportCard,
    getProps: (el) => {
      const d = el.dataset;
      return {
        name: d.name ?? "",
        avatar: str(d.avatar),
        passportId: str(d.passportId),
        issued: str(d.issued),
        network: str(d.network),
        unlocked: d.unlocked === undefined ? undefined : bool(d.unlocked),
        passkey: bool(d.passkey, true),
        xHandle: str(d.x),
        emailVerified: bool(d.emailVerified),
      };
    },
  },
  NameBadge: {
    component: NameBadge,
    getProps: (el) => {
      const d = el.dataset;
      return {name: d.name ?? "", verified: bool(d.verified, true), size: str(d.size), avatar: bool(d.showAvatar, true)};
    },
  },
  ProofProgress: {
    component: ProofProgress,
    getProps: (el) => {
      const d = el.dataset;
      return {progress: num(d.progress) ?? 0, current: num(d.step) ?? 0, label: str(d.label), variant: str(d.variant)};
    },
  },
};

// Drop undefined values so component defaults apply.
export function propsFor(name: string, el: HTMLElement): Record<string, unknown> | null {
  const def = widgets[name];
  if (!def) return null;
  return Object.fromEntries(Object.entries(def.getProps(el)).filter(([, v]) => v !== undefined));
}
