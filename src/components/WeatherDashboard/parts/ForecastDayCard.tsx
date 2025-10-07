import { ReactNode } from 'react';
import { WeatherDaily, TemperatureUnit, TimeFormat } from '../../../types/weather';
import { formatDay, formatTemperature, formatProbability } from '../../../utils/format';
import { resolveWeatherIcon } from '../../../utils/weatherIcon';
import styles from './ForecastDayCard.module.css';

interface ForecastDayCardProps {
  day: WeatherDaily;
  index: number;
  timezoneOffset: number;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
  active: boolean;
  onSelect: (index: number) => void;
}

const ForecastDayCard = ({ day, index, timezoneOffset, preferences, active, onSelect }: ForecastDayCardProps) => {
  const condition = day.weather[0];
  const icon: ReactNode = resolveWeatherIcon(condition?.id, true);

  return (
    <button
      type="button"
      className={`${styles.card} ${active ? styles.active : ''}`}
      onClick={() => onSelect(index)}
    >
      <div className={styles.header}>
        <span className={styles.day}>{formatDay(day.dt, timezoneOffset)}</span>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.temps}>
        <span>{formatTemperature(day.temp.max, preferences.unit)}</span>
        <span className={styles.muted}>{formatTemperature(day.temp.min, preferences.unit)}</span>
      </div>
      <div className={styles.meta}>
        <span>Precip {formatProbability(day.pop)}</span>
        <span>UV {day.uvi != null ? day.uvi.toFixed(0) : '—'}</span>
      </div>
    </button>
  );
};

export default ForecastDayCard;
