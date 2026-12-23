// San Diego weather: static page plus one JSON endpoint that combines
// Open-Meteo (hourly forecast) and the National Weather Service (official alerts).
// Both are free and need no key. Results are cached for 10 minutes per spot.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PUBLIC = join(import.meta.dirname, "public");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
};

// Only the areas on the place list, so this can't be used as an open proxy.
const BOXES = [
  { latMin: 32.4, latMax: 33.6, lonMin: -117.7, lonMax: -116.0 }, // greater San Diego
  { latMin: 34.3, latMax: 34.55, lonMin: -118.75, lonMax: -118.4 }, // Santa Clarita Valley (Valencia)
];
const allowed = (lat, lon) => BOXES.some((b) => lat >= b.latMin && lat <= b.latMax && lon >= b.lonMin && lon <= b.lonMax);
const TTL = 10 * 60 * 1000;
const NWS_HEADERS = {
  "user-agent": "(almostcertian.com weather page, github.com/Corndog55/dumb-ideas)",
  accept: "application/geo+json",
};
const cache = new Map(); // "lat,lon" -> { at, data }

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res.json();
}

async function forecast(lat, lon) {
  const q = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: "America/Los_Angeles", timeformat: "unixtime",
    temperature_unit: "fahrenheit", wind_speed_unit: "mph", precipitation_unit: "inch",
    past_days: "1", forecast_days: "7",
    current: "temperature_2m,weather_code,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day",
    hourly: "temperature_2m,weather_code,precipitation,precipitation_probability,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,wind_direction_10m_dominant,sunrise,sunset",
  });
  const r = await getJson(`https://api.open-meteo.com/v1/forecast?${q}`);
  const h = r.hourly, d = r.daily, c = r.current;
  return {
    current: {
      t: c.time * 1000, temp: c.temperature_2m, code: c.weather_code, rain: c.precipitation,
      wind: c.wind_speed_10m, gust: c.wind_gusts_10m, dir: c.wind_direction_10m, day: c.is_day === 1,
    },
    hourly: h.time.map((t, i) => ({
      t: t * 1000, temp: h.temperature_2m[i], code: h.weather_code[i], rain: h.precipitation[i] ?? 0,
      chance: h.precipitation_probability[i] ?? 0, wind: h.wind_speed_10m[i], gust: h.wind_gusts_10m[i],
      dir: h.wind_direction_10m[i], day: h.is_day[i] === 1,
    })),
    daily: d.time.map((t, i) => ({
      t: t * 1000, code: d.weather_code[i], hi: d.temperature_2m_max[i], lo: d.temperature_2m_min[i],
      rain: d.precipitation_sum[i] ?? 0, chance: d.precipitation_probability_max[i] ?? 0,
      gust: d.wind_gusts_10m_max[i], dir: d.wind_direction_10m_dominant[i],
      sunrise: d.sunrise[i] * 1000, sunset: d.sunset[i] * 1000,
    })),
  };
}

async function alerts(lat, lon) {
  const r = await getJson(`https://api.weather.gov/alerts/active?point=${lat},${lon}`, NWS_HEADERS);
  return (r.features || []).map(({ properties: p }) => ({
    event: p.event, severity: p.severity, urgency: p.urgency, headline: p.headline,
    description: p.description, instruction: p.instruction,
    onset: p.onset || p.effective, ends: p.ends || p.expires, area: p.areaDesc,
  }));
}

async function weather(lat, lon) {
  const key = `${lat},${lon}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  const [f, a] = await Promise.allSettled([forecast(lat, lon), alerts(lat, lon)]);
  if (f.status === "rejected") {
    console.error("forecast:", f.reason?.message);
    if (hit) return { ...hit.data, stale: true }; // old data beats no data
    throw f.reason;
  }
  if (a.status === "rejected") console.error("alerts:", a.reason?.message);
  // alerts: null means "couldn't check", [] means "none".
  const data = { fetched: Date.now(), ...f.value, alerts: a.status === "fulfilled" ? a.value : (hit?.data.alerts ?? null) };
  cache.set(key, { at: Date.now(), data });
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return data;
}

function send(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(obj));
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/health") return send(res, 200, { ok: true });
  if (url.pathname === "/api/weather") {
    // Round to about 1 km so nearby requests share a cache entry.
    const lat = Math.round(Number(url.searchParams.get("lat")) * 100) / 100;
    const lon = Math.round(Number(url.searchParams.get("lon")) * 100) / 100;
    if (!allowed(lat, lon)) {
      return send(res, 400, { error: "That spot is outside the areas this page covers." });
    }
    try {
      return send(res, 200, await weather(lat, lon));
    } catch (e) {
      return send(res, 502, { error: "The forecast service didn't answer. Trying again shortly." });
    }
  }
  const rel = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
  try {
    const body = await readFile(join(PUBLIC, rel));
    res.writeHead(200, { "content-type": TYPES[extname(rel)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(3000, () => console.log("listening on 3000"));
