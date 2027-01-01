import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  MotionConfig,
} from "framer-motion";
import {
  Truck,
  MapPinned,
  Container,
  Handshake,
  Phone,
  CalendarDays,
  FileCheck2,
  MapPin,
  Mail,
} from "lucide-react";
import {
  dailySummary,
  truckSizes,
  pickupService,
  services,
  phone,
  type Company,
  pages,
} from "./content";
import {
  Header,
  Footer,
  Quote,
  WhatsApp,
  Controls,
  Eyebrow,
  OfficeCards,
  Vehicle,
  Benefits,
  CTA,
} from "./ui";
import { Enquiry } from "./Enquiry";
import { DailyRoutes, Network } from "./Network";
import { Admin } from "./Admin";
import { Gallery } from "./Gallery";

const slides = ["hero", "orange", "highway"];
const descriptions = [
  "CCS container truck on an Indian expressway at sunset",
  "Ashok Leyland truck with an orange CCS container",
  "Interstate highway winding through green hills",
];
const features = [
  [Container, "19 to 32 ft Trucks", "Five truck lengths"],
  [MapPinned, "Pan-India Coverage", "Interstate transport"],
  [Truck, "Fleet Owners", "Dedicated vehicles"],
  [Handshake, "Transport Contracts", "Long-term partnerships"],
] as const;
function Hero({ data }: { data: Company }) {
  const [slide, set] = useState(0),
    ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  return (
    <>
      <section ref={ref} className="hero" aria-label="Container transport">
        <motion.div
          className={"scene scene" + slide}
          style={{ y: reduced ? 0 : y }}
        >
          <img
            key={slide}
            src={"/images/" + slides[slide] + ".webp"}
            alt={descriptions[slide]}
            fetchPriority="high"
          />
        </motion.div>
        <div className="shade" />
        <div className="wrap hero-inner">
          <div className="herocopy">
            <Eyebrow>Pan-India Container Transport</Eyebrow>
            <h1>
              Moving India,
              <br />
              One Container
              <br />
              <em>at a Time.</em>
            </h1>
            <p>{data.intro}</p>
            <div className="actions">
              <Quote />
              <a className="btn outline" href="/fleet">
                <Truck size={21} />
                Explore Our Fleet
              </a>
              <a className="mobilecall" href={"tel:+91" + data.people[0].phone}>
                <Phone size={18} />
                Call Us
              </a>
            </div>
          </div>
          <Controls index={slide} total={slides.length} onChange={set} />
        </div>
      </section>
      <div className="featureband">
        <div className="wrap features">
          {features.map(([Icon, title, sub], i) => (
            <a
              key={title}
              href={["/fleet", "/network", "/about", "/services"][i]}
            >
              <Icon strokeWidth={1.7} />
              <div>
                <strong>{title}</strong>
                <small>{sub}</small>
              </div>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
function ServiceCards({ home = false }: { home?: boolean }) {
  return (
    <div className={home ? "cards" : "pairs"}>
      {services
        .slice(0, home ? 3 : undefined)
        .map(([title, image, desc, ...values], i) => {
          const Icon = [Container, Truck, FileCheck2, Handshake][i];
          return (
            <article key={title} className="panel service">
              <div className="servicepic">
                <img
                  loading="lazy"
                  src={"/images/" + image + ".webp"}
                  alt={
                    {
                      orange:
                        "Ashok Leyland truck with an enclosed orange CCS container",
                      pickup:
                        "Movers loading a compact container truck in Bengaluru",
                      fleet: "CCS container trucks lined up at a loading yard",
                      contract: "Transport staff reviewing freight paperwork",
                    }[image] ?? title
                  }
                />
                <span>
                  <Icon />
                </span>
              </div>
              <div className="cardbody">
                <h3>{title}</h3>
                <p>{desc}</p>
                {!home && <Benefits values={values} />}
                <a
                  className="textlink"
                  aria-label={"Enquire about " + title}
                  href={"/quote?service=" + encodeURIComponent(title)}
                >
                  Enquire Now
                </a>
              </div>
            </article>
          );
        })}
    </div>
  );
}
function TruckGuide() {
  return (
    <section className="truck-guide">
      <Eyebrow>Fleet sizes</Eyebrow>
      <h2>Choose a truck for your load</h2>
      <p>
        Compare typical loads by truck length. Share the total weight, number of
        packages and largest item dimensions so we can confirm the fit and
        permitted payload.
      </p>
      <div className="size-options">
        {truckSizes.map(({ feet, cargo, name }) => (
          <a
            className="panel size-option"
            key={feet}
            href={"/quote?vehicle=" + encodeURIComponent(name)}
          >
            <svg viewBox="0 0 146 44" aria-hidden="true" fill="currentColor">
              <path d="M2 32V20L8 9H25V32H2Z" />
              <path d="M6 20L11 12H20V20Z" fill="var(--surface)" />
              <rect
                x="28"
                y="2"
                width={feet * 3.5}
                height="27"
                rx="2"
                fill="var(--orange)"
              />
              <rect x="18" y="30" width={feet * 3.5 + 10} height="4" />
              {[14, feet * 3.5 + 13].map((x) => (
                <circle
                  key={x}
                  cx={x}
                  cy="35"
                  r="6"
                  stroke="var(--surface)"
                  strokeWidth="2"
                />
              ))}
            </svg>
            <h3>{feet} ft</h3>
            <p>{cargo}</p>
            <span className="textlink">Get a Quote</span>
          </a>
        ))}
      </div>
    </section>
  );
}
function BookingQuestions() {
  return (
    <section className="booking-questions">
      <h2>Planning a container shipment</h2>
      <details>
        <summary>Which 32-foot container truck should I choose?</summary>
        <p>
          A single-axle truck can suit cartons and other light, bulky goods. For
          dense industrial loads, ask about a multi-axle truck. Compare our{" "}
          <a href="/fleet">container truck options</a> and share the total
          weight and dimensions of the largest item so the team can confirm the
          payload.
        </p>
      </details>
      <details>
        <summary>Can packers and movers book a pickup in Bengaluru?</summary>
        <p>
          Yes. For a local move, include both neighbourhoods, the carton count
          and the size of any furniture or appliances in your{" "}
          <a href={"/quote?service=" + encodeURIComponent(pickupService)}>
            Bengaluru pickup enquiry
          </a>
          .
        </p>
      </details>
      <details>
        <summary>How do I arrange regular interstate dispatches?</summary>
        <p>
          Check the <a href="/network">service network</a> for your route. Send
          the pickup and delivery cities, typical load, dispatch frequency and
          preferred dates to our <a href="/contact">transport team</a> to
          discuss a contract.
        </p>
      </details>
    </section>
  );
}
function About({ data, home = false }: { data: Company; home?: boolean }) {
  return (
    <section className="wrap pad split">
      <img
        className="aboutpic"
        src="/images/fleet.webp"
        alt="Illustration of container trucks at a dispatch yard"
        loading={home ? "lazy" : "eager"}
      />
      <div>
        <Eyebrow>About CCS</Eyebrow>
        <h2>Fleet owners in Mandideep, Madhya Pradesh</h2>
        <p>{data.about}</p>
        {!home && dailySummary(data) && (
          <p>
            {dailySummary(data)}{" "}
            <a className="textlink" href="/network">
              See container routes across India
            </a>
          </p>
        )}
        {home ? (
          <a href="/about" className="btn navy">
            About Us
          </a>
        ) : (
          <>
            <h3>Our mission</h3>
            <p>{data.mission}</p>
            <h3>Our vision</h3>
            <p>{data.vision}</p>
          </>
        )}
      </div>
    </section>
  );
}
function Strengths() {
  return (
    <section className="muted">
      <div className="wrap pad">
        <Eyebrow>Why choose us</Eyebrow>
        <h2>Built around your shipment</h2>
        <div className="cards strengths">
          {[
            [
              Truck,
              "Direct fleet access",
              "Discuss vehicle size, load requirements and availability with a fleet owner.",
            ],
            [
              CalendarDays,
              "Flexible bookings",
              "Arrange a single consignment or plan regular dispatches under a transport contract.",
            ],
            [
              MapPin,
              "Regional support",
              "Coordinate through our head office and branches for routes across India.",
            ],
          ].map(([Icon, title, copy]: any) => (
            <div key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Home({ data }: { data: Company }) {
  return (
    <>
      <Hero data={data} />
      <section className="wrap pad">
        <div className="sectionhead">
          <div>
            <Eyebrow>Our services</Eyebrow>
            <h2>Truck and container transport</h2>
          </div>
          <a href="/services" className="btn borderbtn">
            View All Services
          </a>
        </div>
        <ServiceCards home />
      </section>
      <div className="muted">
        <About data={data} home />
      </div>
      <section className="wrap pad">
        <div className="sectionhead">
          <div>
            <Eyebrow>Our fleet</Eyebrow>
            <h2>Featured container trucks</h2>
          </div>
          <a href="/fleet" className="btn borderbtn">
            Explore Our Fleet
          </a>
        </div>
        <div className="pairs">
          {data.vehicles.slice(0, 2).map((v, i) => (
            <Vehicle key={i} v={v} compact />
          ))}
        </div>
      </section>
      {data.gallery.length > 0 && (
        <div className="muted">
          <Gallery photos={data.gallery} preview />
        </div>
      )}
      <section className="networkbanner">
        <div className="wrap pad">
          <Eyebrow>Service network</Eyebrow>
          <h2>Transport across India</h2>
          <p>
            {dailySummary(data) ||
              "Explore our service regions and enquire about a route between two cities."}
          </p>
          <a className="btn primary" href="/network">
            <MapPinned />
            Check Your Route
          </a>
        </div>
      </section>
      <Strengths />
      <section className="wrap pad">
        <div className="sectionhead">
          <div>
            <Eyebrow>Office locations</Eyebrow>
            <h2>Talk to a local team</h2>
          </div>
          <a href="/contact" className="btn borderbtn">
            Contact Us
          </a>
        </div>
        <OfficeCards data={data} />
      </section>
    </>
  );
}
function ContactInfo({
  data,
  showNumbers = false,
}: {
  data: Company;
  showNumbers?: boolean;
}) {
  return (
    <aside className="panel phones" id="team">
      <h2>Speak with our team</h2>
      {showNumbers ? (
        data.people.map((p, i) => (
          <div key={i}>
            {p.name}
            <a href={"tel:+91" + p.phone}>
              <Phone size={18} />
              {phone(p.phone)}
            </a>
          </div>
        ))
      ) : (
        <a href="/contact#team">
          <Phone size={18} />
          View contact numbers
        </a>
      )}
      {data.email && (
        <a href={"mailto:" + data.email}>
          <Mail />
          {data.email}
        </a>
      )}
      <WhatsApp data={data} />
    </aside>
  );
}
export function App({
  data,
  path,
  search,
}: {
  data: Company;
  path: string;
  search: string;
}) {
  const page = Object.hasOwn(pages, path) ? pages[path] : undefined;
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header path={path} data={data} />
      <main id="main">
        {path === "/" ? (
          <Home data={data} />
        ) : !page ? (
          <section className="wrap pad">
            <h1>Page not found</h1>
            <a className="btn navy" href="/">
              Back to Home
            </a>
          </section>
        ) : (
          <>
            <div
              className={
                path === "/gallery" ? "pagehero gallery-heading" : "pagehero"
              }
            >
              <div className="wrap">
                <Eyebrow>{data.name}</Eyebrow>
                <h1>{page}</h1>
              </div>
            </div>
            {path === "/about" && (
              <>
                <About data={data} />
                <Strengths />
              </>
            )}
            {path === "/services" && (
              <section className="wrap pad">
                <DailyRoutes data={data} />
                <TruckGuide />
                <h2 className="sr-only">Freight and pickup services</h2>
                <ServiceCards />
                <BookingQuestions />
              </section>
            )}
            {path === "/gallery" && <Gallery photos={data.gallery} />}
            {path === "/fleet" && (
              <section className="wrap pad">
                <TruckGuide />
                <h2 className="sectionhead">32 ft container options</h2>
                <div className="pairs">
                  {data.vehicles.map((v, i) => (
                    <Vehicle key={i} v={v} />
                  ))}
                </div>
                <div className="panel pickup-feature">
                  <img
                    loading="lazy"
                    src="/images/pickup.webp"
                    alt="Ashok Leyland enclosed pickup with movers in Bengaluru"
                  />
                  <div className="cardbody">
                    <Eyebrow>Bengaluru</Eyebrow>
                    <h3>{pickupService}</h3>
                    <p>
                      For a local move, share the pickup and delivery areas, the
                      number of cartons and the size of your largest item.
                    </p>
                    <Quote
                      label="Enquire About a Pickup"
                      params={{ service: pickupService }}
                    />
                  </div>
                </div>
                {data.gallery.length > 0 && (
                  <a className="btn borderbtn" href="/gallery">
                    View Fleet Gallery
                  </a>
                )}
              </section>
            )}
            {path === "/network" && <Network data={data} />}
            {path === "/offices" && (
              <section className="wrap pad">
                <p className="lead">
                  Choose an office to get directions in Google Maps or call the
                  local team before your visit.
                </p>
                <h2 className="sr-only">Office addresses and directions</h2>
                <OfficeCards data={data} />
              </section>
            )}
            {path === "/quote" && (
              <section className="muted">
                <div className="wrap pad formwrap">
                  <Enquiry data={data} search={search} />
                  <ContactInfo data={data} />
                </div>
              </section>
            )}
            {path === "/contact" && (
              <section className="wrap pad">
                <div className="formwrap">
                  <Enquiry data={data} search={search} contact />
                  <ContactInfo data={data} showNumbers />
                </div>
                <h2 className="mt-16 mb-7">Office locations</h2>
                <OfficeCards data={data} showMainNumber />
              </section>
            )}
            {path === "/admin" && <Admin />}
          </>
        )}
        {!["/quote", "/admin", "/contact"].includes(path) && <CTA />}
      </main>
      <Footer data={data} />
      {path !== "/admin" && <WhatsApp data={data} floating />}
    </MotionConfig>
  );
}
