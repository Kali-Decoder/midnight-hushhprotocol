import {useEffect, useId, useRef, useState} from "react";
import {Button, ProgressButton} from "../primitives/Button";
import {Amount, Badge} from "../primitives/Identity";
import {CheckIcon, LinkIcon, LoaderIcon, ShieldCheckIcon} from "../icons";
import {parseClaimLink, shortClaimLink} from "../links";
import {useAction, type ProgressReporter, type ProgressUpdate} from "../types";
import {DEFAULT_STEPS} from "../primitives/ProofProgress";

/** What a claim link holds, as read from the chain. */
export interface ClaimLinkInfo {
  /** Amount in whole tokens (NIGHT). */
  amount: number;
  claimed: boolean;
}

export type ClaimLinkState = "empty" | "invalid" | "checking" | "ready" | "missing" | "claimed-already" | "error";

export interface ClaimLinkProps {
  /** The claim URL or bare secret. Leave out to show a paste field. */
  link?: string;
  /**
   * Reads the link from the chain. Return `null` when its tip isn't on-chain
   * (yet). Use createLinkInspector(reader) with the SDK, or httpLinkInspector(url).
   */
  inspect?: (secret: string) => Promise<ClaimLinkInfo | null>;
  /** Claims to the connected wallet. Call `report` to fill the button. */
  onClaim?: (secret: string, report: ProgressReporter) => Promise<{txId?: string} | void>;
  /** Line under the link. */
  note?: string;
  steps?: readonly string[];
  label?: string;
}

/** Open a claim link: check what it holds, then claim it privately. */
export function ClaimLink({
  link,
  inspect,
  onClaim,
  note = "Also lands in their Inbox under Gift cards.",
  steps = DEFAULT_STEPS,
  label = "Claim privately",
}: ClaimLinkProps) {
  const id = useId();
  const [draft, setDraft] = useState(link ?? "");
  const input = link ?? draft;
  const secret = parseClaimLink(input);

  const [state, setState] = useState<ClaimLinkState>("empty");
  const [info, setInfo] = useState<ClaimLinkInfo | null>(null);
  const [check, setCheck] = useState(0);
  const [progress, setProgress] = useState<ProgressUpdate>({progress: 0, step: 0});
  const claim = useAction(onClaim);
  const seq = useRef(0);

  useEffect(() => {
    const mine = ++seq.current;
    setInfo(null);
    claim.reset();
    if (!input.trim()) return setState("empty");
    if (!secret) return setState("invalid");
    if (!inspect) return setState("ready");
    setState("checking");
    inspect(secret).then(
      (r) => {
        if (mine !== seq.current) return;
        setInfo(r);
        setState(!r ? "missing" : r.claimed ? "claimed-already" : "ready");
      },
      () => mine === seq.current && setState("error"),
    );
    // claim.reset is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secret, input, inspect, check]);

  const startClaim = () => {
    if (!secret) return;
    setProgress({progress: 0, step: 0});
    void claim.run(secret, (u) => setProgress(u));
  };

  const pending = claim.status === "pending";
  const done = claim.status === "success";
  const txId = claim.result && typeof claim.result === "object" ? claim.result.txId : undefined;
  const stepLabel = steps[progress.step] ?? steps[0];

  if (done) {
    return (
      <div className="hk-card hk-center" style={{gap: "0.7rem", paddingBlock: "1.5rem"}}>
        <div className="hk-success-ring">
          <div>
            <CheckIcon />
          </div>
        </div>
        <p className="hk-label">Claimed privately</p>
        {info ? <Amount value={info.amount} size="lg" /> : null}
        <p className="hk-sub">The NIGHT is on its way to your wallet.</p>
        {txId ? (
          <p className="hk-sub hk-mono hk-truncate" style={{maxWidth: "100%"}}>
            tx {txId}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="hk-card">
      <div className="hk-between">
        <label className="hk-label" htmlFor={id}>
          Claim link
        </label>
        {state === "ready" && info ? (
          <Badge tone="success" dot>
            Unclaimed
          </Badge>
        ) : state === "claimed-already" ? (
          <Badge>Already claimed</Badge>
        ) : null}
      </div>

      <div className="hk-link-field" data-state={state}>
        <LinkIcon />
        {link !== undefined ? (
          <span id={id} className="hk-mono hk-truncate" title="Claim link">
            {shortClaimLink(link)}
          </span>
        ) : (
          <input
            id={id}
            className="hk-mono"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Paste a claim link"
            spellCheck={false}
            autoComplete="off"
          />
        )}
        {state === "checking" ? <LoaderIcon className="hk-link-status" style={{animation: "hk-spin 0.8s linear infinite"}} /> : null}
      </div>

      <div aria-live="polite">
        {state === "ready" && info ? (
          <div className="hk-between" style={{animation: "hk-rise 320ms var(--hk-ease) both"}}>
            <span className="hk-sub">Inside this link</span>
            <Amount value={info.amount} size="md" />
          </div>
        ) : state === "claimed-already" && info ? (
          <p className="hk-sub">
            This link’s {info.amount.toLocaleString("en-US")} NIGHT has already been claimed.
          </p>
        ) : state === "missing" ? (
          <p className="hk-sub">Not on-chain yet. If it was just sent, give it a few seconds.</p>
        ) : state === "invalid" ? (
          <p className="hk-error" role="alert">
            That isn’t a Hushh claim link.
          </p>
        ) : state === "error" ? (
          <p className="hk-error" role="alert">
            Couldn’t check this link. Try again.
          </p>
        ) : (
          <p className="hk-sub">{note}</p>
        )}
      </div>

      {pending ? (
        <ProgressButton block progress={progress.progress} icon={<ShieldCheckIcon />} disabled>
          {progress.step >= 1 ? "Generating ZK proof…" : `${stepLabel}…`} {Math.round(progress.progress)}%
        </ProgressButton>
      ) : state === "missing" || state === "error" ? (
        <Button block variant="ghost" onClick={() => setCheck((c) => c + 1)}>
          Check again
        </Button>
      ) : (
        <Button
          block
          icon={<ShieldCheckIcon />}
          disabled={state !== "ready" || !onClaim}
          onClick={startClaim}
        >
          {claim.status === "error" ? "Try again" : state === "claimed-already" ? "Already claimed" : label}
        </Button>
      )}

      {claim.status === "error" && claim.error ? (
        <p className="hk-error" role="alert">
          {claim.error}
        </p>
      ) : null}

      <div className="hk-fine" style={{gap: "1rem"}}>
        <span className="hk-row" style={{gap: "0.35rem"}}>
          <span className="hk-badge-dot" style={{background: "var(--hk-signal)"}} /> No account needed
        </span>
        <span className="hk-row" style={{gap: "0.35rem"}}>
          <span className="hk-badge-dot" style={{background: "var(--hk-signal)"}} /> Private claim
        </span>
      </div>
    </div>
  );
}
