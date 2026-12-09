# City Weather API

An Express service that takes a city name, finds its coordinates and gets the current weather and a 3-day forecast from Open-Meteo. It can compare 2 to 5 cities at once, keeps going when one city fails, gives up on Open-Meteo after a set time, and caches answers in memory so the same city doesn't need another call.

## Run it

Needs Node 24.

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows Command Prompt use `copy .env.example .env`. The server runs at http://localhost:4000. `npm start` runs it without the file watcher. The defaults work without a `.env` file too.

## Environment variables

| Variable | Default | What it controls |
|---|---|---|
| PORT | 4000 | The port the server listens on |
| GEOCODING_URL | https://geocoding-api.open-meteo.com/v1 | Base URL of the geocoding API |
| FORECAST_URL | https://api.open-meteo.com/v1 | Base URL of the forecast API |
| UPSTREAM_TIMEOUT_MS | 5000 | How long to wait for each Open-Meteo request |
| CACHE_TTL_SECONDS | 600 | How long a cached answer stays valid |

## Endpoints

### GET /api/weather?city=Toronto

Current weather and a 3-day forecast for one city.

```bash
curl "http://localhost:4000/api/weather?city=Toronto"
```

Responds 200 with `{ "data": <weather summary>, "attribution": "..." }`. The summary has `location` (name, region, country, latitude, longitude, timezone), `current` (time, temperatureC, feelsLikeC, humidityPercent, windKmh, weatherCode, conditions), `daily` (3 days with date, minC, maxC, precipitationChancePercent, weatherCode, conditions), `fetchedAt` and `cached`. A missing or bad city is a 400, a city that doesn't exist is a 404, and Open-Meteo problems are a 502 or 504.

### GET /api/compare?cities=Toronto,Vancouver,Halifax

The same lookup for 2 to 5 cities at once.

```bash
curl "http://localhost:4000/api/compare?cities=Toronto,Vancouver,Halifax"
```

Responds 200 with `{ "data": { "cities": [...], "summary": {...} }, "attribution": "..." }`, even when some cities fail. Each city is either `{ "city", "ok": true, "weather" }` or `{ "city", "ok": false, "error": { "status", "message" } }`. The summary has `succeeded`, `failed`, `warmest` and `coldest`. A bad list (missing, empty names, under 2 or over 5 cities, a name that isn't 2 to 60 characters, or the same city twice) is a 400.

### GET /api/cache/stats

```bash
curl "http://localhost:4000/api/cache/stats"
```

Responds 200 with `{ "data": { "entries", "hits", "misses", "ttlSeconds" } }`. Every city lookup counts as one hit or one miss, and entries only counts answers that haven't expired.

## Testing

Run these in order on a freshly started server. On Windows, run them in Git Bash.

```bash
# Weather for a city: 200
curl -i "http://localhost:4000/api/weather?city=Toronto"

# The same city again: 200, with "cached": true
curl -i "http://localhost:4000/api/weather?city=toronto"

# Weather without a city: 400
curl -i "http://localhost:4000/api/weather"

# Weather for a city that doesn't exist: 404
curl -i "http://localhost:4000/api/weather?city=Qwertyville"

# Compare three cities: 200
curl -i "http://localhost:4000/api/compare?cities=Vancouver,Halifax,Montreal"

# Compare with one city that doesn't exist: 200, that city has "ok": false and status 404
curl -i "http://localhost:4000/api/compare?cities=Vancouver,Qwertyville"

# Compare too many cities: 400
curl -i "http://localhost:4000/api/compare?cities=Toronto,Ottawa,Calgary,Regina,Winnipeg,Halifax"

# Compare with a repeated city: 400
curl -i "http://localhost:4000/api/compare?cities=Toronto,Halifax,toronto"

# Cache stats: 200 with 4 entries, 2 hits and 6 misses
curl -i "http://localhost:4000/api/cache/stats"

# Unknown route: 404
curl -i "http://localhost:4000/api/nothing"
```

## Data source

Weather data by [Open-Meteo.com](https://open-meteo.com/). Open-Meteo is free for non-commercial use and needs no API key.

## AI use

TODO (you): each AI tool you used and what for, or "No AI tools used."
