import { config } from '../config.js';
import { HttpError } from './http-error.js';

async function fetchJson(url, serviceName) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(config.upstreamTimeoutMs) });
  } catch (err) {
    if (err.name === 'TimeoutError') {
      throw new HttpError(504, `The ${serviceName} service did not respond within ${config.upstreamTimeoutMs} ms`);
    }
    throw new HttpError(502, `Could not get a valid response from the ${serviceName} service`);
  }

  if (!res.ok) {
    throw new HttpError(502, `Could not get a valid response from the ${serviceName} service`);
  }

  try {
    return await res.json();
  } catch (err) {
    if (err.name === 'TimeoutError') {
      throw new HttpError(504, `The ${serviceName} service did not respond within ${config.upstreamTimeoutMs} ms`);
    }
    throw new HttpError(502, `Could not get a valid response from the ${serviceName} service`);
  }
}

export async function geocodeCity(name) {
  const params = new URLSearchParams({ name, count: 1, language: 'en', format: 'json' });
  const body = await fetchJson(`${config.geocodingUrl}/search?${params}`, 'geocoding');

  const result = body.results?.[0];
  if (!result) {
    throw new HttpError(404, `City not found: ${name}`);
  }

  return {
    name: result.name,
    region: result.admin1 ?? null,
    country: result.country ?? null,
    latitude: result.latitude,
    longitude: result.longitude,
    timezone: result.timezone,
  };
}

export async function getForecast(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: 3,
  });
  return fetchJson(`${config.forecastUrl}/forecast?${params}`, 'forecast');
}
