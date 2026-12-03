// Node-side compiled contracts, deployment file I/O and the attester secret.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as sdk from '../../../packages/sdk/src/compiled.js';
import type { Holder, NoteSecret } from '../../../packages/sdk/src/witnesses.js';
import { newAttesterSecret } from '../../../packages/sdk/src/attestation.js';
import { registryZkPath, vaultZkPath } from './wallet.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const NETWORK = process.env.MIDNIGHT_NETWORK ?? 'local';
export const DEPLOYMENT_FILE = path.join(ROOT, 'deployments', `${NETWORK}.json`);
const ATTESTER_FILE = path.join(ROOT, '.secrets', `attester-${NETWORK}.json`);

export function compiledVault(secret: Holder<NoteSecret>) {
  return sdk.compiledVault(secret, vaultZkPath);
}

export function compiledRegistry(secret: Holder<Uint8Array>) {
  return sdk.compiledRegistry(secret, registryZkPath);
}

export interface Deployment {
  network: string;
  networkId: string;
  vault: string;
  registry: string;
  attesterPk: { x: string; y: string };
  deployedAt: string;
}

export function readDeployment(): Deployment | null {
  return fs.existsSync(DEPLOYMENT_FILE) ? JSON.parse(fs.readFileSync(DEPLOYMENT_FILE, 'utf-8')) : null;
}

export function writeDeployment(d: Deployment) {
  fs.mkdirSync(path.dirname(DEPLOYMENT_FILE), { recursive: true });
  fs.writeFileSync(DEPLOYMENT_FILE, JSON.stringify(d, null, 2) + '\n');
}

/** The attester's Jubjub secret: ATTESTER_SECRET env, else a local file (created once). */
export function attesterSecret(): bigint {
  if (process.env.ATTESTER_SECRET) return BigInt(process.env.ATTESTER_SECRET);
  if (fs.existsSync(ATTESTER_FILE)) return BigInt(JSON.parse(fs.readFileSync(ATTESTER_FILE, 'utf-8')).secret);
  const secret = newAttesterSecret();
  fs.mkdirSync(path.dirname(ATTESTER_FILE), { recursive: true });
  fs.writeFileSync(ATTESTER_FILE, JSON.stringify({ secret: secret.toString() }, null, 2) + '\n', { mode: 0o600 });
  console.log(`New attester key written to ${path.relative(ROOT, ATTESTER_FILE)} (keep it secret).`);
  return secret;
}
