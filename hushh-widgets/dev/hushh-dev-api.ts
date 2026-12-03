// Local-only SDK bridge for the widget gallery.
//
// Runs @nikku876/hushh-sdk inside the Vite dev server (Node), so the browser
// widgets can do real, read-only lookups without bundling Midnight's WASM.
// It is never part of the published kit: `vite build` / tsup ignore it.
//
//   GET /api/hushh/status          network, contract addresses, indexer health
//   GET /api/hushh/resolve?q&kind  ResolvedPassport | null
//   GET /api/hushh/names           registered names (for picking test inputs)
//   GET /api/hushh/link?p=<secret> ClaimLinkInfo | null (read-only, never claims)
//
// Config (hushh-widgets/.env.local, never committed):
//   HUSHH_NETWORK=preprod | local          default preprod
//   HUSHH_INDEXER_URL=https://…/graphql    required for preprod
//   HUSHH_INDEXER_WS_URL=wss://…/ws
import type {IncomingMessage, ServerResponse} from "node:http";
import {loadEnv, type Plugin} from "vite";
import {createLinkInspector, queryFor, toPassport, type NameRecordLike} from "../src/sdk";
import {parseClaimLink} from "../src/links";
import type {ClaimLinkInfo} from "../src/widgets/ClaimLink";
import type {RecipientKind} from "../src/types";

const LOCAL = {
  indexer: "http://localhost:8088/api/v4/graphql",
  indexerWS: "ws://localhost:8088/api/v4/graphql/ws",
};
const LEDGER_TTL_MS = 15_000;

interface Bridge {
  network: string;
  registry: string;
  vault: string;
  indexerHost: string;
  ledger(): Promise<unknown>;
  resolve(ledger: unknown, input: string): NameRecordLike | null;
  all(ledger: unknown): NameRecordLike[];
  inspectLink(secret: string): Promise<ClaimLinkInfo | null>;
}

async function createBridge(env: Record<string, string>): Promise<Bridge> {
  const network = (env.HUSHH_NETWORK || "preprod").toLowerCase();
  const isLocal = network === "local" || network === "undeployed";
  const indexer = env.HUSHH_INDEXER_URL || (isLocal ? LOCAL.indexer : "");
  const indexerWS = env.HUSHH_INDEXER_WS_URL || (isLocal ? LOCAL.indexerWS : "");
  if (!indexer) {
    throw new Error(
      `No indexer for "${network}". Set HUSHH_INDEXER_URL (and HUSHH_INDEXER_WS_URL) in hushh-widgets/.env.local, or HUSHH_NETWORK=local.`,
    );
  }

  let sdk: any;
  try {
    sdk = await import("@nikku876/hushh-sdk");
  } catch (e) {
    throw new Error(`Couldn't load @nikku876/hushh-sdk. Run \`npm run sdk:build\` from the repo root. (${(e as Error).message})`);
  }
  const {indexerPublicDataProvider} = await import("@midnightntwrk/midnight-js-indexer-public-data-provider");

  const reader = sdk.HushhReader.reader({
    network: isLocal ? "local" : network,
    publicDataProvider: indexerPublicDataProvider({queryURL: indexer, subscriptionURL: indexerWS}),
  });

  let cached: {at: number; ledger: Promise<unknown>} | null = null;
  return {
    network: reader.network.networkId,
    registry: reader.network.registry,
    vault: reader.network.vault,
    indexerHost: new URL(indexer).host,
    ledger() {
      if (!cached || Date.now() - cached.at > LEDGER_TTL_MS) {
        const ledger = reader.registryLedger();
        cached = {at: Date.now(), ledger};
        ledger.catch(() => (cached = null));
      }
      return cached.ledger;
    },
    resolve: (ledger, input) => sdk.resolveRecipient(ledger, input),
    inspectLink: createLinkInspector(reader),
    all: (ledger) => sdk.allNames(ledger),
  };
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
}

export function hushhDevApi(): Plugin {
  let bridge: Promise<Bridge> | null = null;
  let env: Record<string, string> = {};

  return {
    name: "hushh-dev-api",
    apply: "serve",
    configResolved(config) {
      // .env.local lives next to package.json, one level above the demo root.
      env = loadEnv(config.mode, new URL("..", import.meta.url).pathname, "HUSHH_");
    },
    configureServer(server) {
      const getBridge = () => {
        if (!bridge) {
          bridge = createBridge(env);
          bridge.catch(() => (bridge = null));
        }
        return bridge;
      };

      server.middlewares.use("/api/hushh", async (req: IncomingMessage, res: ServerResponse) => {
        const url = new URL(req.url ?? "/", "http://local");
        try {
          const b = await getBridge();

          if (url.pathname === "/status") {
            const t = Date.now();
            const ledger = await b.ledger();
            return send(res, 200, {
              ok: true,
              network: b.network,
              registry: b.registry,
              vault: b.vault,
              indexer: b.indexerHost,
              names: b.all(ledger).length,
              ms: Date.now() - t,
            });
          }

          if (url.pathname === "/resolve") {
            const q = url.searchParams.get("q") ?? "";
            const kind = (url.searchParams.get("kind") ?? "username") as RecipientKind;
            const r = b.resolve(await b.ledger(), queryFor(q, kind));
            return send(res, 200, r ? toPassport(r) : null);
          }

          if (url.pathname === "/link") {
            const secret = parseClaimLink(url.searchParams.get("p") ?? "");
            if (!secret) return send(res, 400, {ok: false, error: "Not a Hushh claim link"});
            return send(res, 200, await b.inspectLink(secret));
          }

          if (url.pathname === "/names") {
            const list = b
              .all(await b.ledger())
              .map((r) => toPassport(r))
              .slice(0, 60);
            return send(res, 200, list);
          }

          return send(res, 404, {ok: false, error: "Unknown endpoint"});
        } catch (e) {
          const message = e instanceof Error ? e.message : String(e);
          server.config.logger.error(`[hushh-dev-api] ${message}`);
          return send(res, 502, {ok: false, error: message});
        }
      });
    },
  };
}
