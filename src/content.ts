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
export const pages: Record<string, [string, string]> = {
  "/gallery": [
    "Fleet Gallery",
    "Browse photographs of Churu Container Service trucks, container bodies and decorated cabs on Indian roads and in the yard.",
  ],
  "/": [
    "Container Transport Across India",
    "Book 32-foot single and multi-axle container trucks, dedicated fleet services and freight contracts with Churu Container Service.",
  ],
  "/about": [
    "About Us",
    "Meet the fleet owners and transport contractors behind Churu Container Service in Mandideep, Madhya Pradesh.",
  ],
  "/services": [
    "Our Services",
    "Book pickup containers for packers and movers in Bangalore, interstate 32-foot trucks, transport contracts and commission agency services.",
  ],
  "/fleet": [
    "Our Fleet",
    "Compare 32-foot single and multi-axle container trucks and enquire about a dedicated vehicle for your cargo.",
  ],
  "/network": [
    "Service Network",
    "Explore container routes across Karnataka, Gujarat, Madhya Pradesh, West Bengal and other regions in India.",
  ],
  "/offices": [
    "Our Offices",
    "Contact Churu Container Service in Mandideep, Indore, Bengaluru and Dankuni, or reach the Churu Trailer Service team in Vadodara.",
  ],
  "/quote": [
    "Get a Transport Quote",
    "Request a quote for container transport in India. Tell us your route, cargo weight and pickup date.",
  ],
  "/contact": [
    "Contact Us",
    "Contact Churu Container Service by phone, WhatsApp or online enquiry for freight and fleet bookings.",
  ],
  "/admin": ["Owner dashboard", "Manage Churu Container Service."],
};
export const pickupService = "Pickup Containers for Packers & Movers";
export const pickupType = "Pickup Container – Bengaluru";
export const isBengaluru = (city: string) =>
  /^(bengaluru|bangalore)$/i.test(city.trim());
export const services = [
  [
    "32-Foot Container Transportation",
    "orange",
    "Move goods across India in our enclosed single-axle and multi-axle trucks. Book a vehicle for one load or regular dispatches.",
    "Interstate transport",
    "Dedicated fleet options",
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
export type Office = {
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
    contacts: [{ name: "", phone: "8269842004" }],
    email: "",
    published: true,
  },
  {
    city: "Bengaluru",
    state: "Karnataka",
    coordinates: "12.8659444,77.6774167",
    type: "Branch Office",
    address: "",
    contacts: [{ name: "", phone: "8233032004" }],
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
    "Churu Container Service provides dependable container transportation and fleet services across India. We specialize in 32-feet container vehicles and transportation contracts for businesses of all sizes.",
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
  dailyRoute: { first: "Bengaluru", second: "Ahmedabad", published: true },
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
      name: "32-Feet Container Truck",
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
