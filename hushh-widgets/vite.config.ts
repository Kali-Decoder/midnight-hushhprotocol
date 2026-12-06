import react from "@vitejs/plugin-react";
import {resolve} from "node:path";
import {defineConfig} from "vitest/config";
import {hushhDevApi} from "./dev/hushh-dev-api";

export default defineConfig({
  root: "demo",
  // envDir defaults to `root`; keep .env.local next to package.json instead.
  envDir: "..",
  plugins: [react(), hushhDevApi()],
  server: {port: 5174},
  // `npm run build:site` builds the gallery (what Vercel hosts). The library
  // itself is built by tsup into dist/, so keep the site out of there.
  build: {
    outDir: "../site-dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "demo/index.html"),
        embed: resolve(__dirname, "demo/embed.html"),
      },
    },
  },
  test: {
    root: ".",
    environment: "jsdom",
    globals: true,
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
