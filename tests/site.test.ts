import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import sharp from "sharp";
import { app } from "../server/site";
import {
  pages,
  initial,
  today,
  pickupType,
  pickupService,
  truckSizes,
  previewImage,
} from "../src/content";

test("System follows appearance changes and manual choices persist", () => {
  const script = readFileSync("public/theme.js", "utf8");
  const dataset: Record<string, string> = {};
  let stored: string | undefined;
  const handlers: Record<string, (e?: { detail: string }) => void> = {};
  const addEventListener = (key: string, fn: (typeof handlers)[string]) => {
    handlers[key] = fn;
  };
  const system = { matches: true, addEventListener };
  const load = () =>
    runInNewContext(script, {
      document: { documentElement: { dataset } },
      window: { matchMedia: () => system, addEventListener },
      localStorage: {
        getItem: () => stored,
        setItem: (_: string, value: string) => {
          stored = value;
        },
      },
    });
  load();
  assert.equal(dataset.theme, "dark");
  system.matches = false;
  handlers.change();
  assert.equal(dataset.theme, "white");
  handlers["ccs-theme"]({ detail: "dark" });
  load();
  assert.equal(dataset.theme, "dark");
  handlers["ccs-theme"]({ detail: "white" });
  system.matches = true;
  handlers.change();
  assert.equal(dataset.theme, "white");
  handlers["ccs-theme"]({ detail: "system" });
  assert.equal(dataset.theme, "dark");
});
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
    const titles = new Set<string>(),
      descriptions = new Set<string>();
    const publicPages = Object.keys(pages).filter((p) => p !== "/admin");
    const xml = await (await call("/sitemap.xml")).text();
    assert.equal(xml.match(/<loc>/g)?.length, publicPages.length);
    assert.doesNotMatch(xml, /\/admin|\/api\/|\?pickup=/);
    for (const photo of initial.gallery)
      assert.ok(
        xml.includes(
          "<image:loc>http://localhost" + photo.src + "</image:loc>",
        ),
      );
    assert.match(
      await (await call("/robots.txt")).text(),
      /Sitemap: http:\/\/localhost\/sitemap.xml/,
    );
    for (const path of [...Object.keys(pages), "/robots.txt", "/sitemap.xml"]) {
      const res = await call(path);
      assert.equal(res.status, 200, path);
      const body = await res.text();
      if (publicPages.includes(path)) {
        assert.match(body, /class="copyright">© 2026 /);
        const canonical = "http://localhost" + path;
        assert.ok(xml.includes("<loc>" + canonical + "</loc>"));
        assert.ok(body.includes('rel="canonical" href="' + canonical + '"'));
        assert.ok(
          body.includes('property="og:url" content="' + canonical + '"'),
        );
        assert.match(body, /property="og:image" content="http:\/\/localhost\//);
        assert.match(body, /name="twitter:card" content="summary_large_image"/);
        assert.match(body, /name="robots" content="index, follow/);
        assert.equal(body.match(/<h1>/g)?.length, 1);
        const title = body.match(/<title>([^<]+)<\/title>/)?.[1];
        const description = body.match(
          /name="description" content="([^"]+)"/,
        )?.[1];
        assert.ok(title && description && description.length > 70, path);
        assert.ok(!titles.has(title) && !descriptions.has(description), path);
        titles.add(title);
        descriptions.add(description);
        const markup = body.match(
          /<script type="application\/ld\+json">(.+?)<\/script>/,
        )?.[1];
        assert.ok(markup);
        const graph: Record<string, unknown>[] = JSON.parse(markup)["@graph"];
        assert.ok(
          graph.some(
            (n) => n["@id"] === canonical + "#page" && n.url === canonical,
          ),
        );
        assert.ok(
          graph.some(
            (n) => n["@type"] === "Organization" && n.name === initial.name,
          ),
        );
        if (path !== "/")
          assert.ok(graph.some((n) => n["@type"] === "BreadcrumbList"));
        if (path === "/services")
          assert.equal(graph.filter((n) => n["@type"] === "Service").length, 6);
        if (path === "/network") assert.match(title, /Bengaluru–Ahmedabad/);
      }
      if (path === "/admin") {
        assert.match(res.headers.get("x-robots-tag") ?? "", /noindex/);
        assert.doesNotMatch(body, /rel="canonical"|application\/ld\+json/);
      }
      if (["/offices", "/contact", "/"].includes(path)) {
        for (const number of [
          "8962932004",
          "9340394466",
          "9950435812",
          "9589802004",
          "8269842004",
          "8233032004",
          "8269302004",
          "8490882004",
          "9549347400",
          "8460312004",
        ]) {
          assert.ok(
            body.includes('href="tel:+91' + number + '"'),
            path + " " + number,
          );
        }
        assert.match(body, /mailto:churucontainerservice@gmail\.com/);
        assert.match(body, /mailto:churutrailerservice@gmail\.com/);
        assert.equal((body.match(/<h3>Dankuni<\/h3>/g) || []).length, 1);
        for (const pin of ["462046", "712311", "390009"])
          assert.match(body, new RegExp('destination=[^"]*' + pin));
        for (const [city, coordinates, name, phone] of [
          ["Indore", "22.7724444,75.9063333", "Ravinder", "8269842004"],
          [
            "Bengaluru",
            "12.8659444,77.6774167",
            "Dinesh Sangwan",
            "9351622444",
          ],
        ]) {
          const card = body
            .split("<h3>" + city + "</h3>")[1]
            .split("</article>")[0];
          assert.ok(card.includes(name));
          assert.ok(card.includes('href="tel:+91' + phone + '"'));
          assert.ok(
            card.includes(
              "https://www.google.com/maps/dir/?api=1&amp;destination=" +
                encodeURIComponent(coordinates),
            ),
          );
          assert.ok(card.includes("Get Directions to " + city + " Office"));
          const [latitude, longitude] = coordinates.split(",").map(Number);
          assert.ok(
            body.includes(
              JSON.stringify({
                "@type": "GeoCoordinates",
                latitude,
                longitude,
              }),
            ),
          );
        }
      }
      if (pages[path]) {
        assert.match(body, /<title>/);
        assert.match(body, /<script src="\/theme.js"/);
        assert.match(body, /<select aria-label="Theme"/);
        assert.match(
          body,
          /class="theme-button" aria-label="Switch to dark theme"/,
        );
        assert.match(body, /<g class="sun">/);
        assert.match(body, /<g class="moon">/);
        assert.doesNotMatch(
          body.match(/<nav[\s\S]*?<\/nav>/)?.[0] || "",
          /tel:|82693/,
        );
        if (path === "/contact") assert.match(body, /\+91 82693 02004/);
        else assert.doesNotMatch(body, /\+91 82693 02004/);
        if (path === "/fleet")
          assert.doesNotMatch(
            body,
            /side-view photographs|original website visuals/,
          );
      }
    }
    const missing = await call("/missing");
    assert.equal(missing.status, 404);
    assert.match(missing.headers.get("x-robots-tag") ?? "", /noindex/);
    const redirect = await call("/quote/?pickup=Bengaluru");
    assert.equal(redirect.status, 301);
    assert.equal(redirect.headers.get("location"), "/quote?pickup=Bengaluru");
    const quoteHead = (
      await (await call("/quote?pickup=Bengaluru&destination=Ahmedabad")).text()
    ).split("</head>")[0];
    assert.match(quoteHead, /rel="canonical" href="http:\/\/localhost\/quote"/);
    assert.doesNotMatch(quoteHead, /pickup=Bengaluru/);
    const network = await (await call("/network")).text();
    const services = await (await call("/services")).text();
    const fleet = await (await call("/fleet")).text();
    for (const { feet, name } of truckSizes) {
      const href = "/quote?vehicle=" + encodeURIComponent(name);
      for (const page of [services, fleet]) {
        assert.ok(page.includes(href), String(feet));
      }
      assert.ok(
        (await (await call(href)).text()).includes(
          '<option selected="">' + name,
        ),
      );
    }
    for (const [from, to] of [
      ["Bhopal", "West Bengal"],
      ["West Bengal", "Bhopal"],
    ]) {
      const href =
        "/quote?" + new URLSearchParams({ pickup: from, destination: to });
      for (const page of [network, services])
        assert.ok(page.includes(href.replace("&", "&amp;")));
      const form = await (await call(href)).text();
      assert.match(form, /in West Bengal/);
      assert.match(form, /value="Bhopal"/);
      assert.doesNotMatch(form, /<input[^>]*value="West Bengal"/);
    }
    assert.match(network, /Daily service in both directions/);
    assert.match(network, />West Bengal<\/button>/);
    for (const [pickup, destination] of [
      ["Bengaluru", "Ahmedabad"],
      ["Ahmedabad", "Bengaluru"],
    ]) {
      const href = "/quote?pickup=" + pickup + "&destination=" + destination;
      assert.ok(network.includes(href.replace("&", "&amp;")));
      const form = await (await call(href)).text();
      for (const [name, city] of Object.entries({ pickup, destination })) {
        assert.match(
          form,
          new RegExp('<input[^>]*name="' + name + '"[^>]*value="' + city + '"'),
        );
      }
    }
    const gallery = await (await call("/gallery")).text();
    assert.equal((gallery.match(/class="photo-tile"/g) || []).length, 12);
    assert.equal(
      (await (await call("/")).text()).match(/class="photo-tile"/g)?.length,
      3,
    );
    for (const photo of initial.gallery) {
      const full = await sharp("public" + photo.src).metadata();
      const preview = previewImage(photo);
      const thumb = await sharp("public" + preview).metadata();
      assert.equal(full.width, photo.width);
      assert.equal(full.height, photo.height);
      assert.ok(Math.max(thumb.width, thumb.height) <= 750);
      assert.ok(gallery.includes('src="' + preview + '"'));
    }
    assert.equal(
      (
        await call(
          "/api/admin/images",
          "POST",
          readFileSync("public/images/poster-red.webp"),
        )
      ).status,
      401,
    );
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
      container: "22-Foot Truck",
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
    assert.equal(state.company.offices.length, 5);
    const invalidPin = structuredClone(state.company);
    invalidPin.offices[1].coordinates = "91,181";
    assert.equal(
      (await call("/api/admin/company", "PUT", invalidPin)).status,
      400,
    );
    state.company.offices.find(
      (o: { city: string }) => o.city === "Dankuni",
    ).published = false;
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
    const added = {
      src: url,
      thumb: url,
      width: 345,
      height: 177,
      caption: "Fleet upload test",
    };
    assert.equal(
      (
        await call("/api/admin/company", "PUT", {
          ...state.company,
          gallery: [{ ...added, src: "https://example.com/bad" }],
        })
      ).status,
      400,
    );
    state.company.gallery.unshift(added);
    state.company.vehicles[0].images.push(url);
    state.company.intro = "New verified introduction";
    assert.equal(
      (await call("/api/admin/company", "PUT", state.company)).status,
      200,
    );
    const home = await (await call("/")).text();
    assert.ok(
      (await (await call("/sitemap.xml")).text()).includes(
        "<image:loc>http://localhost" + url + "</image:loc>",
      ),
    );
    assert.doesNotMatch(
      (await (await call("/offices")).text()).split("</head>")[0],
      /Dankuni/,
    );
    assert.equal((await dashboard()).company.gallery[0].src, url);
    assert.match(
      await (await call("/gallery")).text(),
      /alt="Fleet upload test"/,
    );
    assert.match(home, /alt="Fleet upload test"/);
    state.company.gallery.shift();
    state.company.dailyRoutes[0].published = false;
    assert.equal(
      (await call("/api/admin/company", "PUT", state.company)).status,
      200,
    );
    const single = await (await call("/services")).text();
    assert.match(single, /From West Bengal/);
    assert.doesNotMatch(single, /From Ahmedabad/);
    state.company.dailyRoutes[1].published = false;
    assert.equal(
      (await call("/api/admin/company", "PUT", state.company)).status,
      200,
    );
    assert.doesNotMatch(
      await (await call("/gallery")).text(),
      /Fleet upload test/,
    );
    assert.match(home, /New verified introduction/);
    assert.doesNotMatch(home, /<h3>Dankuni<\/h3>|Golden Key Apartment/);
    assert.doesNotMatch(
      await (await call("/network")).text(),
      /Daily service in both directions/,
    );
    assert.doesNotMatch(
      (await (await call("/network")).text()).split("</head>")[0],
      /Bengaluru–Ahmedabad|Daily container/,
    );
    const legacy = {
      ...initial,
      dailyRoutes: undefined,
      regions: initial.regions.filter((r) => r.name !== "West Bengal"),
      gallery: undefined,
      email: "",
      offices: [
        {
          city: "Indore",
          state: "Madhya Pradesh",
          type: "Branch Office",
          address: "Custom street",
          phone: "",
          published: true,
        },
        {
          city: "Bengaluru",
          state: "Karnataka",
          type: "Branch Office",
          address: "",
          phone: "",
          published: false,
        },
        {
          city: "Dankuni",
          state: "West Bengal",
          type: "Additional address",
          address:
            "Flat No. 203, 2nd Floor, Golden Key Apartment, North Subhaspally, New Delhi Road, Dankuni, Hooghly – 712311",
          phone: "",
          published: false,
        },
      ],
    };
    await db.query("UPDATE settings SET value=$1 WHERE id='company'", [
      JSON.stringify(legacy),
    ]);
    const updated = await (await call("/offices")).text();
    const migratedNetwork = await (await call("/network")).text();
    assert.match(migratedNetwork, /Daily service in both directions/);
    assert.match(migratedNetwork, />West Bengal<\/button>/);
    assert.match(updated, /Custom street/);
    assert.match(updated, /destination=22\.7724444%2C75\.9063333/);
    assert.doesNotMatch(updated, /12\.8659444/);
    const profile = (await dashboard()).company;
    assert.equal(profile.offices[1].coordinates, "12.8659444,77.6774167");
    profile.offices[0].coordinates = "";
    assert.equal(
      (await call("/api/admin/company", "PUT", profile)).status,
      200,
    );
    assert.match(
      await (await call("/offices")).text(),
      /destination=Custom%20street/,
    );
    assert.match(updated, /tel:\+918269842004/);
    assert.match(updated, /mailto:churutrailerservice@gmail\.com/);
    assert.match(updated, /712311/);
    assert.equal((await dashboard()).company.gallery.length, 12);
    assert.doesNotMatch(updated, /tel:\+918233032004/);
    assert.equal((await call("/api/admin/logout", "POST", {})).status, 200);
    assert.equal((await call("/api/admin/dashboard")).status, 401);
  } finally {
    await db.close();
  }
});
