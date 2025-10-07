import { format, fromUnixTime } from 'date-fns';
import { TemperatureUnit, TimeFormat } from '../types/weather';

const HOUR_24 = 'HH:mm';
const HOUR_12 = 'hh:mm a';

export const formatTemperature = (value: number, unit: TemperatureUnit) => {
  if (Number.isNaN(value)) {
    return '—';
  }
  const rounded = Math.round(value);
  return `${rounded}\u00b0${unit === 'metric' ? 'C' : 'F'}`;
};

export const formatSpeed = (value: number, unit: TemperatureUnit) => {
  if (Number.isNaN(value)) {
    return '—';
  }
  const suffix = unit === 'metric' ? 'm/s' : 'mph';
  return `${Math.round(value)} ${suffix}`;
};

export const formatPressure = (hPa: number) => `${Math.round(hPa)} hPa`;

export const formatHumidity = (value: number) => `${Math.round(value)}%`;

export const formatVisibility = (meters?: number) => {
  if (!meters && meters !== 0) return '—';
  return `${(meters / 1000).toFixed(1)} km`;
};

export const formatProbability = (value?: number) => {
  if (value == null) return '—';
  return `${Math.round(value * 100)}%`;
};

export const formatDateTime = (
  timestamp: number,
  timezoneOffset: number,
  pattern: string,
  timeFormat: TimeFormat = 24
) => {
  const date = fromUnixTime(timestamp + timezoneOffset);
  const resolvedPattern = pattern.replace('HH:mm', timeFormat === 12 ? HOUR_12 : HOUR_24);
  return format(date, resolvedPattern);
};

export const formatHour = (
  timestamp: number,
  timezoneOffset: number,
  timeFormat: TimeFormat
) => formatDateTime(timestamp, timezoneOffset, 'HH:mm', timeFormat);

export const formatDay = (
  timestamp: number,
  timezoneOffset: number
) => formatDateTime(timestamp, timezoneOffset, 'EEE, MMM d');

export const describeAQI = (value?: number) => {
  if (!value) return 'Data unavailable';
  const lookup: Record<number, string> = {
    1: 'Good',
    2: 'Fair',
    3: 'Moderate',
    4: 'Poor',
    5: 'Very Poor'
  };
  return lookup[value] ?? 'Unknown';
};

export const getWindDirection = (deg: number) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(deg / 45) % directions.length;
  return directions[index];
};

export const formatCoordinateLabel = (lat: number, lon: number) => {
  const formatCoord = (value: number, positive: string, negative: string) => {
    const hemisphere = value >= 0 ? positive : negative;
    return `${Math.abs(value).toFixed(2)}°${hemisphere}`;
  };
  return `${formatCoord(lat, 'N', 'S')} · ${formatCoord(lon, 'E', 'W')}`;
};

