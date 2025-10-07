import axios from 'axios';
import {
  AirQualityResponse,
  CoordinatedLocation,
  TemperatureUnit,
  WeatherResponse,
  FiveDayForecast,
  WeatherCurrent,
  WeatherDaily,
  WeatherHourly,
  WeatherForecastEntry
} from '../types/weather';

const API_BASE_URL = 'https://api.openweathermap.org';
const GEOCODING_LIMIT = 5;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
});

const requireApiKey = () => {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key) {
    throw new Error('Missing OpenWeather API key. Set VITE_OPENWEATHER_API_KEY.');
  }
  return key;
};

interface CurrentWeatherApiResponse {
  coord: { lon: number; lat: number };
  weather: WeatherCurrent['weather'];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility?: number;
  wind?: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds?: { all: number };
  dt: number;
  sys?: {
    country?: string;
    sunrise?: number;
    sunset?: number;
  };
  timezone: number;
  name?: string;
}

const mapHourlyForecast = (forecast?: FiveDayForecast): WeatherHourly[] => {
  if (!forecast) return [];

  return forecast.list.slice(0, 24).map((entry) => ({
    dt: entry.dt,
    temp: entry.main.temp,
    feels_like: entry.main.feels_like,
    pressure: entry.main.pressure,
    humidity: entry.main.humidity,
    wind_speed: entry.wind.speed,
    wind_deg: entry.wind.deg,
    wind_gust: entry.wind.gust,
    pop: entry.pop,
    visibility: entry.visibility,
    weather: entry.weather ?? []
  }));
};

const getLocalHour = (timestamp: number, timezoneOffset: number) => {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return date.getUTCHours();
};

const selectClosestHourEntry = (
  entries: WeatherForecastEntry[],
  timezoneOffset: number,
  targetHour: number
) => {
  return entries.reduce((closest, entry) => {
    const hour = getLocalHour(entry.dt, timezoneOffset);
    const diff = Math.abs(hour - targetHour);
    if (!closest) {
      return { entry, diff };
    }
    return diff < closest.diff ? { entry, diff } : closest;
  }, null as { entry: WeatherForecastEntry; diff: number } | null)?.entry ?? entries[0];
};

