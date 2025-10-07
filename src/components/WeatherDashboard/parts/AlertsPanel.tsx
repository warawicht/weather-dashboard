import { WeatherAlert, TimeFormat } from '../../../types/weather';
import { formatDateTime } from '../../../utils/format';
import styles from './AlertsPanel.module.css';

interface AlertsPanelProps {
  alerts: WeatherAlert[];
  timezoneOffset: number;
  timeFormat: TimeFormat;
}

const AlertsPanel = ({ alerts, timezoneOffset, timeFormat }: AlertsPanelProps) => {
  if (!alerts || alerts.length === 0) {
    return (
      <section className={styles.card}>
        <h2>Weather alerts</h2>
        <div className={styles.empty}>No active alerts</div>
      </section>
    );
  }

  const sorted = [...alerts].sort((a, b) => (b.tags?.length ?? 0) - (a.tags?.length ?? 0));

  return (
    <section className={styles.card}>
      <h2>Weather alerts</h2>
      <div className={styles.list}>
        {sorted.map((alert) => {
          const severity = alert.tags?.includes('Extreme') || alert.tags?.includes('Severe');
          return (
            <article key={`${alert.event}-${alert.start}`} className={`${styles.alert} ${severity ? styles.highPriority : ''}`}>
              <header>
                <div>
                  <span className={styles.event}>{alert.event}</span>
                  <span className={styles.sender}>{alert.sender_name}</span>
                </div>
                <span className={styles.window}>
                  {formatDateTime(alert.start, timezoneOffset, 'MMM d HH:mm', timeFormat)}
                  {' — '}
                  {formatDateTime(alert.end, timezoneOffset, 'MMM d HH:mm', timeFormat)}
                </span>
              </header>
              <p>{alert.description}</p>
              {alert.tags && alert.tags.length > 0 && (
                <ul className={styles.tags}>
                  {alert.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default AlertsPanel;
