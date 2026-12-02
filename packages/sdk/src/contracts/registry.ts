// Single import point for the compiled Night registry contract module.
import * as RegistryModule from './managed/night_registry/index.js';
export type { Ledger, Witnesses } from './managed/night_registry/index.js';
export const { Contract, ledger, pureCircuits } = RegistryModule as any as typeof RegistryModule;
