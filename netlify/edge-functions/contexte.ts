/**
 * Contexte approximatif du visiteur pour le Living World : ville, pays, fuseau et
 * coordonnées arrondies fournis par la géolocalisation IP de Netlify.
 * Aucun GPS, aucun stockage, aucun journal applicatif ; réponse privée non mise en cache.
 */
import type { Config, Context } from "@netlify/edge-functions";

const slug = (v: string) =>
  v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default async (_request: Request, context: Context) => {
  const g = context.geo ?? {};
  const round = (n?: number) => (typeof n === "number" ? Math.round(n * 10) / 10 : null);
  const body = {
    city: g.city ?? null,
    cityId: g.city ? slug(`${g.city}-${g.country?.code ?? ""}`) : null,
    country: g.country?.code ?? null,
    timezone: g.timezone ?? null,
    lat: round(g.latitude),
    lon: round(g.longitude),
  };
  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store" },
  });
};

export const config: Config = { path: "/api/contexte" };
