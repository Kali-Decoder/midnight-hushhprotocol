// Docs site data: links, groups, components that aren't built yet, and props tables.

export const LINKS = {
  repo: "https://github.com/Kali-Decoder/midnight-hushhprotocol",
  issues: "https://github.com/Kali-Decoder/midnight-hushhprotocol/issues",
  app: "https://hushh.accuracy.wtf",
  x: "https://x.com/hushhprotocol",
  sdk: "https://www.npmjs.com/package/@nikku876/hushh-sdk",
  midnight: "https://docs.midnight.network",
};

export const KIT_VERSION = "0.0.1";
export const SDK_VERSION = "0.1.0";

export const GROUPS = ["Live · SDK", "Payments", "Identity", "Gifts & links", "Receiving", "Business", "Utilities"] as const;
export type Group = (typeof GROUPS)[number];

/** On the reference sheet, not built yet. Shown in the sidebar as "Soon". */
export const SOON: {title: string; group: Group}[] = [
  {title: "Gift card creator", group: "Gifts & links"},
  {title: "Scratch-to-claim", group: "Gifts & links"},
  {title: "Group gift", group: "Gifts & links"},
  {title: "Connect socials", group: "Identity"},
  {title: "Passkey sign-in", group: "Identity"},
  {title: "Inbox", group: "Receiving"},
  {title: "Notification bell", group: "Receiving"},
  {title: "Receipt card", group: "Receiving"},
  {title: "Batch payouts", group: "Business"},
  {title: "Payment status", group: "Business"},
  {title: "Lookout", group: "Business"},
];

export type PropRow = [name: string, type: string, def: string, description: string];

const theme: PropRow = ["…", "", "", "Wrap in <HushhTheme> for styles. Amounts use its symbol (default NIGHT)."];

