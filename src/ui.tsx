import { useEffect, useState, type ReactNode } from "react";
import {
  Menu,
  X,
  Phone,
  FileText,
  MapPin,
  Mail,
  Navigation,
  Truck,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { nav, phone, wa, type Company } from "./content";

export function WhatsApp({
  data,
  text = "Hello, I would like to enquire about container transportation.",
  floating = false,
}: {
  data: Company;
  text?: string;
  floating?: boolean;
}) {
  return (
    <a
      href={wa(data.whatsapp, text)}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp Us"
      className={floating ? "whatsapp" : "btn green"}
    >
      <svg
        viewBox="0 0 32 32"
        width="25"
        height="25"
        aria-hidden="true"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M16 2a14 14 0 1 1-6.7 26.3L1.5 30.5l2.2-7.6A14 14 0 0 1 16 2Zm0 2.5a11.5 11.5 0 0 0-9.7 17.7l.3.5-1.4 4.2 4.4-1.2.5.3A11.5 11.5 0 1 0 16 4.5Z"
        />
        <path d="M11 9c-.7 0-2.3 1.6-2.3 3.6 0 3.4 5.9 10.8 12 10.2 1.5-.2 3.1-1.9 3-3.6 0-.5-3.9-2.3-4.2-2.2-.5.1-1.6 2.3-2.1 2.1-2.2-.8-4.1-2.7-4.9-4.2-.3-.6 1.6-1.7 1.5-2.4-.1-.5-1.2-3.3-1.6-3.4Z" />
      </svg>
      {!floating && "WhatsApp Us"}
    </a>
  );
}
function Logo({ name }: { name: string }) {
  return (
    <a className="logo" href="/" aria-label={name + " home"}>
      <img width="110" height="46" src="/ccs.svg" alt="CCS" />
      <span>
        {name === "Churu Container Service" ? (
          <>
            Churu
            <br />
            Container Service
          </>
        ) : (
          name
        )}
      </span>
    </a>
  );
}
function ThemePicker() {
  const [choice, setChoice] = useState("system");
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      setChoice(root.dataset.preference || "system");
      setDark(root.dataset.theme === "dark");
    };
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributeFilter: ["data-theme", "data-preference"],
    });
    sync();
    return () => observer.disconnect();
  }, []);
  function choose(detail: string) {
    window.dispatchEvent(new CustomEvent("ccs-theme", { detail }));
  }
  const label = dark ? "Switch to white theme" : "Switch to dark theme";
  return (
    <div className="theme-picker">
      <button
        type="button"
        className="theme-button"
        aria-label={label}
        title={label}
        aria-pressed={dark}
        onClick={() => choose(dark ? "white" : "dark")}
      >
        <svg
          className="symbol"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <defs>
            <path id="theme-ray" d="M0 -7 4.5 -3.5V3.5L0 7 -4.5 3.5V-3.5Z" />
          </defs>
          <g className="sun">
            <circle cx="50" cy="50" r="21" />
            <use href="#theme-ray" x="50" y="10" />
            <use href="#theme-ray" x="78" y="22" />
            <use href="#theme-ray" x="90" y="50" />
            <use href="#theme-ray" x="78" y="78" />
            <use href="#theme-ray" x="50" y="90" />
            <use href="#theme-ray" x="22" y="78" />
            <use href="#theme-ray" x="10" y="50" />
            <use href="#theme-ray" x="22" y="22" />
          </g>
          <g className="moon">
            <path d="M51 15A35 35 0 1 0 85 61 30 30 0 0 1 51 15Z" />
            <use href="#theme-ray" x="74" y="24" />
            <path d="m84 36 3 5-3 5-3-5Z" />
          </g>
        </svg>
      </button>
      <span>Theme</span>
      <label className="theme-options" title="Choose theme">
        <select
          aria-label="Theme"
          value={choice}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="system">System</option>
          <option value="white">White</option>
          <option value="dark">Dark</option>
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </label>
    </div>
  );
}
export function Header({ data, path }: { data: Company; path: string }) {
  const [open, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="wrap topbar">
        <Logo name={data.name} />
        <nav id="nav" className={open ? "opened" : ""}>
          {Object.entries(nav).map(([href, title]) => (
            <a
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {title}
            </a>
          ))}
          <ThemePicker />
        </nav>
        <div className="actions">
          <a
            aria-label="Call Us"
            className="headercall"
            href={"tel:+91" + data.people[0].phone}
          >
            <Phone size={18} /> Call Us
          </a>
          <a className="btn primary" href="/quote">
            Get a Quote
          </a>
          <button
            type="button"
            className="toggle"
            aria-controls="nav"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer({ data }: { data: Company }) {
  return (
    <footer>
      <div className="wrap">
        <div className="footgrid">
          <div>
            <Logo name={data.name} />
            <p>
              Fleet owners, transport contractors and commission agents serving
              businesses across India.
            </p>
          </div>
          <div>
            <b>Company</b>
            {Object.entries(nav)
              .slice(1, 5)
              .map(([p, t]) => (
                <a key={p} href={p}>
                  {t}
                </a>
              ))}
          </div>
          <div>
            <b>Get in touch</b>
            <a href="/network">Service Network</a>
            <a href="/offices">Offices</a>
            <a href="/contact">Contact Us</a>
          </div>
          <div>
            <b>Transport enquiries</b>
            <a href="/quote">Get a Quote</a>
            <a href="/contact#team">Call our team</a>
          </div>
        </div>
        <div className="copyright">
          © 2026 {data.name}
          <a href="/admin">Owner login</a>
        </div>
      </div>
    </footer>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}
export function Quote({
  label = "Get a Transport Quote",
  params = {},
}: {
  label?: string;
  params?: Record<string, string>;
}) {
  return (
    <a
      className="btn primary"
      href={
        "/quote" +
        (Object.keys(params).length ? "?" + new URLSearchParams(params) : "")
      }
    >
      <FileText size={19} />
      {label}
    </a>
  );
}
export function CTA() {
  return (
    <section className="cta">
      <div className="wrap sectionhead">
        <div>
          <Eyebrow>Transport enquiries</Eyebrow>
          <h2>Where is your cargo headed?</h2>
        </div>
        <div className="actions">
          <Quote />
          <a className="btn outline" href="/contact">
            Contact Us
          </a>
        </div>
      </div>
    </section>
  );
}
export function Controls({
  index,
  total,
  onChange,
}: {
  index: number;
  total: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="controls">
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => onChange((index + total - 1) % total)}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => onChange((index + 1) % total)}
      >
        <ChevronRight />
      </button>
      <span aria-live="polite">{String(index + 1).padStart(2, "0")}</span>
      <div className="track">
        <i
          style={{
            width: 100 / total + "%",
            left: (index * 100) / total + "%",
          }}
        />
      </div>
      <span>{String(total).padStart(2, "0")}</span>
    </div>
  );
}
export function OfficeCards({
  data,
  showMainNumber = false,
}: {
  data: Company;
  showMainNumber?: boolean;
}) {
  return (
    <div className="office-directory">
      {data.offices.map((o, i) => {
        const head = o.type === "Head Office";
        const email = o.email || (head ? data.email : "");
        const destination =
          o.coordinates ||
          [
            o.address,
            ...[o.city, o.state].filter(
              (part) => !o.address.toLowerCase().includes(part.toLowerCase()),
            ),
            "India",
          ]
            .filter(Boolean)
            .join(", ");
        return (
          <article
            key={i}
            className={"panel office" + (head ? " headquarters" : "")}
          >
            <div>
              <div className="mini">
                <MapPin size={20} />
                {o.type}
              </div>
              <h3>{o.city}</h3>
              <p>{o.address || o.state}</p>
              <a
                className="directions"
                target="_blank"
                rel="noreferrer"
                href={
                  "https://www.google.com/maps/dir/?api=1&destination=" +
                  encodeURIComponent(destination)
                }
              >
                <Navigation size={16} />
                {o.coordinates
                  ? "Get Directions to " + o.city + " Office"
                  : o.address
                    ? "Get Directions"
                    : "Get Directions to " + o.city}
              </a>
            </div>
            <div className="office-contacts">
              {o.contacts.map((c, j) => (
                <div key={j}>
                  {c.name && c.name !== o.contacts[j - 1]?.name && (
                    <strong>{c.name}</strong>
                  )}
                  {!showMainNumber && c.phone === data.people[0].phone ? (
                    <a href="/contact#team">
                      <Phone size={16} />
                      Contact {o.city}
                    </a>
                  ) : (
                    <a
                      href={"tel:+91" + c.phone}
                      aria-label={
                        "Call " + (c.name || o.city) + " " + phone(c.phone)
                      }
                    >
                      <Phone size={16} />
                      {phone(c.phone)}
                    </a>
                  )}
                </div>
              ))}
              {!o.contacts.length && (
                <a href={"tel:+91" + data.people[0].phone}>
                  <Phone size={16} />
                  Call CCS bookings
                </a>
              )}
              {email && (
                <a className="office-email" href={"mailto:" + email}>
                  <Mail size={17} />
                  <span>{email}</span>
                </a>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
export function Vehicle({
  v,
  compact = false,
}: {
  v: Company["vehicles"][number];
  compact?: boolean;
}) {
  const [idx, set] = useState(0);
  const img = v.images[idx];
  return (
    <article className="vehicle panel">
      <div className="gallery">
        <img
          loading="lazy"
          src={img}
          alt={
            img === "/images/poster-red.webp"
              ? "Red Churu Container Service truck in side view"
              : img === "/images/poster-white.webp"
                ? "White CCS container truck with a blue cab"
                : v.name
          }
        />
        {v.images.length > 1 && (
          <Controls index={idx} total={v.images.length} onChange={set} />
        )}
      </div>
      <div className="cardbody">
        <div className="mini">
          <Truck size={18} />
          {v.length} · {v.type}
        </div>
        <h3>{v.name}</h3>
        {!compact && (
          <>
            <p>
              <b>Suitable cargo</b>
              <br />
              {v.cargo}
            </p>
            <div className="thumbs">
              {v.images.map((image, i) => (
                <button
                  key={i}
                  aria-label={"View photo " + (i + 1)}
                  aria-pressed={idx === i}
                  onClick={() => set(i)}
                >
                  <img loading="lazy" src={image} alt="" />
                </button>
              ))}
            </div>
          </>
        )}
        <Quote
          label={compact ? "Enquire Now" : "Enquire About This Vehicle"}
          params={{ vehicle: v.name }}
        />
      </div>
    </article>
  );
}
export function Benefits({ values }: { values: string[] }) {
  return (
    <ul>
      {values.map((t) => (
        <li key={t}>
          <Check size={18} />
          {t}
        </li>
      ))}
    </ul>
  );
}
