export const DEFAULT_STEPS = ["Seal", "Prove", "Submit"] as const;

export interface ProofProgressProps {
  /** 0–100. */
  progress: number;
  /** Index of the step in progress. Steps before it show as done. */
  current?: number;
  steps?: readonly string[];
  label?: string;
  variant?: "ring" | "bar";
  /** `ink` = dark panel like the app's proving screen; `plain` = no panel. */
  surface?: "ink" | "plain";
}

function StepList({steps, current}: {steps: readonly string[]; current: number}) {
  return (
    <ol className="hk-steps" style={{listStyle: "none", padding: 0, margin: 0}}>
      {steps.map((s, i) => (
        <li key={s} className="hk-step" data-state={i < current ? "done" : i === current ? "active" : "todo"}>
          <span className="hk-step-dot" aria-hidden="true" />
          {s}
        </li>
      ))}
    </ol>
  );
}

/** Progress for the slow part of a private payment: sealing, proving, submitting. */
export function ProofProgress({
  progress,
  current = 0,
  steps = DEFAULT_STEPS,
  label = "Generating proof — keep the wallet open",
  variant = "ring",
  surface = "ink",
}: ProofProgressProps) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  const r = 30;
  const c = 2 * Math.PI * r;

  const body =
    variant === "ring" ? (
      <div className="hk-stack" style={{alignItems: "center", gap: "0.85rem"}}>
        <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
          <circle className="hk-ring-track" cx="38" cy="38" r={r} fill="none" strokeWidth="5" />
          <circle
            className="hk-ring-value"
            cx="38"
            cy="38"
            r={r}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
            transform="rotate(-90 38 38)"
          />
          <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="800" fill="currentColor">
            {pct}%
          </text>
        </svg>
        <p className="hk-mono" style={{fontSize: 11.5, opacity: 0.8}}>{label}</p>
        <StepList steps={steps} current={current} />
      </div>
    ) : (
      <div className="hk-stack">
        <div className="hk-between hk-mono" style={{fontSize: 11.5}}>
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
        <div className="hk-bar">
          <span style={{width: `${pct}%`}} />
        </div>
        <StepList steps={steps} current={current} />
      </div>
    );

  return (
    <div
      className={surface === "ink" ? "hk-ink-panel" : undefined}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
    >
      {body}
    </div>
  );
}
