import { useState, useEffect } from "react";
import { MapPin, Route } from "lucide-react";
type MapData = typeof import("./india.json");
import { type Company, pickupService, isBengaluru } from "./content";
import { Cities } from "./Enquiry";
import { Eyebrow, Quote } from "./ui";

export function DailyRoutes({ data }: { data: Company }) {
  const routes = data.dailyRoutes.filter((r) => r.published);
  if (!routes.length) return null;
  return (
    <section className="route-list" aria-label="Daily container service">
      <Eyebrow>Daily service in both directions</Eyebrow>
      <div className="pairs">
        {routes.map(({ first, second }, i) => (
          <article key={i} className="daily-route panel">
            <h2>
              {first} <span aria-label="to and from">↔</span> {second}
            </h2>
            <p>
              {[first, second].includes("West Bengal")
                ? "Choose where your load starts, then enter the West Bengal city, such as Kolkata or Dankuni."
                : "Choose your pickup city to get a quote for the outbound or return trip."}
            </p>
            <div className="actions">
              {[
                [first, second],
                [second, first],
              ].map(([pickup, destination]) => (
                <Quote
                  key={pickup}
                  label={"From " + pickup}
                  params={{ pickup, destination }}
                />
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Network({ data }: { data: Company }) {
  const [selected, set] = useState(0);
  const [india, setIndia] = useState<MapData>();
  useEffect(() => {
    import("./india.json").then((m) => setIndia(m.default));
  }, []);
  const region = data.regions[selected];
  const [from, setFrom] = useState(""),
    [to, setTo] = useState("");
  const other = selected === data.regions.length;
  const localPickup = isBengaluru(from) && isBengaluru(to);
  const same =
    !localPickup &&
    from.trim() !== "" &&
    from.trim().toLowerCase() === to.trim().toLowerCase();
  return (
    <section className="wrap pad">
      <DailyRoutes data={data} />
      <div className="split">
        <div className="map">
          <svg
            viewBox={india?.viewBox || "0 0 612 696"}
            aria-label="Map of India showing CCS service regions"
            role="group"
          >
            {india?.locations.map((state) => {
              const idx = data.regions.findIndex(
                (r) =>
                  r.name.toLowerCase() === state.name.toLowerCase() ||
                  (r.name === "Delhi NCR" && state.name.includes("Delhi")),
              );
              return (
                <path
                  key={state.id}
                  d={state.path}
                  className={
                    idx === selected ? "chosen" : idx >= 0 ? "covered" : ""
                  }
                  role={idx >= 0 ? "button" : undefined}
                  aria-label={state.name}
                  tabIndex={idx >= 0 ? 0 : undefined}
                  onClick={() => set(idx >= 0 ? idx : data.regions.length)}
                  onKeyDown={(e) => {
                    if (idx >= 0 && ["Enter", " "].includes(e.key)) {
                      e.preventDefault();
                      set(idx);
                    }
                  }}
                >
                  <title>{state.name}</title>
                </path>
              );
            })}
          </svg>
          <div className="legend">
            <span>Service regions</span>
            <span>Selected</span>
          </div>
          <small>
            Indicative coverage · Adapted from{" "}
            <a
              href="https://mapsvg.com/maps/india"
              target="_blank"
              rel="noreferrer"
            >
              MapSVG
            </a>{" "}
            via @svg-maps ·{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
          </small>
        </div>
        <div>
          <Eyebrow>Pan-India coverage</Eyebrow>
          <h2>Explore service regions</h2>
          <p>
            Choose a region to see suggested cities for your route enquiry. Our
            team will confirm availability for your dates.
          </p>
          <div className="chips">
            {[...data.regions.map((r) => r.name), "Other locations"].map(
              (name, i) => (
                <button
                  key={i}
                  aria-pressed={selected === i}
                  onClick={() => set(i)}
                >
                  {name}
                </button>
              ),
            )}
          </div>
          <div className="selectedregion" aria-live="polite">
            <h3>
              <MapPin />
              {other ? "Other locations across India" : region.name}
            </h3>
            {other ? (
              <p>Enter any Indian city below to ask about a route.</p>
            ) : (
              <>
                <p>Choose a city to fill the next route field.</p>
                <div className="chips">
                  {region.cities.split(",").map((s, i) => (
                    <button
                      key={i}
                      onClick={() =>
                        !from || to
                          ? (setFrom(s.trim()), setTo(""))
                          : setTo(s.trim())
                      }
                    >
                      {s.trim()}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <form className="panel route" action="/quote">
        {localPickup && (
          <input type="hidden" name="service" value={pickupService} />
        )}
        <h2>
          <Route />
          Enquire about a route
        </h2>
        <Cities data={data} />
        <div className="actions">
          <label>
            Pickup city
            <input
              required
              minLength={2}
              maxLength={90}
              name="pickup"
              placeholder="Select or type city"
              list="cities"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            Destination city
            <input
              required
              minLength={2}
              maxLength={90}
              name="destination"
              placeholder="Select or type city"
              list="cities"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <button className="btn primary" disabled={same}>
            Get a Transport Quote
          </button>
        </div>
        {same && <p role="alert">Select two different cities.</p>}
      </form>
    </section>
  );
}
