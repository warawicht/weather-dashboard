import { ReactNode } from 'react';
import {
  CoordinatedLocation,
  WeatherCurrent,
  WeatherDaily,
  TemperatureUnit,
  TimeFormat
} from '../../../types/weather';
import { buildLocationLabel } from '../../../utils/location';
import { formatDateTime, formatTemperature } from '../../../utils/format';
import styles from './CurrentConditionsCard.module.css';

interface CurrentConditionsCardProps {
  status: 'idle' | 'loading' | 'success' | 'error';
  location: CoordinatedLocation | null;
  current?: WeatherCurrent | null;
  today?: WeatherDaily | null;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
  timezoneOffset: number;
  icon: ReactNode;
  condition?: WeatherCurrent['weather'][number];
}

const CurrentConditionsCard = ({
  status,
  location,
  current,
  today,
  preferences,
  timezoneOffset,
  icon,
  condition
}: CurrentConditionsCardProps) => {
  const loading = status === 'loading' && !current;
  const hasData = Boolean(current);

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <h1>{location ? buildLocationLabel(location) : 'Loading location…'}</h1>
          {hasData && (
            <span className={styles.timestamp}>
              {formatDateTime(current!.dt, timezoneOffset, 'EEE, MMM d HH:mm', preferences.timeFormat)}
            </span>
          )}
        </div>
        <div className={styles.icon}>{icon}</div>
      </div>

      {loading && <div className={styles.loading}>Loading current conditions…</div>}

      {!loading && hasData && (
        <div className={styles.content}>
          <div className={styles.temperature}>
            <span className={styles.value}>{formatTemperature(current!.temp, preferences.unit)}</span>
            <span className={styles.description}>{condition?.description ?? condition?.main}</span>
            <span className={styles.feelsLike}>
              Feels like {formatTemperature(current!.feels_like, preferences.unit)}
            </span>
          </div>

          {today && (
            <div className={styles.highLow}>
              <span>H: {formatTemperature(today.temp.max, preferences.unit)}</span>
              <span>L: {formatTemperature(today.temp.min, preferences.unit)}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default CurrentConditionsCard;
