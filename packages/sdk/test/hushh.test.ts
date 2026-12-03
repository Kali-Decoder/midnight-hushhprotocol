// Tests for the high-level API: link encoding, recipient resolution, the
// network registry, incremental inbox scans, and HushhReader over simulator
// state (a fake PublicDataProvider serves the simulators' raw state).
import { describe, it, expect, beforeEach } from 'vitest';

import { Simulator } from './simulator.js';
import * as Registry from '../src/contracts/registry.js';
import * as Vault from '../src/contracts/vault.js';
import {
  Hushh,
  NETWORKS,
  attestationSig,
  attesterPublicKey,
  decodeLinkSecret,
  deriveKeys,
  emailHash,
  encodeLinkSecret,
  getNetwork,
  holder,
  inboxCursor,
  linkKeys,
  makeRegistryWitnesses,
  makeVaultWitnesses,
  nameToBytes,
  newAttesterSecret,
  newLinkSecret,
  newTip,
  randomBytes32,
  resolveRecipient,
  scanInbox,
  sealTip,
  signAttestation,
  signEmailAttestation,
  socialId,
  socialToBytes,
  withSecret,
  type HushhNetwork,
  type NoteSecret,
} from '../src/index.js';

const ATTESTER = newAttesterSecret();
const alice = deriveKeys(randomBytes32());
const bob = deriveKeys(randomBytes32());
const NET: HushhNetwork = { networkId: 'test', vault: 'aa'.repeat(32), registry: 'bb'.repeat(32) };

let reg: Simulator<Registry.Ledger>;
let vault: Simulator<Vault.Ledger>;
let nameSecret: ReturnType<typeof holder<Uint8Array>>;

const asName = (keys: typeof alice, circuit: string, ...args: unknown[]) =>
  withSecret(nameSecret, keys.nameSecret, () => reg.call(circuit, ...args));

async function deposit(amount: bigint, to: { tipPk: bigint; boxPublicKey: Uint8Array }) {
  const t = newTip(to.tipPk, amount);
  await vault.call('deposit', t.commitment, amount, sealTip(t, to.boxPublicKey));
  return t;
}

beforeEach(async () => {
  nameSecret = holder<Uint8Array>();
  reg = await Simulator.create(Registry.Contract, makeRegistryWitnesses(nameSecret), Registry.ledger, attesterPublicKey(ATTESTER));
  vault = await Simulator.create(Vault.Contract, makeVaultWitnesses(holder<NoteSecret>()), Vault.ledger);

  await asName(alice, 'register_name', nameToBytes('alice'), alice.tipPk, alice.boxPublicKey);
  await asName(bob, 'register_name', nameToBytes('bob'), bob.tipPk, bob.boxPublicKey);
  const x = signAttestation(ATTESTER, socialId('x', 'alice_x'), 'alice');
  await asName(alice, 'link_social', nameToBytes('alice'), socialToBytes(x.social), attestationSig(x));
  const e = signEmailAttestation(ATTESTER, 'Bob@Example.com', 'bob');
  await asName(bob, 'link_email', nameToBytes('bob'), emailHash(e.email), attestationSig(e));
});

describe('claim links', () => {
  it('round-trips a link secret as unpadded base64url', () => {
    for (let i = 0; i < 50; i++) {
      const s = newLinkSecret();
      const enc = encodeLinkSecret(s);
      expect(enc).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(Array.from(decodeLinkSecret(enc))).toEqual(Array.from(s));
    }
  });

  it('rejects malformed links', () => {
    expect(() => decodeLinkSecret('abc')).toThrow(/Invalid claim link/);
    expect(() => decodeLinkSecret('!!!not base64!!!')).toThrow(/Invalid claim link/);
    expect(() => encodeLinkSecret(new Uint8Array(16))).toThrow();
  });
});

