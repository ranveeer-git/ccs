import { build } from "esbuild";
import { readFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
const digest = existsSync(".data/owner-digest")
  ? readFileSync(".data/owner-digest", "utf8").trim()
  : "";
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
    OWNER_DIGEST: JSON.stringify(digest),
  },
});
mkdirSync("dist/.openai", { recursive: true });
copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
