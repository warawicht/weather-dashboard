import { useMemo, useState } from 'react';
import { format, fromUnixTime } from 'date-fns';
import {
  TemperatureUnit,
  TimeFormat,
  WeatherResponse,
  FiveDayForecast,
  WeatherForecastEntry,
  WeatherDaily
} from '../../../types/weather';
import ForecastDayCard from './ForecastDayCard';
import HourlyForecast, { HourlyDatum } from './HourlyForecast';
import styles from './ForecastSection.module.css';

interface ForecastSectionProps {
  weather?: WeatherResponse | null;
  forecast?: FiveDayForecast | null;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
  status: 'idle' | 'loading' | 'success' | 'error';
}

const ForecastSection = ({ weather, forecast, preferences, status }: ForecastSectionProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const timezoneOffset = forecast?.city.timezone ?? weather?.timezone_offset ?? 0;
  const daily: WeatherDaily[] = weather?.daily ? weather.daily.slice(0, 5) : [];

  const hourlyBuckets = useMemo(() => {
    if (!forecast) return {} as Record<string, WeatherForecastEntry[]>;
    const map: Record<string, WeatherForecastEntry[]> = {};
    forecast.list.forEach((entry) => {
      const key = format(fromUnixTime(entry.dt + timezoneOffset), 'yyyy-MM-dd');
      if (!map[key]) {
        map[key] = [];
      }
      map[key].push(entry);
    });
    return map;
  }, [forecast, timezoneOffset]);

  const activeDay = daily[activeIndex];
  const activeHours = useMemo(() => {
    if (!forecast) return [] as HourlyDatum[];
    let key: string;
    if (activeDay) {
      key = format(fromUnixTime(activeDay.dt + timezoneOffset), 'yyyy-MM-dd');
    } else {
      key = format(fromUnixTime(forecast.list[0].dt + timezoneOffset), 'yyyy-MM-dd');
    }
    const entries = hourlyBuckets[key] ?? [];
    return entries.map((entry) => ({
      dt: entry.dt,
      temp: entry.main.temp,
      pop: entry.pop,
      wind_speed: entry.wind.speed,
      wind_deg: entry.wind.deg,
      weatherId: entry.weather[0]?.id
    }));
  }, [activeDay, forecast, hourlyBuckets, timezoneOffset]);

  if (status === 'loading' && !weather && !forecast) {
    return (
      <section className={styles.card}>
        <h2>5-day forecast</h2>
        <div className={styles.empty}>Loading forecast…</div>
      </section>
    );
  }

  if (!weather && !forecast) {
    return (
      <section className={styles.card}>
        <h2>5-day forecast</h2>
        <div className={styles.empty}>No data available.</div>
      </section>
    );
  }

  return (
    <section className={styles.card}>
      <h2>5-day forecast</h2>
      <div className={styles.days}>
        {daily.map((day, index) => (
          <ForecastDayCard
            key={day.dt}
            day={day}
            index={index}
            timezoneOffset={timezoneOffset}
            preferences={preferences}
            active={activeIndex === index}
            onSelect={setActiveIndex}
          />
        ))}
      </div>

      {activeHours.length > 0 ? (
        <HourlyForecast
          hours={activeHours}
          timezoneOffset={timezoneOffset}
          preferences={preferences}
        />
      ) : (
        <div className={styles.empty}>No hourly data for this day.</div>
      )}
    </section>
  );
};

export default ForecastSection;
