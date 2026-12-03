import {useState} from "react";
import {useHushhTheme} from "../theme/HushhTheme";
import {formatAmount} from "../format";

export interface AmountPickerProps {
  amounts: readonly number[];
  value: number | null;
  onChange: (amount: number) => void;
  /** Adds a "Custom" option that turns into a number input. */
  allowCustom?: boolean;
  /** Adds a "Max" option that picks this value. */
  max?: number;
  /** Amounts above this are disabled (e.g. wallet balance). */
  limit?: number;
  /** `segmented`: the app's amount pills (number over symbol). `chips`: compact pills. Default `segmented`. */
  variant?: "segmented" | "chips";
  /** Chips only: show the symbol on the selected chip (`10 NIGHT`). Default true. */
  showSymbol?: boolean;
  disabled?: boolean;
  label?: string;
}

export function AmountPicker({
  amounts,
  value,
  onChange,
  allowCustom = false,
  max,
  limit,
  variant = "segmented",
  showSymbol = true,
  disabled = false,
  label = "Amount",
}: AmountPickerProps) {
  const {symbol} = useHushhTheme();
  const maxIsExtra = max != null && !amounts.includes(max);
  const isPreset = value != null && (amounts.includes(value) || (maxIsExtra && value === max));
  const customActive = value != null && !isPreset;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const commit = () => {
    const n = Number(draft);
    if (draft.trim() !== "" && Number.isFinite(n) && n > 0) onChange(n);
    setEditing(false);
  };
  const startCustom = () => {
    setDraft(customActive && value != null ? String(value) : "");
    setEditing(true);
  };

  const customInput = (className: string) => (
    <input
      className={className}
      type="number"
      inputMode="decimal"
      min={0}
      step="any"
      autoFocus
      aria-label="Custom amount"
      placeholder="0"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") setEditing(false);
      }}
    />
  );

  if (variant === "segmented") {
    const item = (key: string, checked: boolean, onClick: () => void, num: string, unit: string, off = false, name = `${num} ${unit}`) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={checked}
        aria-label={name}
        className="hk-seg-item"
        disabled={disabled || off}
        onClick={onClick}
      >
        <span className="hk-seg-num">{num}</span>
        <span className="hk-seg-unit">{unit}</span>
      </button>
    );
    return (
      <div role="radiogroup" aria-label={label} className="hk-seg">
        {amounts.map((a) =>
          item(String(a), value === a, () => onChange(a), formatAmount(a), symbol, limit != null && a > limit),
        )}
        {maxIsExtra ? item("max", value === max, () => onChange(max!), "Max", formatAmount(max!), max! <= 0, "Max") : null}
        {allowCustom ? (
          editing ? (
            <div className="hk-seg-item" aria-checked="true" role="radio" style={{cursor: "text"}}>
              {customInput("hk-seg-input")}
              <span className="hk-seg-unit">{symbol}</span>
            </div>
          ) : customActive && value != null ? (
            item("custom", true, startCustom, formatAmount(value), "Custom", false, `Custom: ${formatAmount(value)} ${symbol}`)
          ) : (
            item("custom", false, startCustom, "+", "Custom", false, "Custom")
          )
        ) : null}
      </div>
    );
  }

  return (
    <div role="radiogroup" aria-label={label} className="hk-chips">
      {amounts.map((a) => {
        const selected = value === a;
        return (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={selected}
            className="hk-chip"
            disabled={disabled || (limit != null && a > limit)}
            onClick={() => onChange(a)}
          >
            {formatAmount(a)}
            {selected && showSymbol ? ` ${symbol}` : ""}
          </button>
        );
      })}
      {maxIsExtra ? (
        <button
          type="button"
          role="radio"
          aria-checked={value === max}
          className="hk-chip"
          disabled={disabled || max! <= 0}
          onClick={() => onChange(max!)}
        >
          Max
        </button>
      ) : null}
      {allowCustom ? (
        editing ? (
          customInput("hk-chip-input")
        ) : (
          <button type="button" role="radio" aria-checked={customActive} className="hk-chip" disabled={disabled} onClick={startCustom}>
            {customActive && value != null ? `${formatAmount(value)} ${symbol}` : "Custom"}
          </button>
        )
      ) : null}
    </div>
  );
}
