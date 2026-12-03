import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {Button} from "../primitives/Button";
import {AmountPicker} from "../primitives/AmountPicker";
import {Amount, Person, PrivacyNote} from "../primitives/Identity";
import {ProofProgress, DEFAULT_STEPS} from "../primitives/ProofProgress";
import {CheckIcon, EyeOffIcon, SendIcon, XIcon} from "../icons";
import {formatAmount, normalizeName} from "../format";
import {useAction, type ProgressReporter, type ProgressUpdate} from "../types";
import {HushhTheme, useHushhTheme} from "../theme/HushhTheme";

export interface SendPanelProps {
  /** `@handle` or `name.night`. */
  to: string;
  avatar?: string;
  /** Wallet balance in whole tokens, for the header and the Max option. */
  balance?: number;
  amounts?: readonly number[];
  defaultAmount?: number;
  steps?: readonly string[];
  /**
   * Does the payment. Call `report` to move the proof progress ring.
   * Resolve with an optional tx id to show on the success screen.
   */
  onSend?: (amount: number, report: ProgressReporter) => Promise<{txId?: string} | void>;
  onDone?: () => void;
  onClose?: () => void;
}

/** The send flow as an inline card: amount → proving → sent. */
export function SendPanel({
  to,
  avatar,
  balance,
  amounts = [10, 50, 100],
  defaultAmount,
  steps = DEFAULT_STEPS,
  onSend,
  onDone,
  onClose,
}: SendPanelProps) {
  const {symbol} = useHushhTheme();
  const [amount, setAmount] = useState<number | null>(defaultAmount ?? amounts[amounts.length - 1] ?? null);
  const [progress, setProgress] = useState<ProgressUpdate>({progress: 0, step: 0});
  const {status, error, result, run, reset} = useAction(onSend);
  const name = normalizeName(to);
  const over = balance != null && amount != null && amount > balance;

  const send = () => {
    if (amount == null || over) return;
    setProgress({progress: 0, step: 0});
    void run(amount, (u) => setProgress(u));
  };

  const closeBtn = onClose ? (
    <button type="button" className="hk-icon-btn" aria-label="Close" onClick={onClose}>
      <XIcon />
    </button>
  ) : null;

  if (status === "pending") {
    return (
      <div className="hk-card">
        <div className="hk-between">
          <Person name={name} avatar={avatar} handle size={32} sub={`Sending ${formatAmount(amount ?? 0)} ${symbol}`} />
        </div>
        <ProofProgress progress={progress.progress} current={progress.step} steps={steps} />
        <PrivacyNote>Your wallet proves the payment without revealing you.</PrivacyNote>
      </div>
    );
  }

  if (status === "success") {
    const txId = result && typeof result === "object" ? result.txId : undefined;
    return (
      <div className="hk-card" style={{gap: "1rem"}}>
        <div className="hk-center hk-stack" style={{alignItems: "center", gap: "0.55rem", paddingTop: "0.5rem"}}>
          <div className="hk-success-ring">
            <div>
              <CheckIcon />
            </div>
          </div>
          <p className="hk-label">Sent privately</p>
          <Amount value={amount ?? 0} size="lg" />
        </div>
        <hr className="hk-dashed" />
        <div className="hk-rows">
          <div className="hk-kv">
            <span>To</span>
            <span>@{name}</span>
          </div>
          <div className="hk-kv">
            <span>From</span>
            <span className="hk-private">
              <EyeOffIcon /> Hidden
            </span>
          </div>
          <div className="hk-kv">
            <span>Status</span>
            <span>Sealed in the vault</span>
          </div>
          {txId ? (
            <div className="hk-kv">
              <span>Transaction</span>
              <span className="hk-mono hk-truncate" style={{maxWidth: 170}}>
                tx {txId}
              </span>
            </div>
          ) : null}
        </div>
        <Button
          block
          variant="ghost"
          onClick={() => {
            reset();
            onDone?.();
          }}
        >
          Done
        </Button>
      </div>
    );
  }

  return (
    <div className="hk-card">
      <div className="hk-between">
        <p className="hk-label">Send privately</p>
        <div className="hk-row" style={{gap: "0.25rem"}}>
          {balance != null ? (
            <span className="hk-sub">
              Balance <strong style={{color: "var(--hk-text)"}}>{formatAmount(balance)}</strong> {symbol}
            </span>
          ) : null}
          {closeBtn}
        </div>
      </div>

      <div className="hk-inner hk-between" style={{padding: "0.65rem 0.75rem"}}>
        <Person name={name} avatar={avatar} verified handle size={32} />
        <span className="hk-badge" data-tone="success">
          Passport
        </span>
      </div>

      <div className="hk-center" style={{padding: "0.35rem 0"}}>
        <span key={amount ?? 0} className="hk-pop">
          <Amount value={amount ?? 0} size="lg" />
        </span>
      </div>

      <AmountPicker
        amounts={amounts}
        value={amount}
        onChange={(a) => {
          setAmount(a);
          if (status === "error") reset();
        }}
        max={balance}
        limit={balance}
        allowCustom
      />
      {over ? <p className="hk-error">Not enough {symbol} in this wallet.</p> : null}
      {status === "error" && error ? (
        <p className="hk-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button block icon={<SendIcon />} disabled={amount == null || amount <= 0 || over} onClick={send}>
        {status === "error" ? "Try again" : "Send privately"}
      </Button>
      <PrivacyNote>Sealed to @{name} · they see the amount, never who sent it</PrivacyNote>
    </div>
  );
}

export interface SendModalProps extends SendPanelProps {
  open: boolean;
  onClose: () => void;
}

/** SendPanel in a dialog. Esc and the backdrop close it, except while proving. */
export function SendModal({open, onClose, ...panel}: SendModalProps) {
  const theme = useHushhTheme();
  const busy = useRef(false);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy.current) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const onSend: SendPanelProps["onSend"] = panel.onSend
    ? async (amount, report) => {
        busy.current = true;
        try {
          return await panel.onSend!(amount, report);
        } finally {
          busy.current = false;
        }
      }
    : undefined;

  // Portalled to <body>, so re-apply the theme around it.
  return createPortal(
    <HushhTheme mode={theme.mode} radius={theme.radius} accent={theme.accent} symbol={theme.symbol}>
      <div
        className="hk-overlay"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !busy.current) onClose();
        }}
      >
        <div ref={dialog} className="hk-dialog" role="dialog" aria-modal="true" aria-label={`Send to @${normalizeName(panel.to)}`}>
          <SendPanel {...panel} onSend={onSend} onClose={onClose} onDone={panel.onDone ?? onClose} />
        </div>
      </div>
    </HushhTheme>,
    document.body,
  );
}
