import react from "@vitejs/plugin-react";
import {defineConfig} from "vitest/config";
import {hushhDevApi} from "./dev/hushh-dev-api";

export default defineConfig({
  root: "demo",
  // envDir defaults to `root`; keep .env.local next to package.json instead.
  envDir: "..",
  plugins: [react(), hushhDevApi()],
  server: {port: 5174},
  test: {
    root: ".",
    environment: "jsdom",
    globals: true,
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
