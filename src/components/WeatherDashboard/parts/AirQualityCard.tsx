import { AirQualityResponse } from '../../../types/weather';
import { describeAQI } from '../../../utils/format';
import styles from './AirQualityCard.module.css';

interface AirQualityCardProps {
  airQuality?: AirQualityResponse;
}

const pollutantOrder: Array<keyof AirQualityResponse['list'][number]['components']> = [
  'pm2_5',
  'pm10',
  'o3',
  'no2',
  'so2',
  'co'
];

const AirQualityCard = ({ airQuality }: AirQualityCardProps) => {
  const latest = airQuality?.list?.[0];

  return (
    <section className={styles.card}>
      <h2>Air quality</h2>
      {!latest ? (
        <div className={styles.empty}>No air quality data available.</div>
      ) : (
        <div className={styles.content}>
          <div className={styles.summary}>
            <span className={styles.aqi}>{latest.main.aqi}</span>
            <span className={styles.description}>{describeAQI(latest.main.aqi)}</span>
          </div>
          <ul className={styles.pollutants}>
            {pollutantOrder.map((key) => (
              <li key={key}>
                <span className={styles.label}>{key.toUpperCase()}</span>
                <span className={styles.value}>{latest.components[key].toFixed(1)} µg/m³</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default AirQualityCard;
