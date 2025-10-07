import { useMemo } from 'react';
import { useWeatherContext } from '../../store/WeatherProvider';
import { getWeatherTheme } from '../../utils/weatherTheme';
import { resolveWeatherIcon } from '../../utils/weatherIcon';
import ControlsBar from './parts/ControlsBar';
import CurrentConditionsCard from './parts/CurrentConditionsCard';
import ForecastSection from './parts/ForecastSection';
import WeatherMetricsGrid from './parts/WeatherMetricsGrid';
import AlertsPanel from './parts/AlertsPanel';
import AirQualityCard from './parts/AirQualityCard';
import SunCycleCard from './parts/SunCycleCard';
import styles from './WeatherDashboard.module.css';

const WeatherDashboard = () => {
  const { weather, forecast, airQuality, status, error, preferences, history, location, lastUpdated, actions } =
    useWeatherContext();

  const current = weather?.current;
  const today = weather?.daily?.[0];
  const timezoneOffset = weather?.timezone_offset ?? 0;
  const primaryCondition = current?.weather?.[0];
  const isDaytime = useMemo(() => {
    if (!current) return true;
    return current.dt >= current.sunrise && current.dt < current.sunset;
  }, [current]);

  const themeKey = getWeatherTheme(primaryCondition?.id, isDaytime);
  const icon = resolveWeatherIcon(primaryCondition?.id, isDaytime);

  return (
    <div className={`${styles.dashboard} ${styles[`theme-${themeKey}`]}`}>
      <div className={styles.inner}>
        <ControlsBar
          status={status}
          error={error}
          history={history}
          location={location}
          lastUpdated={lastUpdated}
          onRetry={actions.refresh}
          onDetectLocation={actions.detectLocation}
          onClearError={actions.clearError}
          onSelectHistory={actions.selectLocation}
          onRemoveHistory={actions.removeHistoryItem}
          preferences={preferences}
          onUnitChange={actions.setUnit}
          onTimeFormatChange={actions.setTimeFormat}
        />

        <div className={styles.grid}>
          <CurrentConditionsCard
            status={status}
            location={location}
            current={current}
            today={today}
            preferences={preferences}
            timezoneOffset={timezoneOffset}
            icon={icon}
            condition={primaryCondition}
          />

          <WeatherMetricsGrid
            current={current}
            preferences={preferences}
          />

          <ForecastSection
            weather={weather}
            forecast={forecast}
            preferences={preferences}
            status={status}
          />

          <SunCycleCard
            current={current}
            timezoneOffset={timezoneOffset}
            preferences={preferences}
          />

          <AirQualityCard airQuality={airQuality} />

          <AlertsPanel
            alerts={weather?.alerts ?? []}
            timezoneOffset={timezoneOffset}
            timeFormat={preferences.timeFormat}
          />
        </div>
      </div>
    </div>
  );
};

export default WeatherDashboard;
