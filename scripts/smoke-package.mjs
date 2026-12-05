#!/usr/bin/env node
// Install a package from its packed tarball into an empty project and use it the
// way a customer would. Catches what unit tests can't: missing files in
// "files", broken "exports", deps that only resolve inside this monorepo.
//
//   node scripts/smoke-package.mjs sdk
//   node scripts/smoke-package.mjs kit

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const target = process.argv[2];
const PACKAGES = {
  sdk: {
    dir: "packages/sdk",
    peers: (pkg) => Object.entries(pkg.peerDependencies).map(([n, v]) => `${n}@${v}`),
    check: `
      const sdk = await import("@nikku876/hushh-sdk");
      for (const name of ["Hushh", "HushhReader"]) {
        if (typeof sdk[name] !== "function") throw new Error("missing export " + name);
      }
      await import("@nikku876/hushh-sdk/names");
      await import("@nikku876/hushh-sdk/attestation");
      console.log("exports:", Object.keys(sdk).length);
    `,
  },
  kit: {
    dir: "hushh-widgets",
    peers: () => ["react@19", "react-dom@19"],
    check: `
      const kit = await import("@nikku876/hushh-kit");
      const { createElement: h } = await import("react");
      const { renderToString } = await import("react-dom/server");
      // Server render (Next.js) of a few widgets inside the theme.
      const html = renderToString(
        h(kit.HushhTheme, null,
          h(kit.TipButton, { to: "alice" }),
          h(kit.InvoiceLink, { to: "shop", defaultAmount: 5, defaultReference: "o_1" }),
          h(kit.PassportCard, { name: "alice" })),
      );
      if (!html.includes("hk-root") || !html.includes("alice")) throw new Error("render failed");
      const ref = await kit.refFromString("order_1042");
      if (ref.length !== 22) throw new Error("bad ref " + ref);
      const { createRequire } = await import("node:module");
      const embed = createRequire(import.meta.url).resolve("@nikku876/hushh-kit/embed");
      console.log("exports:", Object.keys(kit).length, "· ssr html:", html.length, "chars · embed:", embed.split("/").pop());
    `,
  },
};

const spec = PACKAGES[target];
if (!spec) {
  console.error(`usage: smoke-package.mjs <${Object.keys(PACKAGES).join("|")}>`);
  process.exit(2);
}

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" });
const pkgDir = join(root, spec.dir);
const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
const work = mkdtempSync(join(tmpdir(), `hushh-smoke-${target}-`));

try {
  const [packed] = JSON.parse(run("npm", ["pack", "--json", "--pack-destination", work], pkgDir));
  const tarball = join(work, packed.filename);
  console.log(`packed ${packed.filename}: ${packed.entryCount} files, ${(statSync(tarball).size / 1024).toFixed(0)} kB`);
  for (const must of ["package.json", "LICENSE", "README.md"]) {
    if (!packed.files.some((f) => f.path === must)) throw new Error(`tarball is missing ${must}`);
  }

  const app = join(work, "app");
  run("mkdir", ["-p", app]);
  writeFileSync(join(app, "package.json"), JSON.stringify({ name: "smoke", private: true, type: "module" }));
  run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error", tarball, ...spec.peers(pkg)], app);
  writeFileSync(join(app, "check.mjs"), spec.check);
  process.stdout.write(run("node", ["check.mjs"], app));
  console.log(`✓ ${pkg.name}@${pkg.version} installs and works from its tarball`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
