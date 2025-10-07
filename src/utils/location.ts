import { CoordinatedLocation } from '../types/weather';

export const parseCoordinateQuery = (query: string): CoordinatedLocation | null => {
  const parts = query.split(',').map((part) => part.trim());
  if (parts.length !== 2) return null;
  const [lat, lon] = parts.map((value) => Number.parseFloat(value));
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  return {
    id: `${lat},${lon}`,
    name: 'Custom Coordinates',
    lat,
    lon,
    label: `${lat.toFixed(2)}, ${lon.toFixed(2)}`
  };
};

export const buildLocationLabel = (location: CoordinatedLocation) =>
  location.label ?? [location.name, location.state, location.country].filter(Boolean).join(', ');
