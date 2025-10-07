import { WeatherCurrent, TemperatureUnit, TimeFormat } from '../../../types/weather';
import {
  formatTemperature,
  formatSpeed,
  formatHumidity,
  formatPressure,
  formatVisibility,
  getWindDirection
} from '../../../utils/format';
import styles from './WeatherMetricsGrid.module.css';

interface WeatherMetricsGridProps {
  current?: WeatherCurrent | null;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
}

const WeatherMetricsGrid = ({ current, preferences }: WeatherMetricsGridProps) => {
  if (!current) {
    return (
      <section className={styles.card}>
        <h2>Meteorological details</h2>
        <div className={styles.empty}>Waiting for data…</div>
      </section>
    );
  }

  const dewPoint = current.dew_point;
  const uvi = current.uvi;

  const metrics = [
    {
      label: 'Wind',
      value: `${formatSpeed(current.wind_speed, preferences.unit)} ${getWindDirection(current.wind_deg)}`,
      hint: current.wind_gust ? `Gusts ${formatSpeed(current.wind_gust, preferences.unit)}` : undefined
    },
    {
      label: 'Humidity',
      value: formatHumidity(current.humidity),
      hint: dewPoint != null ? `Dew point ${formatTemperature(dewPoint, preferences.unit)}` : undefined
    },
    {
      label: 'Pressure',
      value: formatPressure(current.pressure)
    },
    {
      label: 'UV index',
      value: uvi != null ? uvi.toFixed(1) : '—'
    },
    {
      label: 'Cloud cover',
      value: formatHumidity(current.clouds)
    },
    {
      label: 'Visibility',
      value: formatVisibility(current.visibility)
    }
  ];

  return (
    <section className={styles.card}>
      <h2>Meteorological details</h2>
      <div className={styles.grid}>
        {metrics.map((metric) => (
          <div key={metric.label} className={styles.metric}>
            <span className={styles.label}>{metric.label}</span>
            <span className={styles.value}>{metric.value}</span>
            {metric.hint && <span className={styles.hint}>{metric.hint}</span>}
          </div>
        ))}
      </div>
    </section>
  );
};

export default WeatherMetricsGrid;
