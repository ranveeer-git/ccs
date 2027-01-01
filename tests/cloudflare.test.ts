import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import worker from "../server/worker";

test("standalone Worker requires only the owner key and enforces sessions", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("drizzle/0000_ccs.sql", "utf8"));
  const key = randomUUID();
  const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
  const env = {
    AUTH_MODE: config.vars.AUTH_MODE,
    ADMIN_KEY_SHA256: "",
    DB: {
      prepare(sql: string) {
        function bind(...values: unknown[]) {
          return {
            async all() {
              // SQLite's Node adapter requires anonymous placeholders.
              const args: (string | number)[] = [];
              const query = sql.replace(/\?(\d+)/g, (_, index) => {
                args.push(values[Number(index) - 1] as string | number);
                return "?";
              });
              return { results: db.prepare(query).all(...args) };
            },
          };
        }
        return { bind, ...bind() };
      },
    },
    BUCKET: { async get() { return null; }, async put() {} },
  };
  const origin = "https://ccs.example";
  const request = (path: string, body?: object, cookie = "") =>
    worker.fetch(new Request(origin + path, {
      method: body ? "POST" : "GET",
      headers: { origin, "x-ccs": "1", "content-type": "application/json", cookie },
      body: body && JSON.stringify(body),
    }), env);
  const page = await (await request("/admin")).text();
  assert.match(page, /name="key"/);
  assert.doesNotMatch(page, /signin-with-chatgpt/i);
  assert.equal((await request("/api/login", { key })).status, 403);
  env.ADMIN_KEY_SHA256 = createHash("sha256").update(key).digest("hex");
  const dashboard = "/api/admin/dashboard";
  assert.equal((await request(dashboard)).status, 401);
  assert.equal((await request("/api/login", { key: "wrong" })).status, 401);
  const login = await request("/api/login", { key });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie")!;
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /Secure/i);
  const token = cookie.split(";")[0];
  assert.equal((await request(dashboard, undefined, token)).status, 200);
  assert.equal((await request("/api/admin/logout", {}, token)).status, 200);
  assert.equal((await request(dashboard, undefined, token)).status, 401);
  env.AUTH_MODE = undefined;
  assert.match(await (await request("/admin")).text(), /signin-with-chatgpt/);
  assert.equal((await request("/api/login", { key })).status, 403);
  db.close();
});
