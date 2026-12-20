// Ville approximative du visiteur (fournie par Netlify à partir de l'IP, rien n'est stocké)
// + météo actuelle (Open-Meteo, sans clé, appelée côté serveur : l'IP du visiteur ne lui est pas transmise).
const WMO = {
  0: "Ciel dégagé", 1: "Plutôt dégagé", 2: "Partiellement nuageux", 3: "Couvert",
  45: "Brouillard", 48: "Brouillard givrant", 51: "Bruine légère", 53: "Bruine", 55: "Bruine forte",
  56: "Bruine verglaçante", 57: "Bruine verglaçante", 61: "Pluie faible", 63: "Pluie", 65: "Forte pluie",
  66: "Pluie verglaçante", 67: "Pluie verglaçante", 71: "Neige faible", 73: "Neige", 75: "Forte neige",
  77: "Grains de neige", 80: "Averses", 81: "Averses", 82: "Fortes averses", 85: "Averses de neige",
  86: "Averses de neige", 95: "Orage", 96: "Orage et grêle", 99: "Orage et grêle"
};

// Petit cache en mémoire (par instance) : limite les appels au service météo.
const CACHE = new Map();
const TTL = 15 * 60 * 1000;

export default async (request, context) => {
  const url = new URL(request.url);
  const geo = context.geo || {};
  let lat = parseFloat(url.searchParams.get("lat"));
  let lon = parseFloat(url.searchParams.get("lon"));
  const fromQuery = Number.isFinite(lat) && Number.isFinite(lon);
  if (!fromQuery) {
    lat = geo.latitude;
    lon = geo.longitude;
  }
  const body = {
    city: fromQuery ? null : (geo.city || null),
    country: fromQuery ? null : (geo.country && geo.country.code) || null,
    lat: Number.isFinite(lat) ? lat : null,
    lon: Number.isFinite(lon) ? lon : null,
    timezone: geo.timezone || null,
    weather: null
  };
  if (body.lat !== null && body.lon !== null) {
    const key = body.lat.toFixed(1) + "," + body.lon.toFixed(1);
    const hit = CACHE.get(key);
    if (hit && Date.now() - hit.at < TTL) {
      body.timezone = hit.timezone || body.timezone;
      body.weather = hit.weather;
    } else try {
      const api = "https://api.open-meteo.com/v1/forecast?latitude=" + body.lat.toFixed(2) +
        "&longitude=" + body.lon.toFixed(2) + "&current=temperature_2m,weather_code,is_day&timezone=auto";
      const r = await fetch(api, { signal: AbortSignal.timeout(2500) });
      if (r.ok) {
        const j = await r.json();
        const c = j.current || {};
        body.timezone = j.timezone || body.timezone;
        body.weather = {
          temperature: Math.round(c.temperature_2m),
          code: c.weather_code,
          label: WMO[c.weather_code] || "",
          isDay: c.is_day === 1
        };
        CACHE.set(key, { at: Date.now(), timezone: body.timezone, weather: body.weather });
        if (CACHE.size > 500) CACHE.delete(CACHE.keys().next().value);
      }
    } catch (_e) {
      // Météo indisponible : la page affiche simplement la ville, la date et l'heure.
    }
  }
  return new Response(JSON.stringify(body), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "private, max-age=600",
      "x-robots-tag": "noindex"
    }
  });
};

export const config = { path: "/api/geo" };
