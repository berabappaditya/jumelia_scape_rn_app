import { useEffect, useRef, useState } from 'react';
import type { IconName } from '../icons';

/**
 * Live weather, from Open-Meteo.
 *
 * ## Why Open-Meteo
 *
 * Free for non-commercial use, **no API key**, no account, no rate-limit
 * registration, and CORS-enabled so the same code works in the web build. Every
 * alternative worth using wants a key, which would mean shipping a secret in a
 * client bundle — where it is not a secret.
 *
 * ## What this must never do
 *
 * Three constraints, all of them product requirements rather than preferences:
 *
 *  1. **It must never block a read.** Care advice computes on-device and the app
 *     is fully usable offline (ADR-0002). Weather is ambient context. Every
 *     screen that shows it renders completely without it, and a failed fetch is
 *     silent — no error state, no retry spinner, no red.
 *  2. **It must never change care advice.** The engine does not take weather as
 *     an input and this module is not wired into it. Adjusting a watering
 *     interval because it rained yesterday would be a new, sourced horticultural
 *     claim, not a UI feature.
 *  3. **It must be cheap.** The reference user is on prepaid, rationed data. One
 *     request is roughly 700 bytes, cached for an hour, and only fired when a
 *     screen that shows weather is actually on screen.
 *
 * ⚠️ The response shape below was written from the Open-Meteo docs and could not
 * be exercised against the live API from this environment — the sandbox only
 * reaches package registries. Every field is therefore read defensively and any
 * shape surprise degrades to "weather unavailable" rather than to a crash.
 */

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

/** One hour. Weather does not move fast enough to justify more, and data costs. */
const TTL_MS = 60 * 60 * 1000;

export type Weather = {
  temperatureC: number;
  feelsLikeC?: number;
  humidityPercent?: number;
  precipitationMm?: number;
  windKmh?: number;
  highC?: number;
  lowC?: number;
  /** WMO interpretation code. */
  code: number;
  /** Key into `t.weatherCodes`. */
  conditionKey: string;
  icon: IconName;
  fetchedAt: number;
};

export type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; weather: Weather; stale: boolean }
  | { status: 'unavailable' };

/**
 * WMO 4677 weather interpretation codes, collapsed to the states a gardener
 * cares about.
 *
 * The snow and freezing entries are kept even though most of India never sees
 * them, because `HIL` — Shimla, Darjeeling, Ooty, Srinagar — is one of the seven
 * proposed climate zones, and a Darjeeling user getting "Unknown" for snow would
 * be a silly bug to ship.
 */
const CODES: Record<number, { key: string; icon: IconName }> = {
  0: { key: 'clear', icon: 'weatherClear' },
  1: { key: 'mainlyClear', icon: 'weatherMainlyClear' },
  2: { key: 'partlyCloudy', icon: 'weatherPartlyCloudy' },
  3: { key: 'overcast', icon: 'weatherOvercast' },
  45: { key: 'fog', icon: 'weatherFog' },
  48: { key: 'fog', icon: 'weatherFog' },
  51: { key: 'drizzle', icon: 'weatherDrizzle' },
  53: { key: 'drizzle', icon: 'weatherDrizzle' },
  55: { key: 'drizzle', icon: 'weatherDrizzle' },
  56: { key: 'freezingDrizzle', icon: 'weatherDrizzle' },
  57: { key: 'freezingDrizzle', icon: 'weatherDrizzle' },
  61: { key: 'rainLight', icon: 'weatherRain' },
  63: { key: 'rain', icon: 'weatherRain' },
  65: { key: 'rainHeavy', icon: 'weatherRainHeavy' },
  66: { key: 'freezingRain', icon: 'weatherRain' },
  67: { key: 'freezingRain', icon: 'weatherRainHeavy' },
  71: { key: 'snow', icon: 'weatherSnow' },
  73: { key: 'snow', icon: 'weatherSnow' },
  75: { key: 'snow', icon: 'weatherSnow' },
  77: { key: 'snow', icon: 'weatherSnow' },
  80: { key: 'showers', icon: 'weatherShowers' },
  81: { key: 'showers', icon: 'weatherShowers' },
  82: { key: 'showersHeavy', icon: 'weatherRainHeavy' },
  85: { key: 'snowShowers', icon: 'weatherSnow' },
  86: { key: 'snowShowers', icon: 'weatherSnow' },
  95: { key: 'thunderstorm', icon: 'weatherThunder' },
  96: { key: 'thunderstormHail', icon: 'weatherHail' },
  99: { key: 'thunderstormHail', icon: 'weatherHail' },
};