const average = (values: number[]) => {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const buildDailyForecast = (
  current: CurrentWeatherApiResponse,
  forecast?: FiveDayForecast
): WeatherDaily[] => {
  if (!forecast) {
    return [
      {
        dt: current.dt,
        sunrise: current.sys?.sunrise ?? current.dt,
        sunset: current.sys?.sunset ?? current.dt,
        temp: {
          day: current.main.temp,
          min: current.main.temp_min ?? current.main.temp,
          max: current.main.temp_max ?? current.main.temp,
          night: current.main.temp,
          eve: current.main.temp,
          morn: current.main.temp
        },
        feels_like: {
          day: current.main.feels_like,
          night: current.main.feels_like,
          eve: current.main.feels_like,
          morn: current.main.feels_like
        },
        pressure: current.main.pressure,
        humidity: current.main.humidity,
        wind_speed: current.wind?.speed ?? 0,
        wind_deg: current.wind?.deg ?? 0,
        wind_gust: current.wind?.gust,
        clouds: current.clouds?.all ?? 0,
        pop: 0,
        uvi: undefined,
        weather: current.weather ?? []
      }
    ];
  }

  const timezoneOffset = forecast.city.timezone ?? current.timezone ?? 0;
  const grouped = new Map<string, WeatherForecastEntry[]>();

  forecast.list.forEach((entry) => {
    const date = new Date((entry.dt + timezoneOffset) * 1000).toISOString().slice(0, 10);
    const existing = grouped.get(date) ?? [];
    existing.push(entry);
    grouped.set(date, existing);
  });

  const sortedGroups = Array.from(grouped.values())
    .sort((a, b) => a[0].dt - b[0].dt)
    .slice(0, 5);

  const sunrise = current.sys?.sunrise ?? forecast.city.sunrise ?? current.dt;
  const sunset = current.sys?.sunset ?? forecast.city.sunset ?? current.dt;

  return sortedGroups.map((entries) => {
    const temps = entries.map((entry) => entry.main.temp);
    const feels = entries.map((entry) => entry.main.feels_like);
    const pressures = entries.map((entry) => entry.main.pressure);
    const humidities = entries.map((entry) => entry.main.humidity);
    const winds = entries.map((entry) => entry.wind.speed);
    const windDirs = entries.map((entry) => entry.wind.deg);
    const gusts = entries.map((entry) => entry.wind.gust ?? 0);
    const clouds = entries.map((entry) => entry.clouds?.all ?? 0);
    const pops = entries.map((entry) => entry.pop ?? 0);

    const dayEntry = selectClosestHourEntry(entries, timezoneOffset, 15);
    const nightEntry = selectClosestHourEntry(entries, timezoneOffset, 3);
    const eveEntry = selectClosestHourEntry(entries, timezoneOffset, 18);
    const mornEntry = selectClosestHourEntry(entries, timezoneOffset, 9);

    const gustValue = gusts.every((value) => value === 0) ? undefined : Math.max(...gusts);

    return {
      dt: dayEntry.dt,
      sunrise,
      sunset,
      temp: {
        day: dayEntry.main.temp,
        min: Math.min(...temps),
        max: Math.max(...temps),
        night: nightEntry.main.temp,
        eve: eveEntry.main.temp,
        morn: mornEntry.main.temp
      },
      feels_like: {
        day: dayEntry.main.feels_like,
        night: nightEntry.main.feels_like,
        eve: eveEntry.main.feels_like,
        morn: mornEntry.main.feels_like
      },
      pressure: Math.round(average(pressures)),
      humidity: Math.round(average(humidities)),
      wind_speed: average(winds),
      wind_deg: Math.round(average(windDirs)),
      wind_gust: gustValue,
      clouds: Math.round(average(clouds)),
      pop: Math.min(1, average(pops)),
      uvi: undefined,
      weather: dayEntry.weather ?? []
    };
  });
};

const mapToWeatherResponse = (
  current: CurrentWeatherApiResponse,
  forecast?: FiveDayForecast
): WeatherResponse => {
  const timezoneOffset = forecast?.city.timezone ?? current.timezone ?? 0;
  const sunrise = current.sys?.sunrise ?? forecast?.city.sunrise ?? current.dt;
  const sunset = current.sys?.sunset ?? forecast?.city.sunset ?? current.dt;

  const currentWeather: WeatherCurrent = {
    dt: current.dt,
    sunrise,
    sunset,
    temp: current.main.temp,
    feels_like: current.main.feels_like,
    pressure: current.main.pressure,
    humidity: current.main.humidity,
    clouds: current.clouds?.all ?? 0,
    visibility: current.visibility,
    wind_speed: current.wind?.speed ?? 0,
    wind_deg: current.wind?.deg ?? 0,
    wind_gust: current.wind?.gust,
    weather: current.weather ?? []
  };

  const hourly = mapHourlyForecast(forecast);
  const daily = buildDailyForecast(current, forecast);

  return {
    lat: current.coord.lat,
    lon: current.coord.lon,
    timezone: forecast?.city.name ?? current.name ?? '',
    timezone_offset: timezoneOffset,
    current: currentWeather,
    hourly,
    daily,
    alerts: []
  };
};

export const fetchWeatherBundle = async (
  location: CoordinatedLocation,
  units: TemperatureUnit
): Promise<{ weather: WeatherResponse; airQuality?: AirQualityResponse; forecast?: FiveDayForecast }> => {
  const appid = requireApiKey();

  const { lat, lon } = location;
  const qParts = [location.name, location.state, location.country].filter(Boolean);
  const useQuery = qParts.length >= 2 || Boolean(location.name && location.country);
  const locationParams = useQuery
    ? { q: qParts.join(',') }
    : { lat, lon };

  const [current, forecast, airQuality] = await Promise.all([
    apiClient
      .get<CurrentWeatherApiResponse>('/data/2.5/weather', {
        params: { units, appid, ...locationParams }
      })
      .then((response) => response.data)
      .catch((error) => {
        if (axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
          throw new Error('OpenWeather rejected the request (401/403). Double-check that your API key is valid and has access to the Weather API.');
        }
        throw error;
      }),
    apiClient
      .get<FiveDayForecast>('/data/2.5/forecast', {
        params: { units, appid, ...locationParams }
      })
      .then((response) => response.data)
      .catch(() => undefined),
    apiClient
      .get<AirQualityResponse>('/data/2.5/air_pollution', {
        params: { lat, lon, appid }
      })
      .then((response) => response.data)
      .catch(() => undefined)
  ]);

  const weather = mapToWeatherResponse(current, forecast);

  return { weather, airQuality, forecast };
};

export const searchLocations = async (query: string): Promise<CoordinatedLocation[]> => {
  const appid = requireApiKey();
  const trimmed = query.trim();
  if (!trimmed) return [];

  const response = await apiClient.get<Array<any>>('/geo/1.0/direct', {
    params: {
      q: trimmed,
      limit: GEOCODING_LIMIT,
      appid
    }
  });

  return response.data.map((item) => ({
    id: `${item.lat},${item.lon}`,
    name: item.name,
    lat: item.lat,
    lon: item.lon,
    state: item.state,
    country: item.country,
    label: [item.name, item.state, item.country].filter(Boolean).join(', ')
  }));
};

export const reverseGeocode = async (lat: number, lon: number): Promise<CoordinatedLocation | null> => {
  const appid = requireApiKey();
  const response = await apiClient.get<Array<any>>('/geo/1.0/reverse', {
    params: {
      lat,
      lon,
      limit: 1,
      appid
    }
  });

  const location = response.data[0];
  if (!location) return null;

  return {
    id: `${lat},${lon}`,
    name: location.name,
    lat,
    lon,
    country: location.country,
    state: location.state,
    label: [location.name, location.state, location.country].filter(Boolean).join(', ')
  };
};
