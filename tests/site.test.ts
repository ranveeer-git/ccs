import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { app } from "../server/site";
import {
  pages,
  initial,
  today,
  pickupType,
  pickupService,
} from "../src/content";
import type { Store } from "../server/api";

test("Public pages, quote validation, protected owner operations and storage", async () => {
  const db = new PGlite();
  await db.exec(readFileSync("drizzle/0000_ccs.sql", "utf8"));
  const key = randomUUID(),
    uploads = new Map<string, ArrayBuffer>();
  const env: Store = {
    ip: "local",
    identity: "test",
    digest: createHash("sha256").update(key).digest("hex"),
    query: async (sql, args) =>
      (await db.query<Record<string, unknown>>(sql, args)).rows,
    upload: async (id, bytes) => {
      uploads.set(id, bytes);
    },
    image: async (id) => new Response(uploads.get(id)),
  };
  let cookie = "";
  const call = (
    path: string,
    method = "GET",
    value?: unknown,
    origin = "http://localhost",
  ) =>
    app.request(
      path,
      {
        method,
        headers: {
          origin,
          "x-ccs": "1",
          cookie,
          "content-type": "application/json",
        },
        body:
          value instanceof Uint8Array
            ? new Uint8Array(value)
            : JSON.stringify(value),
      },
      env,
    );
  try {
    for (const path of [...Object.keys(pages), "/robots.txt", "/sitemap.xml"]) {
      const res = await call(path);
      assert.equal(res.status, 200, path);
      const body = await res.text();
      assert.doesNotMatch(body, /Dankuni|712311/);
      if (pages[path]) assert.match(body, /<title>/);
    }
    assert.equal((await call("/missing")).status, 404);
    assert.equal((await call("/api/admin/dashboard")).status, 401);
    assert.equal(
      (await call("/api/admin/company", "PUT", initial)).status,
      401,
    );
    const data = {
      kind: "quote",
      name: "Example Customer",
      company: "Example",
      mobile: "+91 98765 43210",
      email: "",
      pickup: "Indore",
      destination: "Delhi",
      container: initial.vehicles[0].name,
      cargo: "Books",
      weight: "520",
      date: today(),
      requirements: "",
    };
    for (const bad of [
      { mobile: "123" },
      { date: "2020-01-01" },
      { weight: "-1" },
      { destination: "indore" },
      { container: "unknown" },
      { email: "bad" },
    ])
      assert.equal(
        (await call("/api/enquiries", "POST", { ...data, ...bad })).status,
        400,
      );
    assert.equal(
      (await call("/api/enquiries", "POST", data, "https://other.example"))
        .status,
      403,
    );
    assert.equal((await call("/api/enquiries", "POST", data)).status, 201);
    assert.equal(
      (
        await call("/api/enquiries", "POST", {
          name: "Test User",
          email: "",
          mobile: "9876543210",
          message: "Test message",
          kind: "contact",
        })
      ).status,
      201,
    );
    assert.equal(
      (await call("/api/login", "POST", { key: "wrong" })).status,
      401,
    );
    const login = await call("/api/login", "POST", { key });
    assert.equal(login.status, 200);
    cookie = login.headers.get("set-cookie")!.split(";")[0];
    const dashboard = async () =>
      (await (await call("/api/admin/dashboard")).json()) as any;
    const quote = await (
      await call("/quote?service=" + encodeURIComponent(pickupService))
    ).text();
    assert.match(quote, /value="Bengaluru"/);
    assert.match(quote, /selected="">Pickup Container/);
    const local = {
      ...data,
      container: pickupType,
      pickup: "Bengaluru",
      destination: "Bengaluru",
    };
    assert.equal((await call("/api/enquiries", "POST", local)).status, 201);
    assert.equal(
      (await call("/api/enquiries", "POST", { ...local, pickup: "Mumbai" }))
        .status,
      400,
    );
    const state = await dashboard();
    assert.equal(state.rows.length, 3);
    assert.equal(state.company.offices.at(-1).published, false);
    assert.equal(
      (
        await call("/api/admin/status/" + state.rows[0].id, "PUT", {
          status: "Quoted",
        })
      ).status,
      200,
    );
    assert.equal((await dashboard()).rows[0].status, "Quoted");
    assert.equal(
      (await call("/api/admin/images", "POST", new Uint8Array(130))).status,
      400,
    );
    const upload = await call(
      "/api/admin/images",
      "POST",
      readFileSync("public/images/poster-red.webp"),
    );
    assert.equal(upload.status, 200);
    const { url } = (await upload.json()) as any;
    assert.equal((await call(url)).status, 200);
    state.company.vehicles[0].images.push(url);
    state.company.intro = "New verified introduction";
    assert.equal(
      (await call("/api/admin/company", "PUT", state.company)).status,
      200,
    );
    const home = await (await call("/")).text();
    assert.match(home, /New verified introduction/);
    assert.doesNotMatch(home, /Dankuni/);
    assert.equal((await call("/api/admin/logout", "POST", {})).status, 200);
    assert.equal((await call("/api/admin/dashboard")).status, 401);
  } finally {
    await db.close();
  }
});
