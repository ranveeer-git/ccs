import { Hono } from "hono";
import { renderToString } from "react-dom/server";
import { api, readCompany, type Env } from "./api";
import { pages } from "../src/content";
import { App } from "../src/App";

export const app = new Hono<Env>();
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'",
  );
});
app.route("/api", api);
app.get("/media/:id", (c) =>
  /^[0-9a-f-]{36}$/.test(c.req.param("id"))
    ? c.env.image(c.req.param("id"))
    : c.notFound(),
);
app.get("/robots.txt", (c) =>
  c.text(
    "User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: " +
      new URL(c.req.url).origin +
      "/sitemap.xml",
  ),
);
app.get("/sitemap.xml", (c) =>
  c.body(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      Object.keys(pages)
        .filter((p) => p !== "/admin")
        .map(
          (p) => "<url><loc>" + new URL(c.req.url).origin + p + "</loc></url>",
        )
        .join("") +
      "</urlset>",
    200,
    { "Content-Type": "application/xml" },
  ),
);
const json = (obj: unknown) => JSON.stringify(obj).replaceAll("<", "\\u003c");
app.get("*", async (c) => {
  const url = new URL(c.req.url),
    path = url.pathname.replace(/\/$/, "") || "/";
  if (path === "/admin" && !c.env.identity) {
    return c.html(
      '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Owner sign-in | CCS</title><script src="/theme.js"></script><link rel="stylesheet" href="/client.css"></head><body><main class="wrap pad"><div class="panel login formbox"><h2>Owner sign-in</h2><p>Sign in to the site, then enter your CCS owner key.</p><a class="btn navy" target="_top" href="/signin-with-chatgpt?return_to=%2Fadmin">Sign in with ChatGPT</a></div></main></body></html>',
    );
  }
  const page = Object.hasOwn(pages, path) ? pages[path] : undefined;
  const data = await readCompany(c.env);
  const props = { data, path, search: url.search };
  const meta = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: data.name,
    url: url.origin,
    telephone: "+91" + data.people[0].phone,
    areaServed: "IN",
    email: data.email || undefined,
    location: data.offices.map((o) => ({
      "@type": "Place",
      name: o.type + " · " + o.city,
      geo: o.coordinates
        ? {
            "@type": "GeoCoordinates",
            latitude: Number(o.coordinates.split(",")[0]),
            longitude: Number(o.coordinates.split(",")[1]),
          }
        : undefined,
      telephone: o.contacts.map((c) => "+91" + c.phone),
      email: o.email || (o.type === "Head Office" ? data.email : undefined),
      address: {
        "@type": "PostalAddress",
        addressLocality: o.city,
        addressRegion: o.state,
        addressCountry: "IN",
        streetAddress: o.address || undefined,
      },
    })),
  };
  const html = renderToString(
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>{(page?.[0] || "Page not found") + " | " + data.name}</title>
        <meta name="description" content={page?.[1] || ""} />
        <meta name="theme-color" content="#081b35" />
        <link rel="icon" href="/ccs.svg" />
        <link rel="canonical" href={url.origin + path} />
        <script src="/theme.js"></script>
        <link rel="stylesheet" href="/client.css" />
        {path === "/admin" || !page ? (
          <meta name="robots" content="noindex" />
        ) : (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: json(meta) }}
          />
        )}
      </head>
      <body>
        <div id="root">
          <App {...props} />
        </div>
        <script
          id="props"
          type="application/json"
          dangerouslySetInnerHTML={{ __html: json(props) }}
        />
        <script type="module" src="/app.js" />
      </body>
    </html>,
  );
  return c.html("<!doctype html>" + html, page ? 200 : 404);
});
