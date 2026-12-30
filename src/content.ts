export const nav = {
  "/": "Home",
  "/about": "About Us",
  "/services": "Services",
  "/fleet": "Our Fleet",
  "/network": "Network",
  "/offices": "Offices",
  "/contact": "Contact",
};
export const pages: Record<string, [string, string]> = {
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
    "Explore container transportation, interstate freight, dedicated fleets, commission agency and transport contracts across India.",
  ],
  "/fleet": [
    "Our Fleet",
    "Compare 32-foot single and multi-axle container trucks and enquire about a dedicated vehicle for your cargo.",
  ],
  "/network": [
    "Service Network",
    "Check pickup and destination options across Madhya Pradesh, Gujarat, Delhi NCR, Karnataka and other regions in India.",
  ],
  "/offices": [
    "Our Offices",
    "Find Churu Container Service in Mandideep, Indore and Bengaluru. Call our team or get directions.",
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
export const services = [
  [
    "Container Transportation",
    "orange",
    "Move packaged goods in an enclosed truck from pickup to delivery.",
    "Covered cargo space",
    "Point-to-point transport",
  ],
  [
    "Fleet Transportation",
    "fleet",
    "Plan vehicle availability around your dispatch schedule directly with a fleet owner.",
    "Scheduled dispatches",
    "Dedicated vehicle options",
  ],
  [
    "Transport Contract Services",
    "contract",
    "Agree on routes, shipment frequency and vehicle requirements for recurring loads.",
    "Repeat routes",
    "Agreed service terms",
  ],
  [
    "32-Feet Container Services",
    "blue",
    "Use a 32-foot enclosed vehicle for bulky or high-volume consignments.",
    "Room for bulky goods",
    "Choice of axle configuration",
  ],
  [
    "Interstate Freight Transportation",
    "highway",
    "Coordinate pickup and delivery across state borders with a single transport contact.",
    "Interstate coordination",
    "City-to-city bookings",
  ],
  [
    "Commission Agency Services",
    "contract",
    "Ask CCS to arrange a suitable carrier when a route needs additional transport capacity.",
    "Carrier coordination",
    "Flexible sourcing",
  ],
  [
    "Single and Multi-Axle Container Services",
    "fleet",
    "Share your load dimensions and weight so the team can recommend a vehicle configuration.",
    "Load-based selection",
    "32-foot options",
  ],
];
export const statuses = [
  "New",
  "Contacted",
  "Quoted",
  "Booked",
  "Closed",
] as const;
export const initial = {
  name: "Churu Container Service",
  intro:
    "Churu Container Service provides dependable container transportation and fleet services across India. We specialize in 32-feet container vehicles and transportation contracts for businesses of all sizes.",
  about:
    "Based in Mandideep, Madhya Pradesh, Churu Container Service owns and operates container trucks for businesses across India. Our team also arranges transport contracts and works as a commission agent to match freight with available vehicles.",
  mission:
    "To make every container booking straightforward, from choosing the right vehicle to coordinating pickup and delivery.",
  vision:
    "To be a dependable transport partner for businesses moving goods between India’s industrial centres and growing markets.",
  email: "",
  whatsapp: "8269302004",
  people: [
    { name: "Ashok Kumar", phone: "8269302004" },
    { name: "Ashok Kumar", phone: "9079839517" },
    { name: "Mangilal Swami", phone: "8962932004" },
  ],
  offices: [
    {
      city: "Mandideep",
      state: "Madhya Pradesh",
      type: "Head Office",
      phone: "8962932004",
      address: "",
      published: true,
    },
    {
      city: "Indore",
      state: "Madhya Pradesh",
      type: "Branch Office",
      phone: "",
      address: "",
      published: true,
    },
    {
      city: "Bengaluru",
      state: "Karnataka",
      type: "Branch Office",
      phone: "",
      address: "",
      published: true,
    },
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