export const interpret = (code: number) =>
  CODES[code] ?? { key: 'unknown', icon: 'weatherUnknown' as IconName };

const numberOr = (v: unknown, fallback?: number): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

/**
 * Turn an Open-Meteo payload into our shape.
 *
 * Exported and pure so it can be exercised against a recorded response without a
 * network, which is the only way this parser gets tested at all given the
 * sandbox cannot reach the API.
 */
export function parseWeather(json: unknown, now: number): Weather | undefined {
  const root = json as { current?: Record<string, unknown>; daily?: Record<string, unknown[]> };
  const cur = root?.current;
  if (!cur) return undefined;

  const temperatureC = numberOr(cur.temperature_2m);
  const code = numberOr(cur.weather_code);
  // Temperature and the condition are the two things the card cannot be drawn
  // without. Everything else is a bonus row that simply does not render.
  if (temperatureC === undefined || code === undefined) return undefined;

  const { key, icon } = interpret(code);
  const daily = root?.daily;

  return {
    temperatureC: Math.round(temperatureC),
    feelsLikeC: round(numberOr(cur.apparent_temperature)),
    humidityPercent: round(numberOr(cur.relative_humidity_2m)),
    precipitationMm: round1(numberOr(daily?.precipitation_sum?.[0] as number)),
    windKmh: round(numberOr(cur.wind_speed_10m)),
    highC: round(numberOr(daily?.temperature_2m_max?.[0] as number)),
    lowC: round(numberOr(daily?.temperature_2m_min?.[0] as number)),
    code,
    conditionKey: key,
    icon,
    fetchedAt: now,
  };
}

const round = (v?: number) => (v === undefined ? undefined : Math.round(v));
const round1 = (v?: number) => (v === undefined ? undefined : Math.round(v * 10) / 10);

export function buildUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
    timezone: 'auto',
    forecast_days: '1',
  });
  return `${ENDPOINT}?${params.toString()}`;
}

/**
 * In-memory cache, keyed by rounded coordinates.
 *
 * Deliberately not persisted. Persisting would save a request per app launch,
 * which matters for a rationed-data user — but it would also mean writing a
 * location-derived value to disk, and the privacy rule says coordinates are
 * derived and discarded, never stored. A round trip per launch is the cheaper
 * side of that trade. If persistence is wanted later, store the *weather*, never
 * the coordinates that produced it.
 */
const cache = new Map<string, Weather>();

export async function fetchWeather(lat: number, lon: number, now = Date.now()): Promise<Weather | undefined> {
  const key = `${lat},${lon}`;
  const hit = cache.get(key);
  if (hit && now - hit.fetchedAt < TTL_MS) return hit;

  try {
    // A hung request must not leave a spinner on screen forever on a weak
    // connection, which is the normal condition on a terrace.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(buildUrl(lat, lon), { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return hit;
    const parsed = parseWeather(await res.json(), now);
    if (!parsed) return hit;
    cache.set(key, parsed);
    return parsed;
  } catch {
    // Offline, timed out, or the shape changed. Return whatever we last had —
    // stale weather beats an error message, and no weather beats a crash.
    return hit;
  }
}

/**
 * Weather for a coordinate, as a hook.
 *
 * Returns `idle` until coordinates exist, so a screen renders normally before
 * the user has granted location and after they have declined it.
 */
export function useWeather(coords?: { lat: number; lon: number }): WeatherState {
  const [state, setState] = useState<WeatherState>({ status: 'idle' });
  const live = useRef(true);

  useEffect(() => {
    live.current = true;
    if (!coords) {
      setState({ status: 'idle' });
      return;
    }
    setState((s) => (s.status === 'ready' ? s : { status: 'loading' }));
    fetchWeather(coords.lat, coords.lon).then((w) => {
      if (!live.current) return;
      setState(
        w
          ? { status: 'ready', weather: w, stale: Date.now() - w.fetchedAt > TTL_MS }
          : { status: 'unavailable' }
      );
    });
    return () => {
      live.current = false;
    };
  }, [coords?.lat, coords?.lon]);

  return state;
}
