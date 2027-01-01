import {
  pages,
  services,
  pickupService,
  previewImage,
  type Company,
} from "../src/content";

export const json = (value: unknown) =>
  JSON.stringify(value).replaceAll("<", "\\u003c");

function copy(path: string, data: Company) {
  const { first, second, published } = data.dailyRoute;
  const cities = data.offices.map((o) => o.city).join(", ");
  const daily = published && first.length + second.length < 60;
  switch (path) {
    case "/":
      return [
        "32-Foot Container Transport in India",
        "Book single-axle and multi-axle container trucks across India with " +
          data.name +
          ". Get a quote for one shipment or a regular transport contract.",
      ];
    case "/about":
      return [
        "About " + data.name,
        "Meet the fleet owners and transport contractors based in Mandideep, Madhya Pradesh. Learn how CCS arranges container freight across India.",
      ];
    case "/services":
      return [
        "Container Transport & Contracts",
        "Arrange interstate container transport, dedicated vehicles or a freight contract. CCS also provides pickup containers for packers and movers in Bengaluru.",
      ];
    case "/fleet":
      return [
        "32-Foot Single & Multi-Axle Trucks",
        "Compare enclosed 32-foot trucks for cartons, furniture and industrial cargo. Explore single-axle, multi-axle and dedicated vehicles and request a quote.",
      ];
    case "/gallery":
      return [
        "Container Truck Photos",
        "See the " +
          data.name +
          " fleet in the yard and on the road. Browse photos of truck cabs, enclosed containers and multi-axle vehicles.",
      ];
    case "/network":
      return daily
        ? [
            first + "–" + second + " Daily Freight",
            "Daily container trucks run from " +
              first +
              " to " +
              second +
              " and back. Choose a pickup city for a quote or check other routes across India.",
          ]
        : [
            "Container Transport Routes Across India",
            "Explore the CCS service map by region and check container transport availability between your pickup and destination cities.",
          ];
    case "/offices":
      return [
        "Transport Offices & Directions",
        cities && cities.length < 85
          ? "Find transport offices in " +
            cities +
            ". Get directions and contact a local team for bookings."
          : "Find a nearby transport office, get directions and speak to a local team about vehicle availability and freight bookings.",
      ];
    case "/quote":
      return [
        "Get a Container Transport Quote",
        "Request a freight quote for your route in India. Share your pickup and delivery cities, cargo weight and date to get a suitable container truck.",
      ];
    default:
      return [
        "Contact " + data.name,
        "Call, message us on WhatsApp or send an enquiry about container trucks, transport contracts and pickup availability. Find your nearest office.",
      ];
  }
}

function images(path: string, data: Company) {
  switch (path) {
    case "/":
      return ["/images/hero.webp"];
    case "/gallery":
      return data.gallery.map((photo) => photo.src);
    case "/fleet":
      return [...data.vehicles.flatMap((v) => v.images), "/images/pickup.webp"];
    case "/services":
      return services.map(([, image]) => "/images/" + image + ".webp");
    case "/about":
      return ["/images/fleet.webp"];
    default:
      return [];
  }
}

export function sitemap(origin: string, data: Company) {
  // Paths only come from the route registry and validated local image paths.
  const entries = Object.keys(pages)
    .filter((path) => path !== "/admin")
    .map((path) => {
      const photos = [...new Set(images(path, data))]
        .map(
          (src) =>
            "<image:image><image:loc>" +
            origin +
            src +
            "</image:loc></image:image>",
        )
        .join("");
      return "<url><loc>" + origin + path + "</loc>" + photos + "</url>";
    });
  return (
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' +
    entries.join("") +
    "</urlset>"
  );
}

function location(o: Company["offices"][number]) {
  const [latitude, longitude] = o.coordinates?.split(",").map(Number) ?? [];
  return {
    "@type": "Place",
    name: o.type + " · " + o.city,
    geo: o.coordinates
      ? { "@type": "GeoCoordinates", latitude, longitude }
      : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: o.city,
      addressRegion: o.state,
      addressCountry: "IN",
      streetAddress: o.address || undefined,
    },
  };
}

export function SearchHead({
  origin,
  path,
  data,
}: {
  origin: string;
  path: string;
  data: Company;
}) {
  if (!Object.hasOwn(pages, path) || path === "/admin")
    return (
      <>
        <title>
          {(path === "/admin" ? "Owner dashboard" : "Page not found") +
            " | " +
            data.name}
        </title>
        <meta name="robots" content="noindex, nofollow" />
      </>
    );
  const [subject, description] = copy(path, data);
  const title =
    path === "/about" || path === "/contact"
      ? subject
      : subject + " | " + data.name;
  const url = origin + path;
  const home = origin + "/";
  const photo = data.gallery.find((p) => p.width >= 1000 && p.width > p.height);
  const image = origin + (photo?.src ?? "/images/hero.webp");
  const alt =
    photo?.caption ?? "CCS container truck on an Indian expressway at sunset";
  const org = { "@id": home + "#organization" };
  const website = { "@id": home + "#website" };
  const showOffices = ["/", "/offices", "/contact"].includes(path);
  const crumbs = { "@id": url + "#breadcrumbs" };
  const types: Record<string, string> = {
    "/about": "AboutPage",
    "/contact": "ContactPage",
    "/gallery": "ImageGallery",
    "/fleet": "CollectionPage",
    "/services": "CollectionPage",
  };
  const { first, second, published } = data.dailyRoute;
  const graph: object[] = [
    {
      ...org,
      "@type": "Organization",
      name: data.name,
      alternateName: "CCS",
      url: home,
      logo: origin + "/ccs.svg",
      areaServed: { "@type": "Country", name: "India" },
      email: showOffices ? data.email || undefined : undefined,
      telephone: path === "/contact" ? "+91" + data.people[0].phone : undefined,
      location: showOffices ? data.offices.map(location) : undefined,
    },
    {
      ...website,
      "@type": "WebSite",
      name: data.name,
      alternateName: "CCS",
      url: home,
      inLanguage: "en-IN",
      publisher: org,
    },
    {
      "@type": types[path] || "WebPage",
      "@id": url + "#page",
      url,
      name: title,
      description,
      inLanguage: "en-IN",
      isPartOf: website,
      about: org,
      breadcrumb: path !== "/" ? crumbs : undefined,
      image:
        path === "/gallery"
          ? data.gallery.map((p) => ({
              "@type": "ImageObject",
              contentUrl: origin + p.src,
              thumbnailUrl: origin + previewImage(p),
              caption: p.caption,
            }))
          : undefined,
    },
  ];
  if (path !== "/")
    graph.push({
      ...crumbs,
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: home },
        { "@type": "ListItem", position: 2, name: pages[path], item: url },
      ],
    });
  if (path === "/services")
    for (const [name, src, details] of services)
      graph.push({
        "@type": "Service",
        name,
        description: details,
        provider: org,
        image: origin + "/images/" + src + ".webp",
        areaServed: name === pickupService ? "Bengaluru, Karnataka" : "India",
      });
  if (path === "/network" && published)
    graph.push({
      "@type": "Service",
      name: "Daily container transport between " + first + " and " + second,
      provider: org,
      areaServed: [first, second],
      url,
    });
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:site_name" content={data.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={alt} />
      <meta property="og:image:width" content={String(photo?.width ?? 1920)} />
      <meta property="og:image:height" content={String(photo?.height ?? 819)} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={alt} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: json({ "@context": "https://schema.org", "@graph": graph }),
        }}
      />
    </>
  );
}
