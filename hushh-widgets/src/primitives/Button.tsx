import type {ButtonHTMLAttributes, ReactNode} from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "accent";
  size?: "sm" | "md";
  /** Stretch to the container width. */
  block?: boolean;
  /** Shows a spinner, sets aria-busy and blocks clicks. */
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  loading = false,
  icon,
  children,
  disabled,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`hk-btn ${className}`.trim()}
      data-variant={variant}
      data-size={size}
      data-block={block}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <span className="hk-spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

export interface ProgressButtonProps extends Omit<ButtonProps, "variant" | "loading"> {
  /** 0–100. The accent fill grows left to right; the rest stays solid. */
  progress: number;
}

/** A primary button that doubles as a progress bar while a proof runs. */
export function ProgressButton({progress, children, className = "", style, ...rest}: ProgressButtonProps) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <Button
      {...rest}
      className={`hk-progress-btn ${className}`.trim()}
      aria-busy="true"
      style={{...style, ["--hk-p" as string]: `${pct}%`}}
    >
      <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="hk-progress-label">
        {children}
      </span>
    </Button>
  );
}

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: ReactNode;
}

/** Small pill toggle. Use inside a role="radiogroup" for single choice. */
export function Chip({selected, icon, children, className = "", type = "button", ...rest}: ChipProps) {
  return (
    <button type={type} className={`hk-chip ${className}`.trim()} aria-pressed={selected} {...rest}>
      {icon}
      {children}
    </button>
  );
}
