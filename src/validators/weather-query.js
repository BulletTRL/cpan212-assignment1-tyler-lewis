import { HttpError } from '../lib/http-error.js';

function invalid(field, message) {
  return new HttpError(400, 'Invalid query', { [field]: message });
}

export function parseCity(value) {
  if (Array.isArray(value)) {
    throw invalid('city', 'city can only be sent once');
  }
  if (typeof value !== 'string' || value.trim() === '') {
    throw invalid('city', 'city is required');
  }

  const city = value.trim();
  if (city.length < 2 || city.length > 60) {
    throw invalid('city', 'city must be 2 to 60 characters');
  }
  return city;
}

export function parseCities(value) {
  if (Array.isArray(value)) {
    throw invalid('cities', 'cities can only be sent once');
  }
  if (typeof value !== 'string' || value.trim() === '') {
    throw invalid('cities', 'cities is required');
  }

  const cities = value.split(',').map((city) => city.trim());

  if (cities.some((city) => city === '')) {
    throw invalid('cities', 'cities has an empty name');
  }
  if (cities.length < 2 || cities.length > 5) {
    throw invalid('cities', 'cities must list 2 to 5 names');
  }

  const tooShortOrLong = cities.find((city) => city.length < 2 || city.length > 60);
  if (tooShortOrLong !== undefined) {
    throw invalid('cities', `"${tooShortOrLong}" must be 2 to 60 characters`);
  }

  const seen = new Set();
  for (const city of cities) {
    const key = city.toLowerCase();
    if (seen.has(key)) {
      throw invalid('cities', `"${city}" is listed more than once`);
    }
    seen.add(key);
  }

  return cities;
}
