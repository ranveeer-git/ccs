# Churu Container Service

React, TypeScript, Vite, Tailwind CSS and Framer Motion. A Hono server renders pages on the server and exposes same-origin JSON endpoints. The Node application uses PostgreSQL. A separate Cloudflare Worker entry point supports the private Sites deployment with D1 and R2.

## Run locally

Use Node 24 and pnpm 11.25.0 from this directory.

```powershell
pnpm install --frozen-lockfile
pnpm run admin:setup
pnpm run build
pnpm start
```

Skip setup when `.data/owner-key.txt` exists. This workspace has already been provisioned. The default URL is http://127.0.0.1:4173 and the dashboard is at /admin. After source changes, rebuild and restart. Run `pnpm test` for isolated integration checks with an in-memory PostgreSQL database.

## Owner access

To update /gallery, open /admin, sign in, select Gallery and choose one or more JPEG, PNG or WebP photos up to 25 MB each. Edit the captions and use the order controls, then choose Save Changes. The first three photos appear on the homepage. Removal unlists a photo without erasing its underlying file. Only upload photos suitable for public viewing. The browser resizes new uploads and strips metadata before transfer.

Keep the high-entropy key in `.data/owner-key.txt` private. The server checks its SHA-256 digest, rate limits sign-in, and stores expiring sessions with HTTP-only, same-site cookies. Hosted admin access also requires a signed-in Sites identity. Every protected request checks server-side authorization. Sign out when finished. Never include .data or .env when sharing the project.

For a new random local key, move both owner-key.txt and owner-digest out of .data into secure storage, run `pnpm run admin:setup` and restart Node. A custom key can use just .data/owner-digest. Node also accepts ADMIN_KEY_SHA256, which takes precedence over the local file. Changing the digest invalidates existing sessions.

## Before going public

- Confirm that Ashok Kumar’s first number accepts WhatsApp. Contact and quotation requests save directly to the dashboard. The Company email is used for head office enquiries and optional email drafts after submission. No automated mail is sent.
- Under Offices, manage contacts, addresses and map pins. Indore and Bengaluru use the owner-supplied coordinates. Enter decimal latitude and longitude separated by a comma to set a pin. Clear the field to use the address for directions.
- Replace illustrative photos in Fleet with actual vehicle photos. Upload a JPEG, PNG or WebP under 4 MB, set its cover position, then save. Removing a photo from a gallery does not delete its backing file. Uploaded images are served by URL, so only upload public marketing material.
- Check the sample city suggestions, map boundaries, cargo descriptions and wording with CCS. Region names are matched to map labels. Other routes are enquiries, never live tracking. The indicative map is adapted from MapSVG via @svg-maps/india under CC BY 4.0 and credited on /network. See ASSETS.md for the artwork prompts and provenance.

## Hosting and storage

Use DATABASE_URL for a PostgreSQL server. When omitted, the Node app uses embedded PostgreSQL through PGlite in .data/postgres for a single local instance. On startup it applies the idempotent schema in drizzle/0000_ccs.sql. Node uploads live in .data/images. Use persistent volumes, protected backups, TLS, restricted database credentials and a retention policy before accepting real customer data. Configure HOST and PORT as needed. Use a TLS-terminating proxy that preserves the original host and protocol and rate limits clients individually.

The Sites Worker deploys dist/server/index.js plus dist/client, with DB and BUCKET bindings and the SQL migration. Its database, uploads and sessions are separate from Node. Set the Sites production secret ADMIN_KEY_SHA256 to the lowercase SHA-256 hex digest of the exact owner key (without a trailing newline). Redeploy after changing it. Hosted owner login is disabled if this secret is absent. Never commit the key or its digest.

## Source guide

- src/content.ts holds default public data and page headings. Owner edits override defaults through the database.
- src/App.tsx, ui.tsx, Network.tsx, Enquiry.tsx and Admin.tsx contain the routes and reusable components.
- server/site.tsx handles server rendering, redirects and robots rules. server/seo.tsx builds canonical links, metadata, structured data and the image sitemap from public records. server/api.ts and validation.ts handle authorization, storage and input constraints.
- server/node.ts and server/worker.ts adapt the same application to each runtime.
