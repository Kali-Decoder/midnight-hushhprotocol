// One entry per widget: the live preview and the code that produces it.
// Keep `react` / `html` in sync with `render` so the Code tab is copy-pasteable.
import {useEffect, useState, type ReactNode} from "react";
import {
  AmountPicker,
  ClaimLink,
  InvoiceLink,
  Badge,
  Button,
  CheckoutButton,
  NameBadge,
  PassportCard,
  PayMeCard,
  ProofProgress,
  RecipientInput,
  SendModal,
  SendPanel,
  TipButton,
} from "../src";
import {DEMO_LINK, DEMO_LINK_USED, mockAction, mockClaim, mockInspect, mockResolve, mockSend} from "./mocks";
import {LiveClaimLink, LiveLookup} from "./live";

export interface Example {
  id: string;
  group: "Live · SDK" | "Payments" | "Identity" | "Gifts & links" | "Business" | "Utilities";
  title: string;
  tag: string;
  description: string;
  render: () => ReactNode;
  react: string;
  html?: string;
  /** Hint shown under the preview, for demo-only behaviour. */
  hint?: string;
}

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Send to @midnight_skills</Button>
      <SendModal open={open} onClose={() => setOpen(false)} to="@midnight_skills" balance={4084} onSend={mockSend} />
    </>
  );
}

function AmountDemo() {
  const [v, setV] = useState<number | null>(25);
  return (
    <div className="hk-card">
      <p className="hk-label">Amount</p>
      <AmountPicker amounts={[5, 10, 25]} value={v} onChange={setV} allowCustom max={120} limit={120} />
    </div>
  );
}

function LiveProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setP((x) => (x >= 100 ? 0 : x + 4)), 220);
    return () => clearInterval(t);
  }, []);
  return <ProofProgress progress={p} current={p < 25 ? 0 : p < 85 ? 1 : 2} />;
}

