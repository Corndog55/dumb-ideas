// Plain-language summary of the forecast. Pure functions, no DOM, so they can be tested in Node.
export const TZ = "America/Los_Angeles";
const HOUR = 3600 * 1000;

const fmt = (opts) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...opts });
const hourFmt = fmt({ hour: "numeric" });
const dayKeyFmt = fmt({ year: "numeric", month: "2-digit", day: "2-digit" });
const weekdayFmt = fmt({ weekday: "long" });
const localHourFmt = fmt({ hour: "numeric", hourCycle: "h23" });

export const hourLabel = (t) => hourFmt.format(t).replace(" ", " "); // "3 PM"
export const dayKey = (t) => dayKeyFmt.format(t);
const localHour = (t) => Number(localHourFmt.format(t)) % 24;

// "today", "tonight", "tomorrow morning", "Thursday afternoon"
export function when(t, now) {
  const h = localHour(t);
  const part = h < 5 ? "overnight" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night";
  const days = dayDiff(now, t);
  if (days === 0) return h >= 18 || h < 5 ? (h < 5 && localHour(now) < 5 ? "overnight" : "tonight") : `this ${part}`;
  if (days === 1) return part === "night" ? "tomorrow night" : part === "overnight" ? "tonight" : `tomorrow ${part}`;
  return `${weekdayFmt.format(t)} ${part}`;
}

