import fleetPhotos from "./gallery.json";

export type GalleryPhoto = {
  src: string;
  thumb?: string;
  caption: string;
  width: number;
  height: number;
};
export const previewImage = (photo: GalleryPhoto) =>
  photo.thumb ?? photo.src.replace(/\.webp$/, "-sm.webp");
export const nav = {
  "/": "Home",
  "/about": "About Us",
  "/services": "Services",
  "/fleet": "Our Fleet",
  "/gallery": "Gallery",
  "/network": "Network",
  "/offices": "Offices",
  "/contact": "Contact",
};
export const pages: Record<string, string> = {
  "/": "Home",
  "/about": "About Us",
  "/services": "Container Transport Services",
  "/fleet": "Our Truck Fleet",
  "/gallery": "Fleet Gallery",
  "/network": "Service Network",
  "/offices": "Our Offices",
  "/quote": "Get a Transport Quote",
  "/contact": "Contact Us",
  "/admin": "Owner dashboard",
};
export const pickupService = "Pickup Containers for Packers & Movers";
export const pickupType = "Pickup Container – Bengaluru";
export const truckSizes = [
  { feet: 19, cargo: "Cartons, retail stock and smaller household moves" },
  { feet: 20, cargo: "Packed appliances, office equipment and boxed goods" },
  { feet: 22, cargo: "Furniture, textiles and mixed loads of cartons" },
  {
    feet: 24,
    cargo: "Palletised goods, larger furniture and factory supplies",
  },
  { feet: 32, cargo: "Bulky consignments and high-volume interstate loads" },
].map(({ feet, cargo }) => ({
  feet,
  cargo,
  name: feet === 32 ? "32-Foot Container Truck" : feet + "-Foot Truck",
}));
export const isBengaluru = (city: string) =>
  /^(bengaluru|bangalore)$/i.test(city.trim());
