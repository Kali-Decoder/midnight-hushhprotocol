import {useState} from "react";
import {Button} from "../primitives/Button";
import {AmountPicker} from "../primitives/AmountPicker";
import {Amount, Person, PrivacyNote} from "../primitives/Identity";
import {CheckIcon, EyeOffIcon} from "../icons";
import {formatAmount, normalizeName} from "../format";
import {useAction} from "../types";
import {useHushhTheme} from "../theme/HushhTheme";

export interface TipButtonProps {
  /** Who gets the tip: `@handle` or `name.night`. */
  to: string;
  avatar?: string;
  /** Line under the name. */
  note?: string;
  /** Show the verified check next to the name. Default true. */
  verified?: boolean;
  amounts?: readonly number[];
  defaultAmount?: number;
  allowCustom?: boolean;
  label?: string;
  /** Called with the chosen amount. Return a promise to show the busy state. */
  onTip?: (amount: number, to: string) => void | Promise<unknown>;
}

/** "Support @name" card with preset amounts and one button. */
export function TipButton({
  to,
  avatar,
  note = "Tips are sealed. Only they can open them.",
  verified = true,
  amounts = [5, 10, 25],
  defaultAmount,
  allowCustom = true,
  label = "Tip privately",
  onTip,
}: TipButtonProps) {
  const {symbol} = useHushhTheme();
  const [amount, setAmount] = useState<number | null>(defaultAmount ?? amounts[1] ?? amounts[0] ?? null);
  const {status, error, run, reset} = useAction(onTip);
  const handle = normalizeName(to);

  if (status === "success") {
    return (
      <div className="hk-card hk-center" style={{gap: "0.75rem", paddingBlock: "1.5rem"}}>
        <div className="hk-success-ring">
          <div>
            <CheckIcon />
          </div>
        </div>
        <p className="hk-label">Tip sealed</p>
        <Amount value={amount ?? 0} size="lg" />
        <p className="hk-sub">Only @{handle} can open it. Your name stays hidden.</p>
        <Button variant="ghost" size="sm" onClick={reset} style={{alignSelf: "center"}}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <div className="hk-card">
      <div className="hk-between" style={{alignItems: "flex-start"}}>
        <Person name={handle} avatar={avatar} verified={verified} handle ring size={40} sub={note} />
      </div>
      <AmountPicker
        amounts={amounts}
        value={amount}
        onChange={(a) => {
          setAmount(a);
          if (status === "error") reset();
        }}
        allowCustom={allowCustom}
        disabled={status === "pending"}
      />
      <Button
        block
        loading={status === "pending"}
        disabled={amount == null}
        icon={<EyeOffIcon />}
        onClick={() => amount != null && run(amount, handle)}
      >
        {status === "pending"
          ? "Sealing your tip…"
          : amount != null && label === "Tip privately"
            ? `Tip ${formatAmount(amount)} ${symbol} privately`
            : label}
      </Button>
      {status === "error" && error ? (
        <p className="hk-error" role="alert">
          {error}
        </p>
      ) : null}
      <PrivacyNote>Sealed to @{handle} on Midnight · sender never shown</PrivacyNote>
    </div>
  );
}