export const EXAMPLES: Example[] = [
  {
    id: "live-lookup",
    group: "Live · SDK",
    title: "Pay-by-name, live",
    tag: "RecipientInput + PassportCard",
    description:
      "Real lookups against the Midnight registry through @nikku876/hushh-sdk. Type an X handle, email or .night name, or click a name below. Read-only: no wallet needed.",
    hint: "Runs the SDK in the local dev server (dev/hushh-dev-api.ts). Not part of the published kit.",
    render: () => <LiveLookup />,
    react: `import {HushhReader} from "@nikku876/hushh-sdk";
import {indexerPublicDataProvider} from "@midnightntwrk/midnight-js-indexer-public-data-provider";
import {HushhTheme, RecipientInput, createResolver} from "@nikku876/hushh-kit";

// Read-only: no wallet, no proofs.
const reader = HushhReader.reader({
  network: "preprod",
  publicDataProvider: indexerPublicDataProvider({queryURL, subscriptionURL}),
});

<HushhTheme>
  <RecipientInput
    resolve={createResolver(reader)}
    onResolved={(recipient) => setRecipient(recipient)}
  />
</HushhTheme>

// Or keep the SDK on your server and call it over HTTP:
//   GET /api/hushh/resolve?q=beo_halfhand&kind=username
import {httpResolver} from "@nikku876/hushh-kit";
<RecipientInput resolve={httpResolver("/api/hushh")} />`,
    html: `<div data-widget="RecipientInput"></div>

<script>
  // Answer lookups from your own backend, which runs the SDK.
  document.addEventListener("hushh:resolve", (e) => {
    const {query, kind} = e.detail.data;
    e.detail.respondWith(
      fetch("/api/hushh/resolve?q=" + encodeURIComponent(query) + "&kind=" + kind)
        .then((r) => r.json()),
    );
  });
</script>`,
  },
  {
    id: "live-claim-link",
    group: "Live · SDK",
    title: "Claim link, live",
    tag: "ClaimLink",
    description:
      "Paste a real claim link and the widget reads it from the Hushh vault through the SDK: how much it holds and whether it's been claimed. Read-only.",
    hint: "Uses findLink via the local dev bridge. The Claim button stays off until wallet + in-browser proving are wired.",
    render: () => <LiveClaimLink />,
    react: `import {HushhReader} from "@nikku876/hushh-sdk";
import {ClaimLink, HushhTheme, createLinkInspector} from "@nikku876/hushh-kit";

const reader = HushhReader.reader({network: "preprod", publicDataProvider});

<HushhTheme>
  <ClaimLink inspect={createLinkInspector(reader)} />
</HushhTheme>`,
  },
  {
    id: "tip-button",
    group: "Payments",
    title: "Tip button",
    tag: "TipButton",
    description: "A “Support @name” card with preset amounts. One tap seals a tip only the recipient can open.",
    render: () => <TipButton to="@nikkudotdev" amounts={[5, 10, 25]} onTip={() => mockAction()} />,
    react: `import {HushhTheme, TipButton} from "@nikku876/hushh-kit";

export function Support() {
  return (
    <HushhTheme>
      <TipButton
        to="@nikkudotdev"
        amounts={[5, 10, 25]}
        onTip={(amount) => pay(amount)}
      />
    </HushhTheme>
  );
}`,
    html: `<script src="hushh-kit.js"></script> <!-- dist/hushh-kit.js -->

<div data-widget="TipButton"
     data-to="nikkudotdev"
     data-amounts="5,10,25"></div>

<script>
  document.addEventListener("hushh:tip", (e) => {
    e.detail.respondWith(pay(e.detail.data.amount));
  });
</script>`,
  },
  {
    id: "recipient-input",
    group: "Payments",
    title: "Pay-by-name input",
    tag: "RecipientInput",
    description: "Type an X handle, email or .night name and see who it resolves to before you pay.",
    hint: "Try midnight_skills, nikkudotdev, new_friend (no passport) or error.",
    render: () => <RecipientInput defaultValue="midnight_skills" resolve={mockResolve} />,
    react: `import {HushhTheme, RecipientInput} from "@nikku876/hushh-kit";

<HushhTheme>
  <RecipientInput
    defaultValue="midnight_skills"
    resolve={(query, kind) => lookup(query, kind)} // Promise<Recipient | null>
    onResolved={(recipient) => setRecipient(recipient)}
  />
</HushhTheme>`,
    html: `<div data-widget="RecipientInput" data-value="midnight_skills"></div>

<script>
  document.addEventListener("hushh:resolve", (e) => {
    const {query, kind} = e.detail.data;
    e.detail.respondWith(lookup(query, kind)); // Recipient | null
  });
</script>`,
  },
  {
    id: "send-panel",
    group: "Payments",
    title: "Send panel",
    tag: "SendPanel",
    description: "Pick an amount, then watch the proof ring while the payment is sealed, proved and submitted.",
    hint: "Amounts over 1000 fail, to show the error state.",
    render: () => <SendPanel to="@midnight_skills" balance={4084} onSend={mockSend} />,
    react: `import {HushhTheme, SendPanel} from "@nikku876/hushh-kit";

<HushhTheme>
  <SendPanel
    to="@midnight_skills"
    balance={4084}
    onSend={async (amount, report) => {
      report({progress: 30, step: 1}); // moves the proof ring
      const txId = await send(amount);
      return {txId};
    }}
  />
</HushhTheme>`,
    html: `<div data-widget="SendPanel"
     data-to="midnight_skills"
     data-balance="4084"></div>

<script>
  document.addEventListener("hushh:send", (e) => {
    const {amount, report} = e.detail.data;
    e.detail.respondWith(send(amount, report)); // resolve {txId}
  });
</script>`,
  },
  {
    id: "send-modal",
    group: "Payments",
    title: "Send modal",
    tag: "SendModal",
    description: "The same send flow in a dialog. Esc and the backdrop close it, except while a proof is running.",
    render: () => <ModalDemo />,
    react: `import {useState} from "react";
import {Button, HushhTheme, SendModal} from "@nikku876/hushh-kit";

export function SendButton() {
  const [open, setOpen] = useState(false);
  return (
    <HushhTheme>
      <Button onClick={() => setOpen(true)}>Send to @midnight_skills</Button>
      <SendModal
        open={open}
        onClose={() => setOpen(false)}
        to="@midnight_skills"
        balance={4084}
        onSend={(amount, report) => send(amount, report)}
      />
    </HushhTheme>
  );
}`,
  },
  {
    id: "pay-me-card",
    group: "Payments",
    title: "Request / pay-me card",
    tag: "PayMeCard",
    description: "A QR and a link to get paid. The QR is drawn in the browser; nothing is sent to a QR service.",
    render: () => (
      <PayMeCard name="nikkudotdev" amount={50} note="Coffee for the demo" link="https://hushh.accuracy.wtf/@nikkudotdev?amount=50" />
    ),
    react: `import {HushhTheme, PayMeCard} from "@nikku876/hushh-kit";

<HushhTheme>
  <PayMeCard
    name="nikkudotdev"
    amount={50}
    note="Coffee for the demo"
    link="https://hushh.accuracy.wtf/@nikkudotdev?amount=50"
  />
</HushhTheme>`,
    html: `<div data-widget="PayMeCard"
     data-name="nikkudotdev"
     data-amount="50"
     data-note="Coffee for the demo"
     data-link="https://hushh.accuracy.wtf/@nikkudotdev?amount=50"></div>`,
  },
  {
    id: "checkout-button",
    group: "Payments",
    title: "Pay with Hushh",
    tag: "CheckoutButton",
    description: "Checkout card for merchants. The webhook tells you an invoice was paid, never who paid it.",
    render: () => (
      <CheckoutButton
        merchant="Nightgate"
        item="API · Pro plan"
        detail="10,000 credits / month"
        lines={[
          {label: "Pro plan", amount: 45},
          {label: "Priority support", amount: 5},
        ]}
        amount={50}
        invoiceId="1042"
        onPay={() => mockAction(1600)}
      />
    ),
    react: `import {CheckoutButton, HushhTheme} from "@nikku876/hushh-kit";

<HushhTheme>
  <CheckoutButton
    merchant="Nightgate"
    item="API · Pro plan"
    detail="10,000 credits / month"
    lines={[
      {label: "Pro plan", amount: 45},
      {label: "Priority support", amount: 5},
    ]}
    amount={50}
    invoiceId="1042"
    onPay={({amount, invoiceId}) => checkout(amount, invoiceId)}
  />
</HushhTheme>`,
    html: `<div data-widget="CheckoutButton"
     data-merchant="Nightgate"
     data-item="API · Pro plan"
     data-detail="10,000 credits / month"
     data-amount="50"
     data-invoice-id="1042"></div>

<script>
  document.addEventListener("hushh:pay", (e) => {
    e.detail.respondWith(checkout(e.detail.data));
  });
</script>`,
  },
  {
    id: "claim-link",
    group: "Gifts & links",
    title: "Claim link",
    tag: "ClaimLink",
    description:
      "Open a claim link: see what it holds, then claim it with a zero-knowledge proof. No account needed. The button fills as the proof runs.",
    hint: "Sample data. The second card shows a link that's already been claimed.",
    render: () => (
      <div className="hk-stack" style={{gap: "1rem"}}>
        <ClaimLink link={DEMO_LINK} inspect={mockInspect} onClaim={mockClaim} />
        <ClaimLink link={DEMO_LINK_USED} inspect={mockInspect} onClaim={mockClaim} />
      </div>
    ),
    react: `import {ClaimLink, HushhTheme, createLinkInspector} from "@nikku876/hushh-kit";

<HushhTheme>
  <ClaimLink
    link={new URLSearchParams(location.search).get("p") ?? undefined}
    inspect={createLinkInspector(reader)}
    onClaim={(secret, report) => claimLink(secret, report)} // resolve {txId}
  />
</HushhTheme>`,
    html: `<div data-widget="ClaimLink"
     data-link="https://hushh.accuracy.wtf/c?p=…"></div>

<script>
  document.addEventListener("hushh:inspect-link", (e) => {
    e.detail.respondWith(inspect(e.detail.data.secret)); // {amount, claimed} | null
  });
  document.addEventListener("hushh:claim-link", (e) => {
    const {secret, report} = e.detail.data;
    e.detail.respondWith(claim(secret, report));
  });
</script>`,
  },
  {
    id: "passport-card",
    group: "Identity",
    title: "Passport card",
    tag: "PassportCard",
    description: "Read-only Midnight Passport, like the one in the Hushh app. Move your pointer over it.",
    render: () => <PassportCard name="nikkudotdev" passportId="HP-DCFB-8EF6" issued="#0006" unlocked xHandle="itsnikku876" emailVerified />,
    react: `import {HushhTheme, PassportCard} from "@nikku876/hushh-kit";

<HushhTheme>
  <PassportCard
    name="nikkudotdev"
    passportId="HP-DCFB-8EF6"
    issued="#0006"
    unlocked
    xHandle="itsnikku876"
    emailVerified
  />
</HushhTheme>`,
    html: `<div data-widget="PassportCard"
     data-name="nikkudotdev"
     data-passport-id="HP-DCFB-8EF6"
     data-issued="#0006"
     data-unlocked
     data-x="itsnikku876"
     data-email-verified></div>`,
  },
  {
    id: "name-badge",
    group: "Identity",
    title: "Name badge",
    tag: "NameBadge",
    description: "Inline .night identity for comments, chats and lists. Three sizes, avatar optional.",
    render: () => (
      <div className="hk-card">
        <div className="hk-stack">
          <NameBadge name="midnight_skills" />
          <p className="hk-sub" style={{color: "var(--hk-text)"}}>Great demo! Just tipped you.</p>
          <NameBadge name="beo_halfhand" />
          <p className="hk-sub" style={{color: "var(--hk-text)"}}>Same, sent one via X handle.</p>
        </div>
        <div className="hk-row" style={{flexWrap: "wrap"}}>
          <NameBadge name="alice" size="sm" avatar={false} />
          <NameBadge name="alice" size="md" />
          <NameBadge name="alice" size="lg" verified={false} />
        </div>
      </div>
    ),
    react: `import {HushhTheme, NameBadge} from "@nikku876/hushh-kit";

<HushhTheme>
  <NameBadge name="midnight_skills" />
  <NameBadge name="alice" size="sm" avatar={false} />
  <NameBadge name="alice" size="lg" verified={false} />
</HushhTheme>`,
    html: `<span data-widget="NameBadge" data-name="midnight_skills"></span>
<span data-widget="NameBadge" data-name="alice" data-size="sm" data-show-avatar="false"></span>`,
  },
  {
    id: "invoice-link",
    group: "Business",
    title: "Invoice / payment link",
    tag: "InvoiceLink",
    description:
      "Turn an amount and your order reference into a pay link and QR. The reference is hashed into an opaque 16-byte ref, so the payer never sees your order IDs.",
    hint: "The link is real (…/@name?amount=…&ref=…). The SDK reads ref once payment references ship (roadmap Phase 2); webhooks follow in Phase 3.",
    render: () => <InvoiceLink to="nikkudotdev" defaultAmount={250} defaultReference="order_1042" />,
    react: `import {HushhTheme, InvoiceLink} from "@nikku876/hushh-kit";

<HushhTheme>
  <InvoiceLink
    to="nikkudotdev"
    defaultAmount={250}
    defaultReference="order_1042"
    onCreate={(invoice) => saveInvoice(invoice)} // {to, amount, reference, ref, link}
  />
</HushhTheme>`,
    html: `<div data-widget="InvoiceLink"
     data-to="nikkudotdev"
     data-amount="250"
     data-reference="order_1042"></div>

<script>
  document.addEventListener("hushh:invoice", (e) => {
    saveInvoice(e.detail.data); // {to, amount, reference, ref, link}
  });
</script>`,
  },
  {
    id: "proof-progress",
    group: "Utilities",
    title: "Proving progress",
    tag: "ProofProgress",
    description: "Shows Seal → Prove → Submit while a zero-knowledge proof is generated. Ring or bar.",
    render: () => (
      <div className="hk-stack" style={{gap: "0.9rem"}}>
        <LiveProgress />
        <div className="hk-card">
          <ProofProgress progress={64} current={1} variant="bar" surface="plain" label="Generating ZK proof…" />
        </div>
      </div>
    ),
    react: `import {HushhTheme, ProofProgress} from "@nikku876/hushh-kit";

<HushhTheme>
  <ProofProgress progress={72} current={1} />
  <ProofProgress progress={64} current={1} variant="bar" surface="plain" />
</HushhTheme>`,
    html: `<div data-widget="ProofProgress" data-progress="72" data-step="1"></div>`,
  },
  {
    id: "primitives",
    group: "Utilities",
    title: "Buttons, amounts & badges",
    tag: "Button · AmountPicker · Badge",
    description: "The building blocks every widget is made from, for building your own.",
    render: () => (
      <div className="hk-stack" style={{gap: "0.9rem"}}>
        <AmountDemo />
        <div className="hk-card">
          <Button block>Primary</Button>
          <Button block variant="ghost">
            Ghost
          </Button>
          <Button block variant="accent" loading>
            Loading
          </Button>
          <div className="hk-row" style={{flexWrap: "wrap"}}>
            <Badge tone="success">Paid</Badge>
            <Badge tone="warning">Pending</Badge>
            <Badge>Expired</Badge>
            <Badge tone="danger">Failed</Badge>
            <Badge tone="solid">Invite</Badge>
          </div>
        </div>
      </div>
    ),
    react: `import {AmountPicker, Badge, Button, HushhTheme} from "@nikku876/hushh-kit";

const [amount, setAmount] = useState<number | null>(25);

<HushhTheme>
  <AmountPicker amounts={[5, 10, 25]} value={amount} onChange={setAmount} allowCustom max={120} />
  <Button block>Primary</Button>
  <Button block variant="ghost">Ghost</Button>
  <Button block variant="accent" loading>Loading</Button>
  <Badge tone="success">Paid</Badge>
  <Badge tone="warning">Pending</Badge>
</HushhTheme>`,
  },
];
