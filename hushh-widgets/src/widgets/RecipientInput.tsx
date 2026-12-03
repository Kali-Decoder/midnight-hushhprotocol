import {useEffect, useId, useRef, useState, type ReactElement} from "react";
import {CheckIcon, LoaderIcon, MailIcon, MoonIcon, XLogoIcon, AlertIcon} from "../icons";
import {Badge, Person} from "../primitives/Identity";
import type {Recipient, RecipientKind} from "../types";

export type ResolveState = "idle" | "resolving" | "found" | "missing" | "error";

export interface RecipientInputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  kind?: RecipientKind;
  defaultKind?: RecipientKind;
  onKindChange?: (kind: RecipientKind) => void;
  /** Which recipient kinds to offer. Default all three. */
  kinds?: readonly RecipientKind[];
  /**
   * Looks the recipient up. The widget debounces and cancels stale calls.
   * Return `null` when there is no passport for that name.
   */
  resolve?: (query: string, kind: RecipientKind) => Promise<Recipient | null>;
  /** Fires with the recipient once found, and `null` when the input changes. */
  onResolved?: (recipient: Recipient | null) => void;
  debounceMs?: number;
  label?: string;
}

const KIND_META: Record<RecipientKind, {label: string; placeholder: string; icon: ReactElement; prefix: ReactElement | string}> = {
  username: {label: "X handle", placeholder: "midnight_skills", icon: <XLogoIcon />, prefix: "@"},
  email: {label: "Email", placeholder: "name@example.com", icon: <MailIcon />, prefix: <MailIcon />},
  night: {label: ".night", placeholder: "alice", icon: <MoonIcon />, prefix: <MoonIcon />},
};

/** Pay-by-name input: type a handle, email or .night name, see who it resolves to. */
export function RecipientInput({
  value,
  defaultValue = "",
  onChange,
  kind,
  defaultKind = "username",
  onKindChange,
  kinds = ["username", "email", "night"],
  resolve,
  onResolved,
  debounceMs = 350,
  label = "To",
}: RecipientInputProps) {
  const id = useId();
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [innerKind, setInnerKind] = useState<RecipientKind>(defaultKind);
  const q = value ?? innerValue;
  const k = kind ?? innerKind;
  const meta = KIND_META[k];

  const [state, setState] = useState<ResolveState>("idle");
  const [found, setFound] = useState<Recipient | null>(null);
  const seq = useRef(0);
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;

  useEffect(() => {
    const query = q.trim().replace(/^@/, "");
    const mine = ++seq.current;
    setFound(null);
    onResolvedRef.current?.(null);
    if (!query || !resolve) {
      setState("idle");
      return;
    }
    setState("resolving");
    const t = setTimeout(() => {
      resolve(query, k).then(
        (r) => {
          if (mine !== seq.current) return;
          setFound(r);
          setState(r ? "found" : "missing");
          onResolvedRef.current?.(r);
        },
        () => mine === seq.current && setState("error"),
      );
    }, debounceMs);
    return () => clearTimeout(t);
  }, [q, k, resolve, debounceMs]);

  const setQ = (v: string) => {
    if (value === undefined) setInnerValue(v);
    onChange?.(v);
  };
  const setK = (next: RecipientKind) => {
    if (kind === undefined) setInnerKind(next);
    onKindChange?.(next);
  };

  return (
    <div className="hk-card">
      <div className="hk-between">
        <label htmlFor={id} className="hk-label">
          {label}
        </label>
        {state === "resolving" ? <span className="hk-sub">Looking up…</span> : null}
      </div>

      {kinds.length > 1 ? (
        <div className="hk-tabs" role="tablist" aria-label="Recipient type">
          {kinds.map((kk) => (
            <button
              key={kk}
              type="button"
              role="tab"
              aria-selected={kk === k}
              className="hk-tab"
              onClick={() => setK(kk)}
            >
              {KIND_META[kk].icon}
              {KIND_META[kk].label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="hk-shell" data-state={state}>
        <span className="hk-shell-badge" aria-hidden="true">
          {meta.prefix}
        </span>
        <input
          id={id}
          value={q}
          placeholder={meta.placeholder}
          autoComplete="off"
          spellCheck={false}
          inputMode={k === "email" ? "email" : "text"}
          onChange={(e) => setQ(e.target.value)}
          aria-describedby={`${id}-status`}
        />
        <span className="hk-shell-status" aria-hidden="true">
          {state === "resolving" ? <LoaderIcon style={{animation: "hk-spin 0.8s linear infinite"}} /> : null}
          {state === "found" ? <CheckIcon /> : null}
          {state === "missing" || state === "error" ? <AlertIcon /> : null}
        </span>
      </div>

      <div id={`${id}-status`} aria-live="polite">
        {state === "found" && found ? (
          <div className="hk-inner hk-between" style={{animation: "hk-rise 320ms var(--hk-ease) both"}}>
            <Person
              name={found.name}
              avatar={found.avatar}
              verified
              ring
              size={36}
              proofs={found.verified?.length ? found.verified : undefined}
              sub={found.verified?.length ? undefined : "Passport found"}
            />
            <Badge tone="success" dot>
              Ready
            </Badge>
          </div>
        ) : state === "missing" ? (
          <div className="hk-inner" style={{animation: "hk-rise 320ms var(--hk-ease) both"}}>
            <p className="hk-title">No passport yet</p>
            <p className="hk-sub">You can still send a claim link they open later.</p>
          </div>
        ) : state === "error" ? (
          <p className="hk-error" role="alert">
            Couldn't look that up. Try again.
          </p>
        ) : (
          <p className="hk-sub">Payments go to their passport, never to a wallet address.</p>
        )}
      </div>
    </div>
  );
}
