import { createFileRoute } from "@tanstack/react-router";
import { isCatalogMediaPath } from "@/store/lib/media-path";

const SIGN_SECONDS = 60 * 60 * 24 * 7;
const CACHE_MS = 1000 * 60 * 60 * 24 * 5;
const cache = new Map<string, { url: string; until: number }>();

/** Redirects catalog image paths to a short-lived signed URL of the private store-media bucket. */
export const Route = createFileRoute("/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = decodeURIComponent(params._splat ?? "");
        if (!isCatalogMediaPath(path)) return new Response("Not found", { status: 404 });
        const hit = cache.get(path);
        let target = hit && hit.until > Date.now() ? hit.url : "";
        if (!target) {
          const base = process.env["SUPABASE_URL"];
          const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
          if (!base || !key) return new Response("Unavailable", { status: 503 });
          const res = await fetch(`${base}/storage/v1/object/sign/store-media/${path.split("/").map(encodeURIComponent).join("/")}`, {
            method: "POST",
            headers: { apikey: key, "Content-Type": "application/json" },
            body: JSON.stringify({ expiresIn: SIGN_SECONDS }),
          });
          if (!res.ok) return new Response("Not found", { status: 404 });
          const body = (await res.json()) as { signedURL?: string };
          if (!body.signedURL) return new Response("Not found", { status: 404 });
          target = `${base}/storage/v1${body.signedURL}`;
          if (cache.size > 5000) cache.clear();
          cache.set(path, { url: target, until: Date.now() + CACHE_MS });
        }
        return new Response(null, { status: 302, headers: { Location: target, "Cache-Control": "public, max-age=86400" } });
      },
    },
  },
});
