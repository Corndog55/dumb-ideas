# weather

Calm, hour-by-hour rain and wind for San Diego at `https://weather.almostcertian.com`.

- Forecast: [Open-Meteo](https://open-meteo.com/) (free, no key). Hourly rain amount and chance, wind, gusts, direction; 7 days plus the last 24 hours.
- Alerts: [National Weather Service](https://www.weather.gov/documentation/services-web-api) `alerts/active?point=` (free, no key; needs a User-Agent).
- `server.js` fetches both, trims the response, and caches it for 10 minutes per spot (rounded to about 1 km). It only answers for the San Diego area and the Santa Clarita Valley (for Valencia). If Open-Meteo is down, it serves the last good copy.
- `public/summary.js` turns the forecast into plain sentences (when rain starts and stops, totals, peak gusts). Wind words follow the Beaufort scale; rain words follow NWS intensity.
- Colors stay soft. Amber and red appear only for an actual NWS alert (amber for minor/moderate, muted red for severe/extreme).
- Pick a neighborhood or "My location". The choice is saved in the browser. `?place=lajolla` links straight to a spot.