export const services = [
  [
    "Truck & Container Transportation",
    "orange",
    "Choose a 19, 20, 22, 24 or 32 ft truck for a single shipment or regular dispatches across India.",
    "32 ft single-axle and multi-axle containers",
    "Dedicated trucks for scheduled loads",
  ],
  [
    pickupService,
    "pickup",
    "Packers and movers in Bengaluru (Bangalore) can book an enclosed pickup for packed furniture, cartons and household goods.",
    "Local pickups in Bengaluru",
    "Covered cargo space",
  ],
  [
    "Transport Contract Services",
    "fleet",
    "Agree on routes, shipment frequency and vehicle requirements for recurring loads.",
    "Repeat routes",
    "Agreed service terms",
  ],
  [
    "Commission Agency Services",
    "contract",
    "Ask CCS to arrange a suitable carrier when a route needs additional transport capacity.",
    "Carrier coordination",
    "Flexible sourcing",
  ],
];
export const statuses = [
  "New",
  "Contacted",
  "Quoted",
  "Booked",
  "Closed",
] as const;
type Office = {
  city: string;
  state: string;
  type: string;
  address: string;
  coordinates?: string;
  contacts: { name: string; phone: string }[];
  email: string;
  published: boolean;
};
const offices: Office[] = [
  {
    city: "Mandideep",
    state: "Madhya Pradesh",
    type: "Head Office",
    address:
      "Flat No. GF-6, Tapti Block No. 4, Indus Reality Colony, Satlapur Road, Mandideep – 462046, Dist. Raisen (Bhopal), Madhya Pradesh",
    contacts: [
      { name: "Mangilal Swami · Proprietor", phone: "8962932004" },
      { name: "Mangilal Swami · Proprietor", phone: "9340394466" },
      { name: "Ashok Kumar · Fleet Incharge", phone: "9950435812" },
      { name: "Anil Kumar Lodhi", phone: "9589802004" },
    ],
    email: "",
    published: true,
  },
  {
    city: "Indore",
    state: "Madhya Pradesh",
    coordinates: "22.7724444,75.9063333",
    type: "Branch Office",
    address: "",
    contacts: [{ name: "Ravinder", phone: "8269842004" }],
    email: "",
    published: true,
  },
  {
    city: "Bengaluru",
    state: "Karnataka",
    coordinates: "12.8659444,77.6774167",
    type: "Branch Office",
    address: "",
    contacts: [
      { name: "", phone: "8233032004" },
      { name: "Dinesh Sangwan", phone: "9351622444" },
    ],
    email: "",
    published: true,
  },
  {
    city: "Dankuni",
    state: "West Bengal",
    type: "Kolkata Office",
    address:
      "Flat No. 203, 2nd Floor, Golden Key Apartment, North Subhaspally, New Delhi Road, Dankuni, Hooghly – 712311, West Bengal",
    contacts: [{ name: "Ashok Kumar · Kolkata", phone: "8269302004" }],
    email: "",
    published: true,
  },
  {
    city: "Vadodara",
    state: "Gujarat",
    type: "Churu Trailer Service",
    address:
      "F.F. 21, Siddheshwar Habitet, Near Mangla Green Hotel, Tarsali, Vadodara – 390009, Gujarat",
    contacts: [
      { name: "Rohitash Saharan · Proprietor", phone: "8490882004" },
      { name: "Rohitash Saharan · Proprietor", phone: "9549347400" },
      { name: "Virender Saharan", phone: "8460312004" },
    ],
    email: "churutrailerservice@gmail.com",
    published: true,
  },
];
export const initial = {
  gallery: fleetPhotos as GalleryPhoto[],
  name: "Churu Container Service",
  intro:
    "Churu Container Service moves goods across India in 19, 20, 22, 24 and 32 ft trucks. We specialise in 32 ft single-axle and multi-axle containers for individual shipments and regular transport contracts.",
  about:
    "Based in Mandideep, Madhya Pradesh, Churu Container Service owns and operates container trucks for businesses across India. Our team also arranges transport contracts and works as a commission agent to match freight with available vehicles.",
  mission:
    "To make every container booking straightforward, from choosing the right vehicle to coordinating pickup and delivery.",
  vision:
    "To be a dependable transport partner for businesses moving goods between India’s industrial centres and growing markets.",
  email: "churucontainerservice@gmail.com",
  whatsapp: "8269302004",
  people: [
    { name: "Ashok Kumar", phone: "8269302004" },
    { name: "Ashok Kumar", phone: "9079839517" },
    { name: "Mangilal Swami", phone: "8962932004" },
  ],
  offices,
  dailyRoutes: [
    { first: "Bengaluru", second: "Ahmedabad", published: true },
    { first: "Bhopal", second: "West Bengal", published: true },
  ],
  regions: [
    {
      name: "Madhya Pradesh",
      cities: "Mandideep, Indore, Bhopal, Gwalior, Jabalpur",
    },
    { name: "Uttar Pradesh", cities: "Lucknow, Kanpur, Noida, Agra" },
    { name: "Gujarat", cities: "Ahmedabad, Surat, Vadodara, Rajkot" },
    { name: "Rajasthan", cities: "Jaipur, Churu, Jodhpur, Udaipur" },
    { name: "Haryana", cities: "Gurugram, Faridabad, Panipat" },
    { name: "Maharashtra", cities: "Mumbai, Pune, Nashik, Nagpur" },
    {
      name: "Delhi NCR",
      cities: "New Delhi, Delhi, Ghaziabad, Noida, Gurugram",
    },
    { name: "Karnataka", cities: "Bengaluru, Mysuru, Hubballi" },
    { name: "West Bengal", cities: "Kolkata, Dankuni" },
  ],
  vehicles: [
    {
      name: "Single-Axle Container",
      type: "Single axle",
      length: "32 feet",
      cargo: "Cartons, textiles and packaged consumer goods",
      images: ["/images/orange.webp", "/images/poster-red.webp"],
    },
    {
      name: "Multi-Axle Container",
      type: "Multi axle",
      length: "32 feet",
      cargo: "Industrial components, machinery and dense packaged goods",
      images: ["/images/blue.webp", "/images/poster-white.webp"],
    },
    {
      name: "Dedicated Container Transport",
      type: "Dedicated single or multi axle",
      length: "32 feet",
      cargo: "Recurring shipments, retail replenishment and factory dispatches",
      images: [
        "/images/fleet.webp",
        "/images/poster-red.webp",
        "/images/poster-white.webp",
      ],
    },
    {
      name: "32-Foot Container Truck",
      type: "Enclosed container",
      length: "32 feet",
      cargo: "Furniture, appliances and other high-volume goods",
      images: [
        "/images/highway.webp",
        "/images/poster-white.webp",
        "/images/poster-red.webp",
      ],
    },
  ],
};
export type Company = typeof initial;
export function dailySummary(data: Company) {
  const routes = data.dailyRoutes
    .filter((r) => r.published)
    .map((r) => r.first + "–" + r.second);
  return routes.length
    ? "Daily service in both directions on the " +
        routes.join(" and ") +
        (routes.length === 1 ? " route." : " routes.")
    : "";
}
export const phone = (value: string) =>
  "+91 " + value.slice(0, 5) + " " + value.slice(5);
export const wa = (n: string, msg: string) =>
  "https://wa.me/91" + n + "?text=" + encodeURIComponent(msg);
export const today = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export const labels: Record<string, string> = {
  name: "Customer name",
  company: "Company name",
  mobile: "Mobile number",
  email: "Email address",
  pickup: "Pickup city",
  destination: "Destination city",
  cargo: "Cargo type",
  container: "Container type",
  weight: "Approximate cargo weight (kg)",
  date: "Required transportation date",
  requirements: "Additional requirements",
  message: "Message",
};
export const shareText = (data: Record<string, string>) =>
  Object.entries(data)
    .filter(([k, v]) => labels[k] && v)
    .map(([k, v]) => labels[k] + ": " + v)
    .join("\n");
