// Single import point for the compiled Hushh vault contract module.
import * as VaultModule from './managed/hushh_vault/index.js';
export type { Ledger, Witnesses } from './managed/hushh_vault/index.js';
export const { Contract, ledger, pureCircuits } = VaultModule as any as typeof VaultModule;
