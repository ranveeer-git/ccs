import { randomBytes, createHash } from "node:crypto";
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
if (existsSync(".data/owner-key.txt"))
  throw new Error("An owner key already exists. See README for rotation.");
mkdirSync(".data", { recursive: true });
const key = randomBytes(24).toString("base64url");
writeFileSync(".data/owner-key.txt", key, { flag: "wx", mode: 0o600 });
writeFileSync(
  ".data/owner-digest",
  createHash("sha256").update(key).digest("hex"),
  { mode: 0o600 },
);
console.log("Owner key saved in .data/owner-key.txt. Keep this file private.");
