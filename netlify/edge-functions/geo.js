// Ouverture du site : ville approximative du visiteur (fournie par Netlify à partir de l'IP, rien n'est stocké),
// météo actuelle (Open-Meteo) et photo de la ville (Wikipédia / Wikimedia Commons) cherchées côté serveur :
// le navigateur du visiteur ne contacte aucun service tiers.
const WMO = {
  0: "ciel dégagé", 1: "plutôt dégagé", 2: "partiellement nuageux", 3: "couvert", 45: "brouillard", 48: "brouillard givrant",
  51: "bruine", 53: "bruine", 55: "bruine", 56: "bruine verglaçante", 57: "bruine verglaçante", 61: "pluie faible", 63: "pluie",
  65: "forte pluie", 66: "pluie verglaçante", 67: "pluie verglaçante", 71: "neige faible", 73: "neige", 75: "forte neige",
  77: "grains de neige", 80: "averses", 81: "averses", 82: "fortes averses", 85: "averses de neige", 86: "averses de neige",
  95: "orage", 96: "orage et grêle", 99: "orage et grêle"
};
const UA = { "User-Agent": "SiteVitrine/1.0 (https://soufianeerd.netlify.app/)" };
const CACHE = new Map();
const TTL = 15 * 60 * 1000;
const cached = async (key, fn) => {
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const value = await fn();
  CACHE.set(key, { at: Date.now(), value });
  if (CACHE.size > 800) CACHE.delete(CACHE.keys().next().value);
  return value;
};

async function geocode(name) {
  const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&name=" + encodeURIComponent(name), { signal: AbortSignal.timeout(2500) });
  if (!r.ok) return null;
  const j = await r.json();
  const g = j.results && j.results[0];
  return g ? { city: g.name, country: g.country_code, lat: g.latitude, lon: g.longitude, timezone: g.timezone } : null;
}

async function weather(lat, lon) {
  const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(2) + "&longitude=" + lon.toFixed(2) +
    "&current=temperature_2m,weather_code,is_day&timezone=auto", { signal: AbortSignal.timeout(2500) });
  if (!r.ok) return null;
  const j = await r.json();
  const c = j.current || {};
  return { timezone: j.timezone, weather: { temperature: Math.round(c.temperature_2m), code: c.weather_code, label: WMO[c.weather_code] || "", isDay: c.is_day === 1 } };
}

// Photo de la ville : image principale de l'article Wikipédia (photo JPEG en paysage, pas de carte ni de blason).
async function cityPhoto(city) {
  for (const lang of ["fr", "en"]) {
    try {
      const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`, { headers: UA, signal: AbortSignal.timeout(2500) });
      if (!r.ok) continue;
      const j = await r.json();
      const img = j.originalimage || j.thumbnail;
      if (!img || !/\.jpe?g$/i.test(img.source) || img.width < 900 || img.width < img.height) continue;
      if (/(blason|coat_of_arms|flag|drapeau|map|carte|locator|logo)/i.test(img.source)) continue;
      let src = img.source;
      const m = src.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w)\/(\w\w)\/([^/]+)$/);
      if (m && img.width > 1600) src = `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/1600px-${m[3]}`;
      return "/api/geo/photo?src=" + encodeURIComponent(src);
    } catch (_e) { /* langue suivante */ }
  }
  return null;
}

export default async (request, context) => {
  const url = new URL(request.url);
  const forced = (url.searchParams.get("ville") || "").trim().slice(0, 80);
  const geo = context.geo || {};
  let place = null;
  try {
    place = forced
      ? await cached("g:" + forced.toLowerCase(), () => geocode(forced))
      : { city: geo.city || null, country: geo.country && geo.country.code, lat: geo.latitude, lon: geo.longitude, timezone: geo.timezone };
  } catch (_e) { place = null; }
  const body = { city: null, country: null, lat: null, lon: null, timezone: null, weather: null, photo: null, photoCredit: null };
  if (place) Object.assign(body, { city: place.city || null, country: place.country || null, lat: Number.isFinite(place.lat) ? place.lat : null, lon: Number.isFinite(place.lon) ? place.lon : null, timezone: place.timezone || null });
  const jobs = [];
  if (body.lat !== null && body.lon !== null) {
    jobs.push(cached("w:" + body.lat.toFixed(1) + "," + body.lon.toFixed(1), () => weather(body.lat, body.lon))
      .then((w) => { if (w) { body.timezone = w.timezone || body.timezone; body.weather = w.weather; } }).catch(() => {}));
  }
  if (body.city) {
    jobs.push(cached("p:" + body.city.toLowerCase(), () => cityPhoto(body.city))
      .then((p) => { if (p) { body.photo = p; body.photoCredit = "Wikimedia Commons"; } }).catch(() => {}));
  }
  await Promise.all(jobs);
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, max-age=600", "x-robots-tag": "noindex" }
  });
};

export const config = { path: "/api/geo" };
