import { TemperatureUnit, TimeFormat } from '../../../types/weather';
import styles from './PreferenceToggle.module.css';

interface PreferenceToggleProps {
  unit: TemperatureUnit;
  timeFormat: TimeFormat;
  onUnitChange: (unit: TemperatureUnit) => void;
  onTimeFormatChange: (format: TimeFormat) => void;
}

const PreferenceToggle = ({ unit, timeFormat, onUnitChange, onTimeFormatChange }: PreferenceToggleProps) => (
  <div className={styles.wrapper}>
    <div className={styles.group}>
      <span className={styles.label}>Temperature</span>
      <div className={styles.toggle}>
        {(['metric', 'imperial'] as TemperatureUnit[]).map((option) => (
          <button
            key={option}
            type="button"
            className={`${styles.option} ${unit === option ? styles.active : ''}`}
            onClick={() => onUnitChange(option)}
          >
            {option === 'metric' ? '°C' : '°F'}
          </button>
        ))}
      </div>
    </div>

    <div className={styles.group}>
      <span className={styles.label}>Time</span>
      <div className={styles.toggle}>
        {[24, 12].map((option) => (
          <button
            key={option}
            type="button"
            className={`${styles.option} ${timeFormat === option ? styles.active : ''}`}
            onClick={() => onTimeFormatChange(option as TimeFormat)}
          >
            {option}-hour
          </button>
        ))}
      </div>
    </div>
  </div>
);

export default PreferenceToggle;
