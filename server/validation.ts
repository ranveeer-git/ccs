import { z } from "zod";
import { today, pickupType, isBengaluru, initial } from "../src/content";
const field = (max = 100, min = 1) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f]*$/);
const phone = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number.");
const email = z.union([z.literal(""), z.email().max(254)]);
const city = field(90, 2)
  .regex(/^[\p{L}\p{M}\d][\p{L}\p{M}\d .()’'&,-]*$/u)
  .regex(/\p{L}/u);
const contact = {
  name: field(100, 2).regex(/\p{L}/u),
  mobile: z
    .string()
    .transform((s) => s.replace(/[ ()-]/g, "").replace(/^\+91/, ""))
    .pipe(phone),
  email,
};
export const enquiry = z
  .discriminatedUnion("kind", [
    z.strictObject({
      ...contact,
      kind: z.literal("contact"),
      message: field(1500, 5),
    }),
    z.strictObject({
      ...contact,
      kind: z.literal("quote"),
      company: field(160, 0),
      pickup: city,
      destination: city,
      cargo: field(120, 2),
      container: field(120),
      weight: z
        .string()
        .regex(/^\d{1,6}(\.\d{1,2})?$/)
        .refine((s) => Number(s) > 0),
      date: z.iso
        .date()
        .refine((s) => s >= today(), "Select today or a future date."),
      requirements: field(1500, 0),
    }),
  ])
  .refine(
    (x) =>
      x.kind === "contact" ||
      (x.container === pickupType && isBengaluru(x.pickup)) ||
      x.pickup.toLowerCase() !== x.destination.toLowerCase(),
    { message: "Choose two different cities.", path: ["destination"] },
  )
  .refine(
    (x) =>
      x.kind === "contact" ||
      x.container !== pickupType ||
      isBengaluru(x.pickup),
    {
      message: "Enter Bengaluru or Bangalore for this pickup service.",
      path: ["pickup"],
    },
  );
const uploadedPhoto = z.string().regex(/^\/media\/[a-f0-9-]{36}$/);
const includedPhotos = new Set(initial.gallery.map((photo) => photo.src));
const coordinates = z
  .string()
  .trim()
  .max(50)
  .refine((value) => {
    if (!value) return true;
    if (!/^-?\d+(?:\.\d+)?,\s*-?\d+(?:\.\d+)?$/.test(value)) return false;
    const [latitude, longitude] = value.split(",").map(Number);
    return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  }, "Enter latitude and longitude in decimal degrees, separated by a comma.")
  .transform((value) => value.replace(/\s/g, ""));
export const company = z.strictObject({
  dailyRoutes: z
    .array(
      z
        .object({ first: city, second: city, published: z.boolean() })
        .refine(
          ({ first, second }) => first.toLowerCase() !== second.toLowerCase(),
          "Choose two different locations for daily service.",
        ),
    )
    .min(1)
    .max(10),
  gallery: z
    .array(
      z.strictObject({
        src: uploadedPhoto.or(
          z.string().refine((src) => includedPhotos.has(src)),
        ),
        thumb: uploadedPhoto.optional(),
        caption: field(160),
        width: z.number().int().positive().max(8192),
        height: z.number().int().positive().max(8192),
      }),
    )
    .max(250),
  name: field(),
  intro: field(450),
  about: field(1500),
  mission: field(650),
  vision: field(650),
  email,
  whatsapp: phone,
  people: z
    .array(z.object({ name: field(), phone }))
    .min(1)
    .max(20),
  offices: z
    .array(
      z.object({
        city,
        state: field(),
        type: field(),
        contacts: z.array(z.object({ name: field(100, 0), phone })).max(15),
        email,
        address: field(450, 0),
        coordinates: coordinates.optional(),
        published: z.boolean(),
      }),
    )
    .max(50),
  regions: z
    .array(z.object({ name: field(), cities: field(600) }))
    .min(1)
    .max(50),
  vehicles: z
    .array(
      z.object({
        name: field(),
        type: field(),
        length: field(),
        cargo: field(300),
        images: z
          .array(
            z
              .string()
              .regex(/^\/(images\/[a-z-]+\.webp|media\/[a-f0-9-]{36})$/),
          )
          .min(1)
          .max(16),
      }),
    )
    .min(1)
    .max(60),
});