export const PROPS: Record<string, PropRow[]> = {
  "invoice-link": [
    ["to", "string", "required", "Your .night name: who gets paid."],
    ["defaultAmount / defaultReference", "number / string", "—", "Prefill the form."],
    ["baseUrl", "string", "https://hushh.accuracy.wtf", "Origin of the pay link."],
    ["createLink", "(draft) => string | Promise<string>", "local URL", "Build or store the invoice on your server instead."],
    ["onCreate", "(invoice) => void", "—", "{to, amount, reference, ref, link}: save it to match payments later."],
    ["onCopy", "(link) => void", "—", "After copying."],
    ["note", "string", "“Payer stays private…”", "Line under the link."],
  ],
  "claim-link": [
    ["link", "string", "paste field", "Claim URL (…/c?p=…) or bare secret. Leave out to let people paste one."],
    ["inspect", "(secret) => Promise<{amount, claimed} | null>", "—", "Reads the link from the chain. createLinkInspector(reader) or httpLinkInspector(url)."],
    ["onClaim", "(secret, report) => Promise<{txId?}>", "—", "Claims to the connected wallet. report({progress, step}) fills the button."],
    ["note", "string", "“Also lands in their Inbox…”", "Line under the link."],
    ["label", "string", "“Claim privately”", "Button text."],
  ],
  "live-claim-link": [
    ["inspect", "httpLinkInspector(\"/api/hushh\")", "—", "Real findLink through the local SDK bridge. Read-only."],
    ["onClaim", "—", "not wired", "Claiming needs a wallet and in-browser proving (next step)."],
  ],
  "live-lookup": [
    ["resolve", "(query, kind) => Promise<Recipient | null>", "—", "Use createResolver(reader) with an SDK HushhReader, or httpResolver(url)."],
    ["onResolved", "(recipient | null) => void", "—", "Fires when a lookup finishes, and with null when the input changes."],
  ],
  "tip-button": [
    ["to", "string", "required", "Recipient: @handle or name.night."],
    ["amounts", "number[]", "[5, 10, 25]", "Preset amounts."],
    ["defaultAmount", "number", "2nd preset", "Selected on load."],
    ["allowCustom", "boolean", "true", "Adds a Custom option."],
    ["verified", "boolean", "true", "Green check next to the name."],
    ["note", "string", "“Tips are sealed…”", "Line under the name."],
    ["avatar", "string", "gradient", "Image URL."],
    ["onTip", "(amount, to) => void | Promise", "—", "Do the payment. A promise shows busy, success and error states."],
    theme,
  ],
  "recipient-input": [
    ["resolve", "(query, kind) => Promise<Recipient | null>", "—", "Debounced; stale results are ignored."],
    ["onResolved", "(recipient | null) => void", "—", "Found recipient, or null while typing."],
    ["value / defaultValue", "string", "\"\"", "Controlled or uncontrolled input."],
    ["kind / defaultKind", "\"username\" | \"email\" | \"night\"", "\"username\"", "Selected tab."],
    ["kinds", "RecipientKind[]", "all three", "Which tabs to show."],
    ["debounceMs", "number", "350", "Delay before looking up."],
  ],
  "send-panel": [
    ["to", "string", "required", "Recipient: @handle or name.night."],
    ["balance", "number", "—", "Shows the balance, adds Max, disables larger amounts."],
    ["amounts", "number[]", "[10, 50, 100]", "Preset amounts."],
    ["steps", "string[]", "Seal · Prove · Submit", "Labels for the proof progress."],
    ["onSend", "(amount, report) => Promise<{txId?}>", "—", "Call report({progress, step}) to move the ring."],
    ["onDone / onClose", "() => void", "—", "Done button / close button."],
  ],
  "send-modal": [
    ["open", "boolean", "required", "Show the dialog."],
    ["onClose", "() => void", "required", "Esc and backdrop call it, except while proving."],
    ["…SendPanel props", "", "", "Everything SendPanel takes."],
  ],
  "pay-me-card": [
    ["name", "string", "required", "Your .night name."],
    ["link", "string", "required", "Pay link used by the QR and Copy."],
    ["amount", "number", "any amount", "Requested amount."],
    ["note", "string", "—", "Shown in quotes."],
    ["onCopy", "(link) => void", "—", "After copying."],
    ["onShare", "(link) => void", "X post", "Override the Share button."],
  ],
  "checkout-button": [
    ["item", "string", "required", "What's being bought."],
    ["amount", "number", "required", "Total."],
    ["merchant", "string", "from item", "Name in the header."],
    ["lines", "{label, amount}[]", "—", "Breakdown above the total."],
    ["invoiceId", "string", "—", "Shown as #1042."],
    ["logo", "string", "first letter", "Merchant logo URL."],
    ["onPay", "({amount, invoiceId}) => void | Promise", "—", "Start the payment."],
  ],
  "passport-card": [
    ["name", "string", "required", ".night name."],
    ["passportId", "string", "—", "e.g. HP-DCF8-8EF6 (passportNumber(tipPk))."],
    ["issued", "string", "—", "e.g. #0006 (issuedLabel(index))."],
    ["xHandle", "string", "—", "Linked X account."],
    ["emailVerified", "boolean", "false", "Linked email."],
    ["unlocked", "boolean", "—", "This device's passkey. Leave out for other people: badge shows On-chain."],
    ["interactive", "boolean", "true", "Pointer tilt and sheen."],
  ],
  "name-badge": [
    ["name", "string", "required", "@handle, name or name.night."],
    ["verified", "boolean", "true", "Green check."],
    ["avatar", "boolean | string", "true", "Show a gradient avatar, or an image URL."],
    ["size", "\"sm\" | \"md\" | \"lg\"", "\"md\"", "Size."],
  ],
  "proof-progress": [
    ["progress", "number", "required", "0–100."],
    ["current", "number", "0", "Index of the step in progress."],
    ["steps", "string[]", "Seal · Prove · Submit", "Step labels."],
    ["variant", "\"ring\" | \"bar\"", "\"ring\"", "Shape."],
    ["surface", "\"ink\" | \"plain\"", "\"ink\"", "Dark panel or none."],
  ],
  primitives: [
    ["Button.variant", "\"primary\" | \"ghost\" | \"accent\"", "\"primary\"", "Style."],
    ["Button.loading", "boolean", "false", "Spinner + aria-busy."],
    ["AmountPicker.variant", "\"segmented\" | \"chips\"", "\"segmented\"", "App-style pills or compact chips."],
    ["AmountPicker.max / limit", "number", "—", "Max option / disable larger amounts."],
    ["Badge.tone", "\"neutral\" | \"success\" | \"warning\" | \"danger\" | \"solid\"", "\"neutral\"", "Colour."],
  ],
};