function dayDiff(a, b) {
  const ymd = (t) => { const [m, d, y] = dayKey(t).split("/").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((ymd(b) - ymd(a)) / (24 * HOUR));
}

export const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
const COMPASS_WORDS = { N: "north", NE: "northeast", E: "east", SE: "southeast", S: "south", SW: "southwest", W: "west", NW: "northwest" };
export const compass = (deg) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
const fromWord = (deg) => COMPASS_WORDS[["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round((((deg % 360) + 360) % 360) / 45) % 8]];

// Rain per hour, in inches. Based on NWS intensity guidance.
export function rainWord(inPerHr) {
  if (inPerHr < 0.01) return "drizzle";
  if (inPerHr < 0.1) return "light";
  if (inPerHr < 0.3) return "moderate";
  return "heavy";
}

// Wind levels by gust speed (mph), with what you'd notice. Based on the Beaufort scale.
export const WIND_LEVELS = [
  { max: 19, word: "Light winds", note: "Leaves rustle. Nothing to do." },
  { max: 30, word: "Breezy", note: "Small branches sway. Normal for a passing storm." },
  { max: 45, word: "Windy", note: "Twigs and small branches can come down. Bring in light patio items." },
  { max: 57, word: "Strong gusts", note: "Larger branches can break. Secure anything loose outside." },
  { max: Infinity, word: "Damaging gusts", note: "Trees and power lines can come down. Follow any NWS alert." },
];
export const windLevel = (gust) => WIND_LEVELS.find((l) => gust <= l.max);

const wet = (h) => h.rain >= 0.01 || h.chance >= 60;
const inches = (x) => (x < 0.05 ? "under 0.1 in" : `about ${x < 0.95 ? x.toFixed(1).replace(/^0/, "") : x.toFixed(1)} in`);

// Contiguous wet hours, allowing 2-hour dry gaps inside one spell.
export function rainSpells(hours) {
  const spells = [];
  let cur = null, gap = 0;
  for (const h of hours) {
    if (wet(h)) {
      if (cur && gap <= 2) cur.hours.push(...cur.pending, h);
      else spells.push((cur = { hours: [h] }));
      cur.pending = [];
      gap = 0;
    } else if (cur) {
      gap++;
      cur.pending.push(h);
    }
  }
  return spells.map(({ hours: hs }) => {
    const peak = hs.reduce((a, b) => (b.rain > a.rain ? b : a));
    return {
      start: hs[0].t, end: hs[hs.length - 1].t + HOUR, peak,
      total: hs.reduce((s, h) => s + h.rain, 0),
      chance: Math.max(...hs.map((h) => h.chance)),
    };
  });
}

// Returns { tone, headline, rain: [sentences], wind: [sentences], level }.
// tone is "calm" | "wet" | "stormy"; it picks soft colors only.
export function summarize(data, now = Date.now()) {
  const thisHour = Math.floor(now / HOUR) * HOUR;
  const next48 = data.hourly.filter((h) => h.t >= thisHour && h.t < thisHour + 48 * HOUR);
  const past24 = data.hourly.filter((h) => h.t < thisHour && h.t >= thisHour - 24 * HOUR);
  const fell = past24.reduce((s, h) => s + h.rain, 0);
  const spells = rainSpells(next48);
  const rain = [];
  let headline;

  const rainingNow = data.current.rain > 0 || (next48[0] && next48[0].rain >= 0.01);
  if (spells.length && rainingNow && spells[0].start <= thisHour + HOUR) {
    const s = spells[0];
    const ends = s.end >= thisHour + 48 * HOUR ? "It keeps going for the next two days." : `It should ease up around ${hourLabel(s.end)}${dayDiff(now, s.end) ? ` ${when(s.end, now)}` : ""}.`;
    headline = `Raining now. ${ends}`;
    if (s.total >= 0.01) rain.push(`Rain from here on: ${inches(s.total)}.`);
    if (s.peak.rain >= 0.1 && s.peak.t > thisHour) rain.push(`Heaviest around ${hourLabel(s.peak.t)} (${rainWord(s.peak.rain)}).`);
  } else if (spells.length) {
    const s = spells[0];
    const dur = Math.round((s.end - s.start) / HOUR);
    headline = `Rain likely ${when(s.start, now)}, starting around ${hourLabel(s.start)}.`;
    rain.push(`It should last about ${dur} hour${dur === 1 ? "" : "s"}, until around ${hourLabel(s.end)}${dayDiff(s.start, s.end) ? ` ${when(s.end, now)}` : ""}.`);
    rain.push(s.total >= 0.01 ? `Total: ${inches(s.total)}${s.peak.rain >= 0.1 ? `, heaviest around ${hourLabel(s.peak.t)} (${rainWord(s.peak.rain)})` : ""}.` : "Mostly drizzle; little to measure.");
  } else {
    const later = data.daily.find((d) => d.t >= thisHour + 24 * HOUR && dayDiff(now, d.t) >= 2 && d.chance >= 40);
    headline = later
      ? `Dry for the next two days. Next chance of rain: ${weekdayFmt.format(later.t)} (${later.chance}%).`
      : "Dry. No rain in the forecast this week.";
  }
  for (const s of spells.slice(1, 3)) {
    rain.push(`More rain ${when(s.start, now)}, around ${hourLabel(s.start)} to ${hourLabel(s.end)}.`);
  }
  if (fell >= 0.01) rain.push(`In the last 24 hours: ${fell < 0.05 ? "a trace" : `${fell.toFixed(2).replace(/^0/, "")} in`} of rain.`);

  // Wind: strongest gust in the next 24 hours.
  const next24 = next48.slice(0, 24);
  const peak = next24.reduce((a, b) => (b.gust > a.gust ? b : a), next24[0] || data.current);
  const level = windLevel(peak.gust);
  const wind = [];
  if (peak.gust < 20) {
    wind.push(`Light winds, gusts under 20 mph for the next day.`);
  } else {
    const at = peak.t <= thisHour ? "right now" : `around ${hourLabel(peak.t)} ${when(peak.t, now)}`;
    wind.push(`Gusts up to ${Math.round(peak.gust)} mph ${at}, from the ${fromWord(peak.dir)}.`);
    const calmer = next24.find((h) => h.t > peak.t && h.gust < 20);
    if (calmer) wind.push(`Calmer by ${hourLabel(calmer.t)}${dayDiff(peak.t, calmer.t) ? ` ${when(calmer.t, now)}` : ""}.`);
  }
  wind.push(level.note);

  const maxRate = Math.max(0, ...next48.slice(0, 24).map((h) => h.rain));
  const tone = peak.gust > 45 || maxRate >= 0.3 ? "stormy" : spells.length && spells[0].start < thisHour + 24 * HOUR ? "wet" : "calm";
  return { tone, headline, rain, wind, level, peak, spells };
}

// WMO weather codes, as Open-Meteo returns them.
export function sky(code, day = true) {
  if (code === 0) return day ? ["☀️", "Clear"] : ["🌙", "Clear"];
  if (code <= 2) return day ? ["🌤️", "Partly cloudy"] : ["☁️", "Partly cloudy"];
  if (code === 3) return ["☁️", "Cloudy"];
  if (code <= 48) return ["🌫️", "Fog"];
  if (code <= 57) return ["🌦️", "Drizzle"];
  if (code <= 67) return ["🌧️", code >= 65 ? "Heavy rain" : code >= 63 ? "Rain" : "Light rain"];
  if (code <= 77) return ["🌨️", "Snow"];
  if (code <= 82) return ["🌦️", code >= 81 ? "Showers" : "Light showers"];
  if (code <= 86) return ["🌨️", "Snow showers"];
  return ["⛈️", "Thunderstorms"];
}
