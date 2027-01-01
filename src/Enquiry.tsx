import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import {
  type Company,
  labels,
  shareText,
  today,
  services,
  pickupService,
  pickupType,
  truckSizes,
} from "./content";
import { WhatsApp } from "./ui";

export function Cities({ data }: { data: Company }) {
  return (
    <datalist id="cities">
      {[
        ...new Set(
          data.regions.flatMap((r) => r.cities.split(",").map((s) => s.trim())),
        ),
      ]
        .sort()
        .map((city) => (
          <option key={city} value={city} />
        ))}
    </datalist>
  );
}
export function Enquiry({
  data,
  contact = false,
  search,
}: {
  data: Company;
  contact?: boolean;
  search: string;
}) {
  const params = new URLSearchParams(search);
  const vehicles = [
    ...new Set([
      ...truckSizes.map((s) => s.name),
      ...data.vehicles.map((v) => v.name),
    ]),
  ];
  const service = services.find((s) => s[0] === params.get("service"))?.[0];
  const pickupRequest =
    service === pickupService || params.get("vehicle") === pickupType;
  const [vehicle, setVehicle] = useState(
    pickupRequest ? pickupType : params.get("vehicle") || "",
  );
  const [result, setResult] = useState<{ id: string; text: string }>();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const details = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CCS": "1" },
        body: JSON.stringify({
          ...details,
          kind: contact ? "contact" : "quote",
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        const field = form.elements.namedItem(
          body.field,
        ) as HTMLInputElement | null;
        field?.focus();
        setError(
          (labels[body.field] ? labels[body.field] + " — " : "") + body.error,
        );
        return;
      }
      setResult({
        id: body.id.slice(0, 8).toUpperCase(),
        text:
          "CCS enquiry " +
          body.id.slice(0, 8).toUpperCase() +
          "\n" +
          shareText(details),
      });
      requestAnimationFrame(() => document.getElementById("success")?.focus());
    } catch {
      setError(
        "We could not confirm your enquiry. Check your connection or call our team.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (result)
    return (
      <div
        id="success"
        role="status"
        tabIndex={-1}
        className="panel formbox success"
      >
        <CheckCircle2 size={42} />
        <h2>Enquiry received</h2>
        <p>
          Your reference is <b>{result.id}</b>. You can also share the details
          directly with our team.
        </p>
        <div className="actions">
          <WhatsApp data={data} text={result.text} />
          {data.email && (
            <a
              className="btn borderbtn"
              href={
                "mailto:" +
                data.email +
                "?subject=CCS%20enquiry%20" +
                result.id +
                "&body=" +
                encodeURIComponent(result.text)
              }
            >
              <Mail />
              Email Enquiry
            </a>
          )}
        </div>
        <button className="textlink mt-7" onClick={() => setResult(undefined)}>
          Send another enquiry
        </button>
      </div>
    );
  return (
    <form className="panel formbox" onSubmit={submit}>
      <h2>{contact ? "Send an enquiry" : "Shipment details"}</h2>
      <p>Fields marked * are required.</p>
      <div className="fields">
        <label>
          Customer name *
          <input
            autoComplete="name"
            name="name"
            required
            minLength={2}
            maxLength={100}
          />
        </label>
        {!contact && (
          <label>
            Company name
            <input name="company" autoComplete="organization" maxLength={160} />
          </label>
        )}
        <label>
          Mobile number *
          <input
            name="mobile"
            type="tel"
            autoComplete="tel"
            required
            maxLength={18}
            placeholder="+91 98765 43210"
          />
        </label>
        <label className={contact ? "full" : ""}>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
          />
        </label>
        {contact ? (
          <label className="full">
            Message *
            <textarea
              name="message"
              required
              minLength={5}
              maxLength={1500}
              rows={5}
            />
          </label>
        ) : (
          <>
            <Cities data={data} />
            {["pickup", "destination"].map((k) => {
              const place = params.get(k)?.slice(0, 90);
              const region = data.regions.find((r) => r.name === place);
              return (
                <label key={k}>
                  {labels[k]}
                  {region && " in " + region.name} *
                  <input
                    name={k}
                    required
                    minLength={2}
                    maxLength={90}
                    list={region ? k + "-cities" : "cities"}
                    defaultValue={
                      region
                        ? ""
                        : place ||
                          (pickupRequest && k === "pickup" ? "Bengaluru" : "")
                    }
                    placeholder={
                      region
                        ? "e.g. " + region.cities.split(",")[0]
                        : "Select or type city"
                    }
                  />
                  {region && (
                    <datalist id={k + "-cities"}>
                      {region.cities.split(",").map((city) => (
                        <option key={city} value={city.trim()} />
                      ))}
                    </datalist>
                  )}
                </label>
              );
            })}
            <label>
              Cargo type *
              <input
                name="cargo"
                required
                minLength={2}
                maxLength={120}
                placeholder="e.g. Packaged goods"
              />
            </label>
            <label>
              Truck or container type *
              <select
                name="container"
                required
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
              >
                <option value="" disabled>
                  Select a truck or container
                </option>
                {vehicles.map((name) => (
                  <option key={name}>{name}</option>
                ))}
                <option>{pickupType}</option>
                <option>Help me choose</option>
              </select>
            </label>
            <label>
              Approximate cargo weight (kg) *
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="999999"
                name="weight"
                required
              />
            </label>
            <label>
              Required transportation date *
              <input type="date" min={today()} name="date" required />
            </label>
            <label className="full">
              Additional requirements
              <textarea
                name="requirements"
                placeholder={
                  vehicle === pickupType
                    ? "Include pickup and delivery areas, item sizes and number of cartons."
                    : undefined
                }
                maxLength={1500}
                rows={4}
                defaultValue={
                  service && !pickupRequest
                    ? "Service requested: " + service
                    : ""
                }
              />
            </label>
          </>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="btn primary">
        <Send size={18} />
        {busy ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}
