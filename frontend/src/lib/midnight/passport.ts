// Passport actions: create or unlock the master secret (passkey, or a
// passphrase where WebAuthn PRF is unavailable), claim a .night name, link X.

import {normalizeName, type NameRecord, type PassportKeys} from "@nikku876/hushh-sdk";

import {linkEmailAddress, linkTwitter, registerName} from "@/lib/api";
import {
  createPasskey,
  passkeySecret,
  passkeysSupported,
  passphraseSecret,
  PrfUnsupportedError,
  type PasskeyRef,
} from "./passkey";
import {getState, remember, resolveName, unlock, type RememberedPassport} from "./store";
import {isReservedPath} from "@/lib/routes";

/** Names that are app pages (/passport, /send…): a profile there could never be reached. */
function assertClaimable(name: string) {
  if (isReservedPath(name)) {
    throw new Error(`${name}.night is reserved by the app. Pick another name.`);
  }
}

/** Passphrase mode: no WebAuthn, or forced with ?passport=passphrase (demos, CI). */
export function usePassphrase(): boolean {
  if (typeof window === "undefined") return false;
  const forced = new URLSearchParams(window.location.search).get("passport") === "passphrase";
  return forced || !passkeysSupported();
}

function askPassphrase(name: string, confirm: boolean): string {
  const p = window.prompt(
    confirm
      ? `Choose a passphrase for ${name}.night (at least 8 characters). You will need it to sign in.`
      : `Passphrase for ${name}.night`,
  );
  if (!p || p.length < 8) throw new Error("A passphrase of at least 8 characters is required.");
  return p;
}

async function newSecret(name: string): Promise<{master: Uint8Array; rem: RememberedPassport}> {
  if (usePassphrase()) {
    const master = await passphraseSecret(name, askPassphrase(name, true));
    return {master, rem: {name, method: "passphrase"}};
  }
  const ref: PasskeyRef = await createPasskey(name);
  try {
    const {secret} = await passkeySecret(ref);
    return {master: secret, rem: {name, method: "passkey", passkey: ref}};
  } catch (e) {
    // Authenticator made a passkey but can't derive a key (no PRF), e.g. an
    // older Windows Hello build. Offer the passphrase path instead of a dead end.
    if (!(e instanceof PrfUnsupportedError)) throw e;
    const ok = window.confirm(
      `${e.message}\n\nUse a passphrase for ${name}.night instead? You'll need the same passphrase to sign in on other devices.`,
    );
    if (!ok) throw e;
    const master = await passphraseSecret(name, askPassphrase(name, true));
    return {master, rem: {name, method: "passphrase"}};
  }
}

async function existingSecret(rem: RememberedPassport | null, name?: string) {
  if (rem?.method === "passphrase" || (!rem && usePassphrase())) {
    const n = rem?.name ?? name;
    if (!n) throw new Error("Enter your .night name to sign in with a passphrase.");
    return {master: await passphraseSecret(n, askPassphrase(n, false)), passkey: undefined};
  }
  const {secret, credentialIdB64} = await passkeySecret(rem?.passkey);
  return {
    master: secret,
    passkey: rem?.passkey ?? {credentialIdB64, label: rem?.name ?? ""},
  };
}

/**
 * Claim `<name>.night`: new passkey -> keys -> register (unless these keys
 * already own a name, in which case this is just a sign-in).
 */
export async function claimPassport(rawName: string): Promise<{keys: PassportKeys; profile: NameRecord; txId?: string}> {
  const name = normalizeName(rawName);
  assertClaimable(name);
  // Already registered? Then this is a returning user on a new device: use
  // their existing passkey instead of minting a second one.
  if (await resolveName(name)) {
    const {master, passkey} = await existingSecret(usePassphrase() ? {name, method: "passphrase"} : null, name);
    const {keys, profile} = await unlock(master);
    if (!profile || profile.name !== name) {
      throw new Error(`${name}.night is already taken by another passport.`);
    }
    remember({name, method: passkey ? "passkey" : "passphrase", passkey});
    return {keys, profile};
  }
  const {master, rem} = await newSecret(name);
  const {keys, profile} = await unlock(master);
  if (profile) {
    remember({...rem, name: profile.name});
    return {keys, profile};
  }
  const {txId} = await registerName(name, keys);
  const registered = getState().profile;
  if (!registered) throw new Error(`Registered ${name}.night but could not read it back yet. Refresh in a moment.`);
  remember(rem);
  return {keys, profile: registered, txId};
}

/**
 * Unlock the remembered passport (or any passkey for this site).
 *
 * If the passkey owns no name on the current registry but this browser
 * remembers one that is still free (the registry was redeployed), the name
 * is re-claimed with the same passkey: one transaction, no new passkey.
 */
export async function signInPassport(
  name?: string,
): Promise<{keys: PassportKeys; profile: NameRecord | null; reclaimed?: boolean; txId?: string}> {
  const rem = getState().remembered;
  const {master, passkey} = await existingSecret(rem, name);
  const res = await unlock(master);
  const method = rem?.method ?? (passkey ? "passkey" : "passphrase");
  if (res.profile) {
    remember({name: res.profile.name, method, passkey: passkey ?? rem?.passkey});
    return res;
  }

  const wanted = rem?.name ?? name;
  if (!wanted) return res;
  const n = normalizeName(wanted);
  assertClaimable(n);
  if (await resolveName(n)) {
    throw new Error(
      `${n}.night belongs to another passport on this registry. Claim a new name with your X handle.`,
    );
  }
  const {txId} = await registerName(n, res.keys);
  const profile = getState().profile;
  if (!profile) throw new Error(`Re-claimed ${n}.night but could not read it back yet. Refresh in a moment.`);
  remember({name: profile.name, method, passkey: passkey ?? rem?.passkey});
  return {keys: res.keys, profile, reclaimed: true, txId};
}

/** Link the OTP-verified email behind a Privy session (or a dev-mode email) on-chain. */
export async function linkEmail(params: {privyAccessToken?: string; email?: string}) {
  const {keys, profile} = getState();
  if (!keys || !profile) throw new Error("Sign in to your passport first.");
  return linkEmailAddress({name: profile.name, keys, ...params});
}

/** Link the X account behind a Privy session (or a dev-mode handle) on-chain. */
export async function linkX(params: {privyAccessToken?: string; handle?: string}) {
  const {keys, profile} = getState();
  if (!keys || !profile) throw new Error("Sign in to your passport first.");
  return linkTwitter({name: profile.name, keys, ...params});
}
