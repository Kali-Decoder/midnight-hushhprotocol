import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/attestation.ts', 'src/names.ts'],
  format: ['esm'],
  target: 'es2022',
  platform: 'neutral',
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: true,
  treeshake: true,
  // dependencies + peerDependencies are external automatically; the compiled
  // contract modules under src/contracts/managed are bundled in.
});
