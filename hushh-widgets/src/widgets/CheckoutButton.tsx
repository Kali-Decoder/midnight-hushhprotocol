import {Button} from "../primitives/Button";
import {Amount} from "../primitives/Identity";
import {CheckIcon, EyeOffIcon, ShieldCheckIcon} from "../icons";
import {formatAmount} from "../format";
import {useAction} from "../types";
import {useHushhTheme} from "../theme/HushhTheme";

export interface CheckoutLine {
  label: string;
  amount: number;
}

export interface CheckoutButtonProps {
  /** What's being bought, e.g. "Nightgate API · Pro plan". */
  item: string;
  detail?: string;
  amount: number;
  /** Shown in the footer, e.g. `1042` → "invoice #1042". */
  invoiceId?: string;
  /** Merchant name for the header, e.g. "Nightgate". */
  merchant?: string;
  /** Merchant logo URL. Defaults to the first letter. */
  logo?: string;
  /** Optional breakdown. Shown above the total. */
  lines?: readonly CheckoutLine[];
  label?: string;
  /** Starts the payment. Return a promise to show the busy state. */
  onPay?: (p: {amount: number; invoiceId?: string}) => void | Promise<unknown>;
}

/** "Pay with Hushh" checkout card for merchants. */
export function CheckoutButton({
  item,
  detail,
  amount,
  invoiceId,
  merchant,
  logo,
  lines,
  label = "Pay with hushh",
  onPay,
}: CheckoutButtonProps) {
  const {symbol} = useHushhTheme();
  const {status, error, run} = useAction(onPay);
  const paid = status === "success";
  const seller = merchant ?? item.split("·")[0]!.trim();

  return (
    <div className="hk-card">
      <div className="hk-between">
        <div className="hk-row" style={{minWidth: 0}}>
          <span className="hk-logo" aria-hidden="true">
            {logo ? <img src={logo} alt="" /> : seller.charAt(0).toUpperCase()}
          </span>
          <div style={{minWidth: 0}}>
            <p className="hk-title hk-truncate">{seller}</p>
            <p className="hk-sub">Checkout{invoiceId ? ` · #${invoiceId}` : ""}</p>
          </div>
        </div>
        {paid ? (
          <span className="hk-badge" data-tone="success">
            Paid
          </span>
        ) : (
          <span className="hk-badge">Due</span>
        )}
      </div>

      <div className="hk-inner hk-stack" style={{gap: "0.6rem"}}>
        <div className="hk-between" style={{alignItems: "flex-start"}}>
          <div style={{minWidth: 0}}>
            <p className="hk-title">{item}</p>
            {detail ? <p className="hk-sub">{detail}</p> : null}
          </div>
        </div>
        {lines && lines.length ? (
          <div className="hk-rows">
            {lines.map((l) => (
              <div key={l.label} className="hk-kv">
                <span>{l.label}</span>
                <span>
                  {formatAmount(l.amount)} {symbol}
                </span>
              </div>
            ))}
          </div>
        ) : null}
        <hr className="hk-dashed" />
        <div className="hk-between">
          <span className="hk-label">Total</span>
          <Amount value={amount} size="md" />
        </div>
      </div>

      <div className="hk-rows">
        <div className="hk-kv">
          <span>Payer identity</span>
          <span className="hk-private">
            <EyeOffIcon /> Hidden from {seller}
          </span>
        </div>
      </div>

      <Button
        block
        loading={status === "pending"}
        disabled={paid}
        icon={paid ? <CheckIcon /> : <span className="hk-mark" aria-hidden="true">h</span>}
        onClick={() => run({amount, invoiceId})}
      >
        {paid ? "Paid" : status === "pending" ? "Waiting for wallet…" : label}
      </Button>
      {status === "error" && error ? (
        <p className="hk-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="hk-fine">
        <ShieldCheckIcon />
        Private checkout{invoiceId ? ` · invoice #${invoiceId}` : ""}
      </p>
    </div>
  );
}