describe('resolveRecipient', () => {
  it('resolves names, X handles and emails', () => {
    const l = reg.ledger();
    expect(resolveRecipient(l, 'alice')?.name).toBe('alice');
    expect(resolveRecipient(l, 'Alice.night')?.name).toBe('alice');
    expect(resolveRecipient(l, '@alice_x')?.name).toBe('alice');
    expect(resolveRecipient(l, ' BOB@example.com ')?.name).toBe('bob');
    expect(resolveRecipient(l, 'bob')?.tipPk).toBe(bob.tipPk);
  });

  it('"name.night" skips the X handle lookup', () => {
    expect(resolveRecipient(reg.ledger(), 'alice_x.night')).toBeNull();
  });

  it('returns null for unknown or unencodable input', () => {
    const l = reg.ledger();
    expect(resolveRecipient(l, 'carol')).toBeNull();
    expect(resolveRecipient(l, 'nobody@example.com')).toBeNull();
    expect(resolveRecipient(l, '')).toBeNull();
    expect(resolveRecipient(l, 'x'.repeat(80))).toBeNull();
    expect(resolveRecipient(l, 'bad name!')).toBeNull();
  });
});

describe('networks', () => {
  it('ships the deployed addresses', () => {
    expect(getNetwork('preprod').vault).toMatch(/^[0-9a-f]{64}$/);
    expect(getNetwork('preprod').registry).toMatch(/^[0-9a-f]{64}$/);
    expect(getNetwork('local')).toBe(NETWORKS.undeployed);
  });

  it('passes custom networks through and rejects unknown ids', () => {
    expect(getNetwork(NET)).toBe(NET);
    expect(() => getNetwork('mainnet')).toThrow(/not deployed on "mainnet"/);
  });
});

describe('incremental scan', () => {
  it('scans only entries at or after fromIndex', async () => {
    await deposit(1n, bob);
    await deposit(2n, alice);
    const cursor = inboxCursor(vault.ledger());
    expect(cursor).toBe(2n);
    await deposit(3n, bob);
    await deposit(4n, bob);
    expect(scanInbox(vault.ledger(), bob).map((t) => t.amount)).toEqual([1n, 3n, 4n]);
    expect(scanInbox(vault.ledger(), bob, { fromIndex: cursor }).map((t) => t.amount)).toEqual([3n, 4n]);
    expect(inboxCursor(vault.ledger())).toBe(4n);
  });
});

describe('HushhReader', () => {
  const pdp = {
    async queryContractState(address: string) {
      const sim = address === NET.vault ? vault : address === NET.registry ? reg : null;
      if (!sim) return null;
      return { contractState: { deserialize: () => ({ data: sim.stateData() }) } };
    },
  };

  it('resolves, scans with a cursor and finds claim links', async () => {
    const r = Hushh.reader({ network: NET, publicDataProvider: pdp });
    expect((await r.resolve('@alice_x'))?.name).toBe('alice');
    expect((await r.nameFor(bob))?.name).toBe('bob');

    await deposit(7n, alice);
    const first = await r.scan(alice);
    expect(first.tips.map((t) => t.amount)).toEqual([7n]);
    expect(first.cursor).toBe(1n);

    const secret = newLinkSecret();
    const k = linkKeys(secret);
    await deposit(9n, { tipPk: k.tipPk, boxPublicKey: k.boxPublicKey });
    expect((await r.scan(alice, { fromIndex: first.cursor })).tips).toEqual([]);

    const found = await r.findLink(encodeLinkSecret(secret));
    expect(found.tip?.amount).toBe(9n);
    expect(Array.from(found.tipKey)).toEqual(Array.from(k.tipKey));
    expect((await r.findLink(encodeLinkSecret(newLinkSecret()))).tip).toBeNull();
  });

  it('errors clearly when a contract is missing', async () => {
    const r = Hushh.reader({ network: { ...NET, vault: 'cc'.repeat(32) }, publicDataProvider: pdp });
    await expect(r.scan(alice)).rejects.toThrow(/hushh_vault not found/);
  });
});
