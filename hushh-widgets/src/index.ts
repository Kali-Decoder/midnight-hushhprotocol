// Theme
export {HushhTheme, useHushhTheme} from "./theme/HushhTheme";
export type {HushhThemeConfig, ThemeMode, ThemeRadius} from "./theme/HushhTheme";
export {KIT_CSS, injectKitStyles} from "./theme/styles";

// Primitives
export {Button, Chip, ProgressButton} from "./primitives/Button";
export type {ButtonProps, ChipProps, ProgressButtonProps} from "./primitives/Button";
export {AmountPicker} from "./primitives/AmountPicker";
export type {AmountPickerProps} from "./primitives/AmountPicker";
export {Avatar, Badge, NameBadge, NightName, Amount, Person, PrivacyNote} from "./primitives/Identity";
export type {AvatarProps, BadgeProps, NameBadgeProps, AmountProps, PersonProps} from "./primitives/Identity";
export {ProofProgress, DEFAULT_STEPS} from "./primitives/ProofProgress";
export type {ProofProgressProps} from "./primitives/ProofProgress";
export {QrCode} from "./primitives/QrCode";

// Widgets
export {TipButton} from "./widgets/TipButton";
export type {TipButtonProps} from "./widgets/TipButton";
export {RecipientInput} from "./widgets/RecipientInput";
export type {RecipientInputProps, ResolveState} from "./widgets/RecipientInput";
export {SendPanel, SendModal} from "./widgets/SendModal";
export type {SendPanelProps, SendModalProps} from "./widgets/SendModal";
export {PayMeCard} from "./widgets/PayMeCard";
export type {PayMeCardProps} from "./widgets/PayMeCard";
export {CheckoutButton} from "./widgets/CheckoutButton";
export type {CheckoutButtonProps, CheckoutLine} from "./widgets/CheckoutButton";
export {ClaimLink} from "./widgets/ClaimLink";
export type {ClaimLinkProps, ClaimLinkInfo, ClaimLinkState} from "./widgets/ClaimLink";
export {InvoiceLink} from "./widgets/InvoiceLink";
export type {InvoiceLinkProps, Invoice} from "./widgets/InvoiceLink";
export {parseClaimLink, shortClaimLink, claimUrl, refFromString, invoiceUrl, isValidReference} from "./links";
export {PassportCard} from "./widgets/PassportCard";
export type {PassportCardProps} from "./widgets/PassportCard";

// Shared
export {useAction} from "./types";
export type {Recipient, RecipientKind, ProgressUpdate, ProgressReporter, ActionStatus} from "./types";
export {formatAmount, normalizeName} from "./format";

// SDK glue (structural types, no SDK dependency)
export {
  createResolver,
  httpResolver,
  createLinkInspector,
  httpLinkInspector,
  toRecipient,
  toPassport,
  queryFor,
  passportNumber,
  issuedLabel,
  fromUnits,
  NIGHT_DECIMALS,
} from "./sdk";
export type {NameRecordLike, ReaderLike, LinkReaderLike, ResolvedPassport} from "./sdk";
