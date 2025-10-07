import { TemperatureUnit, TimeFormat } from '../../../types/weather';
import {
  formatHour,
  formatTemperature,
  formatProbability,
  formatSpeed,
  getWindDirection
} from '../../../utils/format';
import { resolveWeatherIcon } from '../../../utils/weatherIcon';
import styles from './HourlyForecast.module.css';

export interface HourlyDatum {
  dt: number;
  temp: number;
  pop?: number;
  wind_speed: number;
  wind_deg: number;
  weatherId?: number;
}

interface HourlyForecastProps {
  hours: HourlyDatum[];
  timezoneOffset: number;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
}

const HourlyForecast = ({ hours, timezoneOffset, preferences }: HourlyForecastProps) => (
  <div className={styles.wrapper}>
    {hours.map((hour) => (
      <div key={hour.dt} className={styles.row}>
        <span className={styles.time}>{formatHour(hour.dt, timezoneOffset, preferences.timeFormat)}</span>
        <span className={styles.icon}>{resolveWeatherIcon(hour.weatherId, true)}</span>
        <span className={styles.temp}>{formatTemperature(hour.temp, preferences.unit)}</span>
        <span className={styles.precip}>Precip {formatProbability(hour.pop)}</span>
        <span className={styles.wind}>
          {formatSpeed(hour.wind_speed, preferences.unit)} {getWindDirection(hour.wind_deg)}
        </span>
      </div>
    ))}
  </div>
);

export default HourlyForecast;
