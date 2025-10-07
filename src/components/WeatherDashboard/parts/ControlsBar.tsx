import { useMemo } from 'react';
import { CoordinatedLocation, TemperatureUnit, TimeFormat } from '../../../types/weather';
import { format } from 'date-fns';
import SearchLocation from './SearchLocation';
import PreferenceToggle from './PreferenceToggle';
import styles from './ControlsBar.module.css';

interface ControlsBarProps {
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string | null;
  history: CoordinatedLocation[];
  location: CoordinatedLocation | null;
  lastUpdated?: number | null;
  preferences: { unit: TemperatureUnit; timeFormat: TimeFormat };
  onRetry: () => Promise<void>;
  onDetectLocation: () => void;
  onClearError: () => void;
  onSelectHistory: (location: CoordinatedLocation) => void;
  onRemoveHistory: (id: string) => void;
  onUnitChange: (unit: TemperatureUnit) => void;
  onTimeFormatChange: (format: TimeFormat) => void;
}

const ControlsBar = ({
  status,
  error,
  history,
  location,
  lastUpdated,
  preferences,
  onRetry,
  onDetectLocation,
  onClearError,
  onSelectHistory,
  onRemoveHistory,
  onUnitChange,
  onTimeFormatChange
}: ControlsBarProps) => {
  const updatedLabel = useMemo(() => {
    if (!lastUpdated) return null;
    return `Updated ${format(lastUpdated, 'HH:mm')}`;
  }, [lastUpdated]);

  return (
    <header className={styles.header}>
      <div className={styles.primaryRow}>
        <div className={styles.branding}>
          <span className={styles.title}>Weather Dashboard</span>
          {updatedLabel && <span className={styles.updated}>{updatedLabel}</span>}
        </div>
        <div className={styles.controls}>
          <PreferenceToggle
            unit={preferences.unit}
            timeFormat={preferences.timeFormat}
            onUnitChange={onUnitChange}
            onTimeFormatChange={onTimeFormatChange}
          />
        </div>
      </div>

      <SearchLocation
        status={status}
        error={error}
        history={history}
        activeLocation={location}
        onDetectLocation={onDetectLocation}
        onClearError={onClearError}
        onSelectLocation={onSelectHistory}
        onRemoveHistory={onRemoveHistory}
        onRetry={onRetry}
      />
    </header>
  );
};

export default ControlsBar;
