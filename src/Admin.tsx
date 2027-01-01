import { useEffect, useState } from "react";
import {
  labels,
  statuses,
  previewImage,
  type Company,
  type GalleryPhoto,
} from "./content";
import { preparePhoto } from "./galleryUpload";
import { ImagePlus, ChevronUp, ChevronDown } from "lucide-react";

type Entry = {
  id: string;
  created: string;
  status: string;
  details: Record<string, string>;
};
type Dashboard = { company: Company; rows: Entry[]; more: boolean };
const tabs = [
  "Enquiries",
  "Gallery",
  "Fleet",
  "Offices",
  "Regions",
  "Company",
] as const;
type Tab = (typeof tabs)[number];
async function request(path: string, method = "GET", value?: unknown) {
  const res = await fetch("/api/" + path, {
    method,
    headers: {
      "X-CCS": "1",
      "Content-Type": value instanceof File ? value.type : "application/json",
    },
    body: value instanceof File ? value : JSON.stringify(value),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || "Request failed");
  return body;
}
export function Admin() {
  const [state, setState] = useState<Dashboard>(),
    [tab, setTab] = useState<Tab>("Enquiries"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [progress, setProgress] = useState(""),
    [offset, setOffset] = useState(0);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network request failed.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }
  async function load(start = 0, keep = false) {
    const result = await request("admin/dashboard?offset=" + start);
    setState(keep && state ? { ...result, company: state.company } : result);
    setOffset(start);
  }
  useEffect(() => {
    load().catch(() => {});
  }, []);
  if (!state)
    return (
      <section className="wrap pad">
        <form
          className="panel formbox login"
          onSubmit={(e) => {
            e.preventDefault();
            const key = new FormData(e.currentTarget).get("key");
            run(async () => {
              await request("login", "POST", { key });
              await load();
            });
          }}
        >
          <h2>Owner sign-in</h2>
          <p>Enter your private access key to manage CCS.</p>
          <label>
            Owner key
            <input
              type="password"
              autoComplete="current-password"
              name="key"
              required
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="btn primary">
            Sign In
          </button>
        </form>
      </section>
    );
  const data = state.company;
  function change(edit: (c: Company) => void) {
    const next = structuredClone(data);
    edit(next);
    setState({ ...state!, company: next });
    setNotice("Unsaved changes");
  }
  async function addPhotos(files: File[]) {
    if (files.length + data.gallery.length > 250)
      throw new Error("The gallery can hold up to 250 photos.");
    const additions: GalleryPhoto[] = [];
    try {
      for (const file of files) {
        setProgress(
          "Preparing photo " +
            (additions.length + 1) +
            " of " +
            files.length +
            "…",
        );
        additions.push(
          await preparePhoto(
            file,
            async (photo) => (await request("admin/images", "POST", photo)).url,
          ),
        );
      }
    } finally {
      if (additions.length) change((d) => d.gallery.unshift(...additions));
    }
  }
  function movePhoto(index: number, destination: number) {
    change((d) => {
      const [photo] = d.gallery.splice(index, 1);
      d.gallery.splice(destination, 0, photo);
    });
  }
  function input(
    title: string,
    value: string,
    update: (d: Company, v: string) => void,
    long = false,
  ) {
    const props = {
      value,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => change((c) => update(c, e.target.value)),
    };
    return (
      <label key={title} className={long ? "full" : ""}>
        {title}
        {long ? <textarea rows={3} {...props} /> : <input {...props} />}
      </label>
    );
  }
  function remove(fn: (d: Company) => void) {
    return (
      <button type="button" className="danger" onClick={() => change(fn)}>
        Remove
      </button>
    );
  }
  return (
    <section className="wrap pad">
      <div className="sectionhead">
        <div className="chips">
          {tabs.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <button
          className="textlink"
          onClick={() =>
            run(async () => {
              await request("admin/logout", "POST", {});
              setState(undefined);
              setTab("Enquiries");
            })
          }
        >
          Sign Out
        </button>
      </div>
      <fieldset disabled={busy}>
        {tab === "Enquiries" && (
          <>
            <div className="actions">
              <button
                className="textlink"
                onClick={() => run(() => load(0, true))}
              >
                Refresh enquiries
              </button>
              {offset > 0 && (
                <button onClick={() => run(() => load(offset - 50, true))}>
                  Previous
                </button>
              )}
              {state.more && (
                <button onClick={() => run(() => load(offset + 50, true))}>
                  Next
                </button>
              )}
            </div>
            {!state.rows.length && <p>No enquiries yet.</p>}
            {state.rows.map((row, i) => (
              <article className="panel editor" key={row.id}>
                <h3>
                  {row.details.kind === "quote"
                    ? "Transport quote"
                    : "Contact enquiry"}{" "}
                  · {row.id.slice(0, 8).toUpperCase()}
                </h3>
                <time>
                  {new Date(row.created).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}{" "}
                  IST
                </time>
                <dl className="adminfields">
                  {Object.entries(row.details)
                    .filter(([k, v]) => labels[k] && v)
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt>{labels[k]}</dt>
                        <dd>
                          {k === "mobile" ? (
                            <a className="textlink" href={"tel:+91" + v}>
                              {"+91 " + v}
                            </a>
                          ) : k === "email" ? (
                            <a href={"mailto:" + v}>{v}</a>
                          ) : (
                            v
                          )}
                        </dd>
                      </div>
                    ))}
                </dl>
                <label>
                  Status
                  <select
                    value={row.status}
                    onChange={(e) => {
                      const status = e.target.value;
                      run(async () => {
                        await request("admin/status/" + row.id, "PUT", {
                          status,
                        });
                        setState({
                          ...state,
                          rows: state.rows.map((r, j) =>
                            j === i ? { ...r, status } : r,
                          ),
                        });
                      });
                    }}
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </article>
            ))}
          </>
        )}
        {tab === "Company" && (
          <div className="panel editor">
            <div className="adminfields">
              {(
                [
                  "name",
                  "email",
                  "whatsapp",
                  "intro",
                  "about",
                  "mission",
                  "vision",
                ] as const
              ).map((k, i) =>
                input(
                  [
                    "Business name",
                    "Verified email for enquiries",
                    "WhatsApp number (10 digits)",
                    "Homepage introduction",
                    "Company background",
                    "Mission",
                    "Vision",
                  ][i],
                  data[k],
                  (d, v) => (d[k] = v),
                  i > 2,
                ),
              )}
            </div>
            <h3>Booking contacts</h3>
            {data.people.map((p, i) => (
              <div key={i} className="adminfields">
                {input(
                  "Contact name",
                  p.name,
                  (d, v) => (d.people[i].name = v),
                )}
                {input(
                  "Phone (10 digits)",
                  p.phone,
                  (d, v) => (d.people[i].phone = v),
                )}
                {remove((d) => d.people.splice(i, 1))}
              </div>
            ))}
            <button
              className="btn borderbtn"
              onClick={() =>
                change((d) => d.people.push({ name: "", phone: "" }))
              }
            >
              Add Contact
            </button>
          </div>
        )}
        {tab === "Regions" && (
          <>
            {data.dailyRoutes.map((route, i) => (
              <div key={i} className="panel editor">
                <h3>Daily service in both directions</h3>
                <div className="adminfields">
                  {input(
                    "First city or state",
                    route.first,
                    (d, v) => (d.dailyRoutes[i].first = v),
                  )}
                  {input(
                    "Second city or state",
                    route.second,
                    (d, v) => (d.dailyRoutes[i].second = v),
                  )}
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={route.published}
                    onChange={(e) =>
                      change(
                        (d) => (d.dailyRoutes[i].published = e.target.checked),
                      )
                    }
                  />{" "}
                  Show this daily service on the website
                </label>
              </div>
            ))}
            <p>
              Use a state name or Delhi NCR to highlight a region on the map.
              Separate city suggestions with commas.
            </p>
            {data.regions.map((r, i) => (
              <div key={i} className="panel editor">
                <div className="adminfields">
                  {input("Region", r.name, (d, v) => (d.regions[i].name = v))}
                  {input(
                    "Cities",
                    r.cities,
                    (d, v) => (d.regions[i].cities = v),
                  )}
                </div>
                {remove((d) => d.regions.splice(i, 1))}
              </div>
            ))}
            <button
              className="btn borderbtn mt-5"
              onClick={() =>
                change((d) => d.regions.push({ name: "", cities: "" }))
              }
            >
              Add Region
            </button>
          </>
        )}
        {tab === "Offices" && (
          <>
            <p>
              Verify contact details before publishing. Add one entry per phone
              number. The head office uses the company email unless you provide
              another address. Map coordinates take priority over the street
              address for directions. Leave them blank to use the address.
            </p>
            {data.offices.map((o, i) => (
              <div className="panel editor" key={i}>
                <div className="adminfields">
                  {(["city", "state", "type", "email", "address"] as const).map(
                    (k, j) =>
                      input(
                        [
                          "City",
                          "State",
                          "Office type",
                          "Office email",
                          "Street address",
                        ][j],
                        o[k],
                        (d, v) => (d.offices[i][k] = v),
                        k === "address",
                      ),
                  )}
                  {input(
                    "Map coordinates (latitude, longitude)",
                    o.coordinates ?? "",
                    (d, v) => (d.offices[i].coordinates = v),
                  )}
                </div>
                {o.contacts.map((contact, j) => (
                  <div className="adminfields" key={j}>
                    {input(
                      "Contact name and role",
                      contact.name,
                      (d, v) => (d.offices[i].contacts[j].name = v),
                    )}
                    {input(
                      "Phone (10 digits)",
                      contact.phone,
                      (d, v) => (d.offices[i].contacts[j].phone = v),
                    )}
                    {remove((d) => d.offices[i].contacts.splice(j, 1))}
                  </div>
                ))}
                <button
                  className="btn borderbtn mb-5"
                  onClick={() =>
                    change((d) =>
                      d.offices[i].contacts.push({ name: "", phone: "" }),
                    )
                  }
                >
                  Add Office Contact
                </button>
                <div className="actions">
                  <label>
                    <input
                      type="checkbox"
                      checked={o.published}
                      onChange={(e) =>
                        change(
                          (d) => (d.offices[i].published = e.target.checked),
                        )
                      }
                    />
                    Verified for publication
                  </label>
                  {remove((d) => d.offices.splice(i, 1))}
                </div>
              </div>
            ))}
            <button
              className="btn borderbtn mt-5"
              onClick={() =>
                change((d) =>
                  d.offices.push({
                    city: "",
                    state: "",
                    type: "Branch Office",
                    address: "",
                    coordinates: "",
                    email: "",
                    contacts: [],
                    published: false,
                  }),
                )
              }
            >
              Add Office
            </button>
          </>
        )}
        {tab === "Gallery" && (
          <>
            <div className="sectionhead">
              <div>
                <h2>Fleet gallery</h2>
                <p>
                  The first three photos appear on the homepage. Save changes to
                  publish your edits.
                </p>
              </div>
              <a
                href="/gallery"
                target="_blank"
                rel="noreferrer"
                className="btn borderbtn"
              >
                View Gallery
              </a>
            </div>
            <label className="gallery-upload">
              <ImagePlus size={26} />
              Add gallery photos
              <span>JPEG, PNG or WebP · Up to 25 MB each</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  e.target.value = "";
                  if (files.length) run(() => addPhotos(files));
                }}
              />
            </label>
            <div className="gallery-editor">
              {data.gallery.map((photo, i) => (
                <article className="panel" key={photo.src}>
                  <img
                    src={previewImage(photo)}
                    alt={photo.caption}
                    loading="lazy"
                  />
                  <label>
                    Photo caption
                    <input
                      value={photo.caption}
                      required
                      maxLength={160}
                      onChange={(e) =>
                        change((d) => (d.gallery[i].caption = e.target.value))
                      }
                    />
                  </label>
                  <div className="actions">
                    <button
                      type="button"
                      aria-label={"Move photo " + (i + 1) + " earlier"}
                      disabled={i === 0}
                      onClick={() => movePhoto(i, i - 1)}
                    >
                      <ChevronUp />
                    </button>
                    <button
                      type="button"
                      aria-label={"Move photo " + (i + 1) + " later"}
                      disabled={i === data.gallery.length - 1}
                      onClick={() => movePhoto(i, i + 1)}
                    >
                      <ChevronDown />
                    </button>
                    {i > 0 && (
                      <button
                        type="button"
                        className="textlink"
                        onClick={() => movePhoto(i, 0)}
                      >
                        Make first
                      </button>
                    )}
                    {remove((d) => d.gallery.splice(i, 1))}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        {tab === "Fleet" && (
          <>
            {data.vehicles.map((item, i) => (
              <div className="panel editor" key={i}>
                <div className="adminfields">
                  {(["name", "type", "length", "cargo"] as const).map((k, j) =>
                    input(
                      [
                        "Vehicle name",
                        "Vehicle type",
                        "Container length",
                        "Suitable cargo",
                      ][j],
                      item[k],
                      (d, v) => (d.vehicles[i][k] = v),
                    ),
                  )}
                </div>
                <div className="thumbs">
                  {item.images.map((src, j) => (
                    <div key={j}>
                      <img src={src} alt={"Vehicle photo " + (j + 1)} />
                      {j > 0 && (
                        <button
                          onClick={() =>
                            change((d) => {
                              const list = d.vehicles[i].images;
                              list.unshift(...list.splice(j, 1));
                            })
                          }
                        >
                          Set cover
                        </button>
                      )}
                      {remove((d) => d.vehicles[i].images.splice(j, 1))}
                    </div>
                  ))}
                </div>
                <label>
                  Upload a fleet photo (JPEG, PNG or WebP up to 4 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file)
                        run(async () => {
                          if (file.size > 4194304)
                            throw new Error("Use a photo under 4 MB.");
                          const img = await request(
                            "admin/images",
                            "POST",
                            file,
                          );
                          change((d) => d.vehicles[i].images.push(img.url));
                        });
                    }}
                  />
                </label>
                <button
                  className="danger mt-5"
                  onClick={() => change((d) => d.vehicles.splice(i, 1))}
                >
                  Remove vehicle
                </button>
              </div>
            ))}
            <button
              className="btn borderbtn mt-5"
              onClick={() =>
                change((d) =>
                  d.vehicles.push({
                    name: "",
                    type: "",
                    length: "32 feet",
                    cargo: "",
                    images: [],
                  }),
                )
              }
            >
              Add Vehicle
            </button>
          </>
        )}
      </fieldset>
      <div className="actions savebar">
        {tab !== "Enquiries" && (
          <button
            className="btn primary"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await request("admin/company", "PUT", data);
                setNotice("Changes saved");
              })
            }
          >
            Save Changes
          </button>
        )}
        {error ? (
          <span role="alert">{error}</span>
        ) : (
          <span role="status">{busy ? progress || "Working…" : notice}</span>
        )}
      </div>
    </section>
  );
}
