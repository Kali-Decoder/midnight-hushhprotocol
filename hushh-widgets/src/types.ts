import {useCallback, useEffect, useRef, useState} from "react";

/** A resolved payee. Widgets never show or accept a raw wallet address. */
export interface Recipient {
  /** `.night` name without the suffix, e.g. `midnight_skills`. */
  name: string;
  avatar?: string;
  /** Has a Midnight Passport, so payments are sealed to them directly. */
  hasPassport: boolean;
  /** Linked identities shown as proof, e.g. `["x", "email"]`. */
  verified?: readonly ("x" | "email" | "github")[];
  /** The X handle, when linked. */
  xHandle?: string;
}

export type RecipientKind = "username" | "email" | "night";

/** Progress a long-running payment can report back to the widget. */
export interface ProgressUpdate {
  /** 0–100. */
  progress: number;
  /** Index into the step labels (Seal / Prove / Submit). */
  step: number;
}

export type ProgressReporter = (update: ProgressUpdate) => void;

export type ActionStatus = "idle" | "pending" | "success" | "error";

/**
 * Runs an async callback and tracks idle → pending → success | error.
 * Widgets don't know how a payment happens: the host passes a callback.
 */
export function useAction<A extends unknown[], R>(fn: ((...args: A) => R | Promise<R>) | undefined) {
  const [status, setStatus] = useState<ActionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<R | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const run = useCallback(
    async (...args: A) => {
      if (!fn) return;
      setStatus("pending");
      setError(null);
      try {
        const r = await fn(...args);
        if (!alive.current) return;
        setResult(r);
        setStatus("success");
      } catch (e) {
        if (!alive.current) return;
        setError(e instanceof Error ? e.message : String(e));
        setStatus("error");
      }
    },
    [fn],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setResult(null);
  }, []);

  return {status, error, result, run, reset};
}
