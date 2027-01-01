import { app } from "./site";
interface WorkerEnv {
  AUTH_MODE?: string;
  ADMIN_KEY_SHA256?: string;
  DB: {
    prepare: (sql: string) => {
      all: () => Promise<{ results: Record<string, unknown>[] }>;
      bind: (...args: unknown[]) => {
        all: () => Promise<{ results: Record<string, unknown>[] }>;
      };
    };
  };
  BUCKET: {
    put: (id: string, data: ArrayBuffer, options: object) => Promise<void>;
    get: (
      id: string,
    ) => Promise<{
      body: ReadableStream;
      httpMetadata?: { contentType?: string };
    } | null>;
  };
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
}
export default {
  async fetch(request: Request, env: WorkerEnv) {
    if (
      env.ASSETS &&
      /\.(js|css|woff2|webp|svg)$/.test(new URL(request.url).pathname)
    )
      return env.ASSETS.fetch(request);
    return app.fetch(request, {
      // Standalone sessions are bound to the random cookie and owner digest.
      // Only the Sites runtime supplies a trusted visitor identity.
      identity: env.AUTH_MODE === "owner-key"
        ? "cloudflare-owner"
        : request.headers.get("oai-authenticated-user-id") || "",
      digest: env.ADMIN_KEY_SHA256?.trim() || "",
      ip: request.headers.get("cf-connecting-ip") || "private",
      async query(sql, args = []) {
        const statement = env.DB.prepare(sql.replace(/\$(\d+)/g, "?$1"));
        return (await (args.length ? statement.bind(...args) : statement).all())
          .results;
      },
      async upload(id, buf, mime) {
        await env.BUCKET.put(id, buf, { httpMetadata: { contentType: mime } });
      },
      async image(id) {
        const file = await env.BUCKET.get(id);
        return file
          ? new Response(file.body, {
              headers: {
                "Content-Type":
                  file.httpMetadata?.contentType || "application/octet-stream",
              },
            })
          : new Response(null, { status: 404 });
      },
    });
  },
};
