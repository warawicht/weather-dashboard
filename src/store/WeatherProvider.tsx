import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  AirQualityResponse,
  CoordinatedLocation,
  TemperatureUnit,
  TimeFormat,
  WeatherResponse,
  FiveDayForecast
} from '../types/weather';
import { fetchWeatherBundle, reverseGeocode } from '../services/openWeather';

interface PreferencesState {
  unit: TemperatureUnit;
  timeFormat: TimeFormat;
}

interface WeatherContextValue {
  location: CoordinatedLocation | null;
  weather: WeatherResponse | null;
  airQuality?: AirQualityResponse;
  forecast: FiveDayForecast | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string | null;
  preferences: PreferencesState;
  history: CoordinatedLocation[];
  lastUpdated?: number | null;
  actions: {
    selectLocation: (location: CoordinatedLocation) => void;
    refresh: () => Promise<void>;
    setUnit: (unit: TemperatureUnit) => void;
    setTimeFormat: (format: TimeFormat) => void;
    detectLocation: () => void;
    removeHistoryItem: (id: string) => void;
    clearError: () => void;
  };
}

const WeatherContext = createContext<WeatherContextValue | undefined>(undefined);

const defaultPreferences: PreferencesState = {
  unit: 'metric',
  timeFormat: 24
};

const HISTORY_KEY = 'weather-dashboard:history';
const LOCATION_KEY = 'weather-dashboard:last-location';
const PREFERENCES_KEY = 'weather-dashboard:preferences';

export const WeatherProvider = ({ children }: PropsWithChildren<{}>) => {
  const [preferences, setPreferences] = useLocalStorage<PreferencesState>(
    PREFERENCES_KEY,
    defaultPreferences
  );
  const [history, setHistory] = useLocalStorage<CoordinatedLocation[]>(HISTORY_KEY, []);
  const [location, setLocation] = useLocalStorage<CoordinatedLocation | null>(LOCATION_KEY, null);

  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityResponse | undefined>();
  const [forecast, setForecast] = useState<FiveDayForecast | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const geolocationRequestedRef = useRef(false);


  const fetchData = useCallback(
    async (target: CoordinatedLocation, unit: TemperatureUnit) => {
      try {
        setStatus('loading');
        setError(null);
        const data = await fetchWeatherBundle(target, unit);
        setWeather(data.weather);
        setAirQuality(data.airQuality);
        setForecast(data.forecast ?? null);
        setStatus('success');
        setLastUpdated(Date.now());

        setHistory((prev) => {
          const existing = prev.filter((item) => item.id !== target.id);
          return [target, ...existing].slice(0, 8);
        });
      } catch (err) {
        console.error(err);
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Unable to load weather data');
      }
    },
    [setHistory]
  );

  const refresh = useCallback(async () => {
    if (!location) return;
    await fetchData(location, preferences.unit);
  }, [fetchData, location, preferences.unit]);

  const selectLocation = useCallback(
    (target: CoordinatedLocation) => {
      setLocation(target);
    },
    [setLocation]
  );

  const setUnit = useCallback(
    (unit: TemperatureUnit) => {
      setPreferences((prev) => ({ ...prev, unit }));
    },
    [setPreferences]
  );

  const setTimeFormat = useCallback(
    (format: TimeFormat) => {
      setPreferences((prev) => ({ ...prev, timeFormat: format }));
    },
    [setPreferences]
  );

  const detectLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by this browser.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const resolved =
            (await reverseGeocode(latitude, longitude)) ?? {
              id: `${latitude},${longitude}`,
              name: 'Current Location',
              lat: latitude,
              lon: longitude,
              label: 'Current Location'
            };
          setLocation(resolved);
        } catch (err) {
          console.error(err);
          setStatus('error');
          setError('Unable to determine location');
        }
      },
      (geoError) => {
        console.warn(geoError);
        setStatus('error');
        setError('Location access denied. Please search for a city.');
      }
    );
  }, [fetchData, preferences.unit, setLocation]);

  const removeHistoryItem = useCallback(
    (id: string) => {
      setHistory((prev) => prev.filter((item) => item.id !== id));
    },
    [setHistory]
  );

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    if (!location) {
      if (!geolocationRequestedRef.current) {
        geolocationRequestedRef.current = true;
        detectLocation();
      }
      return;
    }
    fetchData(location, preferences.unit);
  }, [location, preferences.unit, detectLocation, fetchData]);

  const value = useMemo<WeatherContextValue>(
    () => ({
      location,
      weather,
      airQuality,
      forecast,
      status,
      error,
      preferences,
      history,
      lastUpdated,
      actions: {
        selectLocation,
        refresh,
        setUnit,
        setTimeFormat,
        detectLocation,
        removeHistoryItem,
        clearError
      }
    }),
    [
      location,
      weather,
      airQuality,
      forecast,
      status,
      error,
      preferences,
      history,
      lastUpdated,
      selectLocation,
      refresh,
      setUnit,
      setTimeFormat,
      detectLocation,
      removeHistoryItem,
      clearError
    ]
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
};

export const useWeatherContext = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeatherContext must be used within WeatherProvider');
  }
  return context;
};
