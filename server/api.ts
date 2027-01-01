import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import {
  initial,
  pickupType,
  statuses,
  truckSizes,
  type Company,
} from "../src/content";
import { company, enquiry } from "./validation";

export type Store = {
  query: (sql: string, args?: unknown[]) => Promise<Record<string, any>[]>;
  upload: (id: string, bytes: ArrayBuffer, mime: string) => Promise<void>;
  image: (id: string) => Promise<Response>;
  digest: string;
  ip: string;
  identity: string;
};
export type Env = { Bindings: Store };
// Older saved profiles had one phone per office and a provisional Dankuni address.
type LegacyOffice = Omit<Company["offices"][number], "contacts" | "email"> & {
  phone: string;
};
function upgradeProfile(
  saved: Company & { dailyRoute?: Company["dailyRoutes"][number] },
) {
  saved.gallery ??= initial.gallery;
  // Apply the supplied branch pins to earlier profiles, preserving owner edits.
  for (const office of saved.offices) {
    if (office.coordinates !== undefined) continue;
    const city = office.city
      .trim()
      .toLowerCase()
      .replace(/^bangalore$/, "bengaluru");
    const branch = initial.offices.find(
      (o) =>
        o.coordinates &&
        o.city.toLowerCase() === city &&
        o.state.toLowerCase() === office.state.trim().toLowerCase(),
    );
    if (branch) office.coordinates = branch.coordinates;
  }
  if (!saved.dailyRoutes && !saved.dailyRoute) {
    const bengal = initial.regions.find((r) => r.name === "West Bengal")!;
    if (
      saved.regions.length < 50 &&
      !saved.regions.some((r) => r.name.trim().toLowerCase() === "west bengal")
    )
      saved.regions.push(bengal);
  }
  saved.dailyRoutes ??= [
    saved.dailyRoute ?? initial.dailyRoutes[0],
    initial.dailyRoutes[1],
  ];
  delete saved.dailyRoute;
  for (const vehicle of saved.vehicles) {
    if (vehicle.name === "32-Feet Container Truck")
      vehicle.name = "32-Foot Container Truck";
  }
  if (saved.offices.every((o) => Array.isArray(o.contacts))) return saved;
  const offices = (saved.offices as unknown as LegacyOffice[]).map((old) => {
    const match = initial.offices.find((o) => o.city === old.city);
    if (
      match &&
      old.city === "Dankuni" &&
      old.type === "Additional address" &&
      !old.phone &&
      old.address ===
        "Flat No. 203, 2nd Floor, Golden Key Apartment, North Subhaspally, New Delhi Road, Dankuni, Hooghly – 712311"
    )
      return match;
    const { phone, ...office } = old;
    const contacts = match?.contacts.slice() ?? [];
    if (phone && !contacts.some((c) => c.phone === phone))
      contacts.unshift({ name: "", phone });
    return {
      ...office,
      address: old.address || match?.address || "",
      contacts,
      email: match?.email || "",
    };
  });
  for (const card of initial.offices) {
    if (
      ["Dankuni", "Vadodara"].includes(card.city) &&
      !offices.some((o) => o.city === card.city)
    )
      offices.push(card);
  }
  return { ...saved, email: saved.email || initial.email, offices };
}
const hash = async (value: string) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
export async function readCompany(db: Store, admin = false): Promise<Company> {
  const [row] = await db.query("SELECT value FROM settings WHERE id='company'");
  const data: Company = row ? upgradeProfile(JSON.parse(row.value)) : initial;
  return admin
    ? data
    : { ...data, offices: data.offices.filter((o) => o.published) };
}
async function limited(db: Store, scope: string, max: number) {
  const now = Date.now(),
    interval = 900000;
  const key = await hash(scope + db.ip + Math.floor(now / interval));
  await db.query("DELETE FROM attempts WHERE expires < $1", [now]);
  const [row] = await db.query(
    "INSERT INTO attempts(id,hits,expires) VALUES($1,1,$2) ON CONFLICT(id) DO UPDATE SET hits=attempts.hits+1 RETURNING hits",
    [key, now + interval],
  );
  return row.hits > max;
}
const sessionId = async (token: string, db: Store) =>
  "session-" + (await hash(token + db.identity + db.digest));
