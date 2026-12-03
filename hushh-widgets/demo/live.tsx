// Live examples: real reads from Midnight through the local SDK bridge
// (dev/hushh-dev-api.ts). Read-only: no wallet, no transactions.
import {useEffect, useMemo, useState} from "react";
import {Badge, ClaimLink, PassportCard, RecipientInput, httpLinkInspector, httpResolver, type RecipientKind, type ResolvedPassport} from "../src";

const API = "/api/hushh";

interface Status {
  ok: boolean;
  network?: string;
  registry?: string;
  indexer?: string;
  names?: number;
  ms?: number;
  error?: string;
}

export function useStatus() {
  const [status, setStatus] = useState<Status | null>(null);
  useEffect(() => {
    fetch(`${API}/status`)
      .then((r) => r.json())
      .then(setStatus)
      .catch((e) => setStatus({ok: false, error: String(e)}));
  }, []);
  return status;
}

export function StatusBar() {
  const s = useStatus();
  if (!s) {
    return (
      <div className="g-status">
        <span className="g-dot" data-state="wait" />
        Connecting to Midnight through the SDK…
      </div>
    );
  }
  if (!s.ok) {
    return (
      <div className="g-status" data-state="error">
        <span className="g-dot" data-state="error" />
        <span>
          <strong>SDK bridge offline.</strong> {s.error}
        </span>
      </div>
    );
  }
  return (
    <div className="g-status">
      <span className="g-dot" data-state="ok" />
      <span>
        <strong>Live on {s.network}</strong> · {s.names} passports · registry{" "}
        <code>{s.registry?.slice(0, 8)}…</code> · via {s.indexer} · {s.ms} ms
      </span>
    </div>
  );
}

function Names({onPick}: {onPick: (handle: string, kind: RecipientKind) => void}) {
  const [names, setNames] = useState<ResolvedPassport[] | null>(null);
  useEffect(() => {
    fetch(`${API}/names`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setNames)
      .catch(() => setNames([]));
  }, []);
  if (!names?.length) return null;
  return (
    <div className="g-names">
      <p className="g-names-title">On-chain names · click to look up</p>
      <div className="g-names-list">
        {names.slice(0, 14).map((n) => (
          <button
            key={n.name}
            onClick={() => (n.xHandle ? onPick(n.xHandle, "username") : onPick(n.name, "night"))}
            title={n.xHandle ? `@${n.xHandle}` : `${n.name}.night`}
          >
            {n.xHandle ? `@${n.xHandle}` : `${n.name}.night`}
          </button>
        ))}
      </div>
    </div>
  );
}

/** RecipientInput resolving against the real registry, with the passport it finds. */
export function LiveLookup() {
  const resolve = useMemo(() => httpResolver(API), []);
  const [value, setValue] = useState("");
  const [kind, setKind] = useState<RecipientKind>("username");
  const [found, setFound] = useState<ResolvedPassport | null>(null);

  return (
    <div className="hk-stack" style={{gap: "1rem", width: "100%"}}>
      <RecipientInput
        value={value}
        onChange={setValue}
        kind={kind}
        onKindChange={setKind}
        resolve={resolve}
        onResolved={(r) => setFound(r as ResolvedPassport | null)}
      />
      {found ? (
        <PassportCard
          name={found.name}
          passportId={found.passportId}
          issued={found.issued}
          xHandle={found.xHandle}
          emailVerified={found.emailVerified}
          network="preprod"
        />
      ) : null}
      <Names
        onPick={(h, k) => {
          setKind(k);
          setValue(h);
        }}
      />
    </div>
  );
}

export function LiveBadge() {
  return <Badge tone="success" dot>Live</Badge>;
}

/** ClaimLink reading a real link from the vault. Claiming isn't wired yet. */
export function LiveClaimLink() {
  const inspect = useMemo(() => httpLinkInspector(API), []);
  return <ClaimLink inspect={inspect} note="Paste a claim link from the Hushh app. Read-only: nothing is claimed." />;
}
