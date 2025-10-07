import { WeatherCurrent, TemperatureUnit, TimeFormat } from '../../../types/weather';
import { formatDateTime } from '../../../utils/format';
import styles from './SunCycleCard.module.css';

interface SunCycleCardProps {
  current?: WeatherCurrent | null;
  timezoneOffset: number;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
}

const SunCycleCard = ({ current, timezoneOffset, preferences }: SunCycleCardProps) => {
  if (!current || !current.sunrise || !current.sunset) {
    return (
      <section className={styles.card}>
        <h2>Sunrise & sunset</h2>
        <div className={styles.empty}>Awaiting solar data…</div>
      </section>
    );
  }

  const now = current.dt;
  const sunrise = current.sunrise;
  const sunset = current.sunset;
  const dayLength = Math.max(sunset - sunrise, 1);
  const progress = Math.min(Math.max((now - sunrise) / dayLength, 0), 1);

  return (
    <section className={styles.card}>
      <h2>Sunrise & sunset</h2>
      <div className={styles.times}>
        <div>
          <span className={styles.label}>Sunrise</span>
          <span className={styles.value}>
            {formatDateTime(sunrise, timezoneOffset, 'HH:mm', preferences.timeFormat)}
          </span>
        </div>
        <div>
          <span className={styles.label}>Sunset</span>
          <span className={styles.value}>
            {formatDateTime(sunset, timezoneOffset, 'HH:mm', preferences.timeFormat)}
          </span>
        </div>
      </div>
      <div className={styles.progress}>
        <div className={styles.bar}>
          <span className={styles.indicator} style={{ left: `${progress * 100}%` }} />
        </div>
        <span className={styles.duration}>Day length {Math.round(dayLength / 3600)}h</span>
      </div>
    </section>
  );
};

export default SunCycleCard;
