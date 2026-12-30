import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import { app } from "./site";
import type { Store } from "./api";

mkdirSync(".data/images", { recursive: true });
const url = process.env.DATABASE_URL;
const digest =
  process.env.ADMIN_KEY_SHA256 ||
  (existsSync(".data/owner-digest")
    ? readFileSync(".data/owner-digest", "utf8").trim()
    : "");
const db = url
  ? new Pool({ connectionString: url })
  : new PGlite(".data/postgres");
const query: Store["query"] = async (sql, args = []) =>
  db instanceof Pool
    ? (await db.query(sql, args)).rows
    : (await db.query<Record<string, unknown>>(sql, args)).rows;
for (const statement of readFileSync("drizzle/0000_ccs.sql", "utf8").split(
  "--> statement-breakpoint",
))
  await query(statement);
const server = new Hono<{
  Bindings: { incoming: import("node:http").IncomingMessage };
}>();
server.use("*", serveStatic({ root: "./dist/client" }));
server.all("*", (c) =>
  app.fetch(c.req.raw, {
    query,
    identity: "node",
    ip: c.env.incoming.socket.remoteAddress || "unknown",
    digest,
    async upload(id, bytes, mime) {
      await writeFile(".data/images/" + id, new Uint8Array(bytes));
      await writeFile(".data/images/" + id + ".type", mime);
    },
    async image(id) {
      try {
        return new Response(await readFile(".data/images/" + id), {
          headers: {
            "Content-Type": await readFile(
              ".data/images/" + id + ".type",
              "utf8",
            ),
          },
        });
      } catch {
        return new Response(null, { status: 404 });
      }
    },
  }),
);
const hostname = process.env.HOST || "127.0.0.1";
serve(
  { fetch: server.fetch, hostname, port: Number(process.env.PORT || 4173) },
  (info) => console.log("Local: http://" + hostname + ":" + info.port),
);
