import {defineConfig} from "tsup";

export default defineConfig([
  // npm library: React stays a peer dependency.
  {
    entry: {index: "src/index.ts"},
    format: ["esm"],
    dts: true,
    clean: true,
    sourcemap: true,
    target: "es2022",
    external: ["react", "react-dom"],
  },
  // Script-tag embed: one self-contained file with React bundled in.
  {
    entry: {"hushh-kit": "src/embed/index.tsx"},
    format: ["iife"],
    globalName: "HushhKit",
    outExtension: () => ({js: ".js"}),
    minify: true,
    target: "es2020",
    noExternal: [/.*/],
    define: {"process.env.NODE_ENV": '"production"'},
  },
]);
