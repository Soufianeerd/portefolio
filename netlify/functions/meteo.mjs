/**
 * Météo du Living World : prévision MET Norway (licence CC BY 4.0, attribution affichée),
 * coordonnées arrondies au dixième (environ 10 km) et réponse partagée en cache 15 minutes :
 * aucune localisation individuelle stockée. En cas d'échec, l'information est masquée.
 * MET Norway exige un User-Agent identifiant le site (contact : variable METEO_CONTACT).
 */
const UA = `NAFIS-site/1.0 (+${process.env.METEO_CONTACT || "https://soufianeerd.netlify.app"})`;

export default async (request) => {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ error: "Coordonnées invalides" }, { status: 400 });
  }
  const q = `lat=${lat.toFixed(1)}&lon=${lon.toFixed(1)}`;
  try {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?${q}`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json();
    const now = d.properties?.timeseries?.[0];
    const body = {
      temperature: now?.data?.instant?.details?.air_temperature ?? null,
      symbol: now?.data?.next_1_hours?.summary?.symbol_code ?? now?.data?.next_6_hours?.summary?.symbol_code ?? null,
      kind: "forecast",
      at: now?.time ?? null,
      attribution: "Données météo : MET Norway (CC BY 4.0)",
    };
    return Response.json(body, {
      headers: {
        "Cache-Control": "public, max-age=900",
        "Netlify-CDN-Cache-Control": "public, durable, max-age=900, stale-while-revalidate=300",
      },
    });
  } catch {
    return Response.json({ error: "Météo indisponible" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
};

export const config = { path: "/api/meteo" };
