import { Hono } from "hono";
import { renderToString } from "react-dom/server";
import { api, readCompany, type Env } from "./api";
import { pages } from "../src/content";
import { SearchHead, sitemap, json } from "./seo";
import { App } from "../src/App";

export const app = new Hono<Env>();
app.use("*", async (c, next) => {
  await next();
  if (
    c.req.path === "/admin" ||
    c.req.path.startsWith("/api/") ||
    c.res.status >= 400
  )
    c.header("X-Robots-Tag", "noindex, nofollow");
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
    "User-agent: *\nDisallow: /api/\nSitemap: " +
      new URL(c.req.url).origin +
      "/sitemap.xml",
  ),
);
app.get("/sitemap.xml", async (c) =>
  c.body(sitemap(new URL(c.req.url).origin, await readCompany(c.env)), 200, {
    "Content-Type": "application/xml; charset=utf-8",
  }),
);
app.get("*", async (c) => {
  const url = new URL(c.req.url),
    path = url.pathname.replace(/\/+$/, "") || "/";
  if (url.pathname !== path && Object.hasOwn(pages, path))
    return c.redirect(path + url.search, 301);
  if (path === "/admin" && !c.env.identity) {
    return c.html(
      '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Owner sign-in | CCS</title><script src="/theme.js"></script><link rel="stylesheet" href="/client.css"></head><body><main class="wrap pad"><div class="panel login formbox"><h2>Owner sign-in</h2><p>Sign in to the site, then enter your CCS owner key.</p><a class="btn navy" target="_top" href="/signin-with-chatgpt?return_to=%2Fadmin">Sign in with ChatGPT</a></div></main></body></html>',
    );
  }
  const page = Object.hasOwn(pages, path) ? pages[path] : undefined;
  const data = await readCompany(c.env);
  // Only the home and gallery photo viewers browse the entire collection.
  // The fleet page needs one entry to decide whether to link to the gallery.
  const props = {
    data: {
      ...data,
      gallery:
        path === "/" || path === "/gallery"
          ? data.gallery
          : path === "/fleet"
            ? data.gallery.slice(0, 1)
            : [],
      offices: ["/", "/offices", "/contact"].includes(path) ? data.offices : [],
      regions: ["/network", "/quote"].includes(path) ? data.regions : [],
      vehicles:
        path === "/"
          ? data.vehicles.slice(0, 2)
          : ["/fleet", "/quote"].includes(path)
            ? data.vehicles
            : [],
    },
    path,
    search: path === "/quote" ? url.search : "",
  };
  const html = renderToString(
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <SearchHead origin={url.origin} path={path} data={data} />
        {page && path !== "/" && path !== "/admin" && (
          <link
            rel="preload"
            as="image"
            href={
              path === "/gallery"
                ? "/gallery/11-blue-fleet-profile.webp"
                : "/images/hero.webp"
            }
            fetchPriority="high"
          />
        )}
        <meta name="theme-color" content="#081b35" />
        <link rel="icon" href="/ccs.svg" />
        <script src="/theme.js"></script>
        <link rel="stylesheet" href="/client.css" />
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
