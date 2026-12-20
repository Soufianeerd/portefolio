// Relais d'image : sert la photo de ville depuis upload.wikimedia.org via notre domaine,
// pour que le navigateur du visiteur ne contacte pas de service tiers. Seul ce domaine est accepté.
export default async (request) => {
  const src = new URL(request.url).searchParams.get("src") || "";
  let target;
  try { target = new URL(src); } catch (_e) { return new Response("Bad request", { status: 400 }); }
  if (target.protocol !== "https:" || target.hostname !== "upload.wikimedia.org") return new Response("Forbidden", { status: 403 });
  const r = await fetch(target.href, { headers: { "User-Agent": "SiteVitrine/1.0 (https://soufianeerd.netlify.app/)" } });
  if (!r.ok || !/^image\/(jpeg|webp|png)/.test(r.headers.get("content-type") || "")) return new Response("Not found", { status: 404 });
  return new Response(r.body, {
    headers: { "content-type": r.headers.get("content-type"), "cache-control": "public, max-age=604800, immutable", "x-content-type-options": "nosniff" }
  });
};

export const config = { path: "/api/geo/photo", cache: "manual" };