export const api = new Hono<Env>();
api.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  if (
    c.req.method !== "GET" &&
    (c.req.header("origin") !== new URL(c.req.url).origin ||
      c.req.header("x-ccs") !== "1")
  )
    return c.json({ error: "Please reload and try again." }, 403);
  await next();
});
api.use(
  "*",
  bodyLimit({
    maxSize: 4 * 1024 * 1024,
    onError: (c) => c.json({ error: "Use a file under 4 MB." }, 413),
  }),
);
api.onError((err, c) => {
  console.error("Request failed", err.name);
  return c.json(
    { error: "Could not save your request. Please try again or call us." },
    500,
  );
});
api.post("/enquiries", async (c) => {
  if (await limited(c.env, "form", 20))
    return c.json({ error: "Please wait 15 minutes or call us." }, 429);
  const parsed = enquiry.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return c.json({ error: issue.message, field: issue.path[0] }, 400);
  }
  const value = parsed.data;
  if (
    value.kind === "quote" &&
    value.container !== "Help me choose" &&
    value.container !== pickupType &&
    !truckSizes.some((size) => size.name === value.container) &&
    !(await readCompany(c.env)).vehicles.some((v) => v.name === value.container)
  )
    return c.json(
      { error: "Select an available container.", field: "container" },
      400,
    );
  const id = crypto.randomUUID();
  await c.env.query(
    "INSERT INTO enquiries(id,created,status,details) VALUES($1,$2,$3,$4)",
    [id, new Date().toISOString(), "New", JSON.stringify(value)],
  );
  return c.json({ id }, 201);
});
api.post("/login", async (c) => {
  if (!c.env.digest || !c.env.identity)
    return c.json({ error: "Owner sign-in is unavailable." }, 403);
  if (await limited(c.env, "login", 8))
    return c.json(
      { error: "Please wait 15 minutes before trying again." },
      429,
    );
  const key = (await c.req.json().catch(() => null))?.key;
  if (typeof key !== "string" || (await hash(key)) !== c.env.digest)
    return c.json({ error: "Incorrect owner key." }, 401);
  const token = crypto.randomUUID() + crypto.randomUUID();
  await c.env.query(
    "DELETE FROM settings WHERE id LIKE 'session-%' AND value < $1",
    [String(Date.now())],
  );
  await c.env.query("INSERT INTO settings(id,value) VALUES($1,$2)", [
    await sessionId(token, c.env),
    String(Date.now() + 28800000),
  ]);
  setCookie(c, "ccs_session", token, {
    httpOnly: true,
    sameSite: "Strict",
    path: "/api",
    secure: c.req.url.startsWith("https:"),
    maxAge: 28800,
  });
  return c.json({ ok: true });
});
api.use("/admin/*", async (c, next) => {
  const token = getCookie(c, "ccs_session");
  if (!token || !c.env.identity || !c.env.digest)
    return c.json({ error: "Sign in with your owner key." }, 401);
  const [session] = await c.env.query(
    "SELECT value FROM settings WHERE id=$1",
    [await sessionId(token, c.env)],
  );
  if (!session || Number(session.value) < Date.now())
    return c.json({ error: "Session expired. Sign in again." }, 401);
  await next();
});
api.post("/admin/logout", async (c) => {
  await c.env.query("DELETE FROM settings WHERE id=$1", [
    await sessionId(getCookie(c, "ccs_session")!, c.env),
  ]);
  deleteCookie(c, "ccs_session", { path: "/api" });
  return c.json({ ok: true });
});
api.get("/admin/dashboard", async (c) => {
  const offset = Math.max(
    0,
    Number.parseInt(c.req.query("offset") || "0") || 0,
  );
  const rows = await c.env.query(
    "SELECT * FROM enquiries ORDER BY created DESC LIMIT 51 OFFSET $1",
    [offset],
  );
  return c.json({
    company: await readCompany(c.env, true),
    more: rows.length > 50,
    rows: rows
      .slice(0, 50)
      .map((row) => ({ ...row, details: JSON.parse(row.details) })),
  });
});
api.put("/admin/company", async (c) => {
  const parsed = company.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return c.json(
      { error: "Check " + issue.path.join(" / ") + " — " + issue.message },
      400,
    );
  }
  await c.env.query(
    "INSERT INTO settings(id,value) VALUES('company',$1) ON CONFLICT(id) DO UPDATE SET value=excluded.value",
    [JSON.stringify(parsed.data)],
  );
  return c.json({ ok: true });
});
api.put("/admin/status/:id", async (c) => {
  const { status } = await c.req.json();
  if (!statuses.includes(status))
    return c.json({ error: "Invalid status." }, 400);
  const rows = await c.env.query(
    "UPDATE enquiries SET status=$1 WHERE id=$2 RETURNING id",
    [status, c.req.param("id")],
  );
  return rows.length
    ? c.json({ ok: true })
    : c.json({ error: "Enquiry not found." }, 404);
});
api.post("/admin/images", async (c) => {
  const bytes = await c.req.arrayBuffer(),
    b = new Uint8Array(bytes);
  const str = (start: number, n: number) =>
    String.fromCharCode(...b.slice(start, start + n));
  const mime =
    b[0] === 255 && b[1] === 216 && b[2] === 255
      ? "image/jpeg"
      : b[0] === 137 && str(1, 3) === "PNG"
        ? "image/png"
        : str(0, 4) === "RIFF" && str(8, 4) === "WEBP"
          ? "image/webp"
          : "";
  if (!mime || bytes.byteLength < 100)
    return c.json({ error: "Choose a JPEG, PNG or WebP image." }, 400);
  const id = crypto.randomUUID();
  await c.env.upload(id, bytes, mime);
  return c.json({ url: "/media/" + id });
});
