import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
await build({
  entryPoints: ["server/worker.ts"],
  bundle: true,
  format: "esm",
  platform: "browser",
  conditions: ["workerd", "worker", "browser"],
  target: "es2022",
  minify: true,
  outfile: "dist/server/index.js",
  define: {
    "process.env.NODE_ENV": '"production"',
  },
});
mkdirSync("dist/.openai", { recursive: true });
copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
