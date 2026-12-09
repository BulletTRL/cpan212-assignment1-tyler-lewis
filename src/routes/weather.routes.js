import { Router } from 'express';
import { getCityWeather } from '../lib/weather.js';
import { parseCities, parseCity } from '../validators/weather-query.js';

export const weatherRouter = Router();

const ATTRIBUTION = 'Weather data by Open-Meteo.com (https://open-meteo.com/)';

weatherRouter.get('/weather', async (req, res) => {
  const city = parseCity(req.query.city);
  const data = await getCityWeather(city);
  res.json({ data, attribution: ATTRIBUTION });
});

weatherRouter.get('/compare', async (req, res) => {
  const names = parseCities(req.query.cities);
  const results = await Promise.allSettled(names.map((name) => getCityWeather(name)));

  const cities = results.map((result, i) => {
    if (result.status === 'fulfilled') {
      return { city: names[i], ok: true, weather: result.value };
    }
    const status = result.reason.status ?? 500;
    if (status === 500) {
      console.error(result.reason);
    }
    const message = result.reason.status ? result.reason.message : 'Internal server error';
    return { city: names[i], ok: false, error: { status, message } };
  });

  let warmest = null;
  let coldest = null;
  for (const entry of cities) {
    if (!entry.ok) {
      continue;
    }
    const temp = entry.weather.current.temperatureC;
    if (warmest === null || temp > warmest.weather.current.temperatureC) {
      warmest = entry;
    }
    if (coldest === null || temp < coldest.weather.current.temperatureC) {
      coldest = entry;
    }
  }

  const succeeded = cities.filter((entry) => entry.ok).length;
  const summary = {
    succeeded,
    failed: cities.length - succeeded,
    warmest: warmest ? warmest.weather.location.name : null,
    coldest: coldest ? coldest.weather.location.name : null,
  };

  res.json({ data: { cities, summary }, attribution: ATTRIBUTION });
});
