import { useCallback, useEffect, useMemo, useState } from 'react';
import debounce from 'lodash.debounce';
import { CoordinatedLocation } from '../../../types/weather';
import { searchLocations } from '../../../services/openWeather';
import { parseCoordinateQuery, buildLocationLabel } from '../../../utils/location';
import styles from './SearchLocation.module.css';

interface SearchLocationProps {
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string | null;
  history: CoordinatedLocation[];
  activeLocation: CoordinatedLocation | null;
  onSelectLocation: (location: CoordinatedLocation) => void;
  onDetectLocation: () => void;
  onClearError: () => void;
  onRemoveHistory: (id: string) => void;
  onRetry: () => Promise<void>;
}

const SearchLocation = ({
  status,
  error,
  history,
  activeLocation,
  onSelectLocation,
  onDetectLocation,
  onClearError,
  onRemoveHistory,
  onRetry
}: SearchLocationProps) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CoordinatedLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const triggerSearch = useCallback(
    async (value: string) => {
      if (!value.trim()) {
        setSuggestions([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      setSearchError(null);
      try {
        const coordinate = parseCoordinateQuery(value);
        const geocoded = await searchLocations(value.trim());
        const merged = coordinate ? [coordinate, ...geocoded] : geocoded;
        setSuggestions(merged);
      } catch (err) {
        console.error(err);
        setSearchError(err instanceof Error ? err.message : 'Unable to search locations');
      } finally {
        setSearching(false);
      }
    },
    []
  );

  const debouncedSearch = useMemo(() => debounce(triggerSearch, 400), [triggerSearch]);

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  const handleChange = (value: string) => {
    setQuery(value);
    debouncedSearch(value);
  };

  const handleSelect = (location: CoordinatedLocation) => {
    onSelectLocation(location);
    setQuery('');
    setExpanded(false);
    setSuggestions([]);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (suggestions[0]) {
      handleSelect(suggestions[0]);
    } else {
      const coordinate = parseCoordinateQuery(query);
      if (coordinate) {
        handleSelect(coordinate);
      }
    }
  };

  return (
    <div className={styles.wrapper}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.inputContainer}>
          <input
            value={query}
            placeholder="Search city or lat,lon"
            onChange={(event) => handleChange(event.target.value)}
            onFocus={() => setExpanded(true)}
          />
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => {
                setQuery('');
                onDetectLocation();
              }}
              disabled={status === 'loading'}
            >
              Use my location
            </button>
            <button type="submit" className={styles.primary} disabled={searching}>
              Search
            </button>
          </div>
        </div>
      </form>

      {(expanded || query) && (
        <div className={styles.dropdown}>
          {searchError && <div className={styles.dropdownError}>{searchError}</div>}
          {searching && <div className={styles.dropdownInfo}>Searching…</div>}
          {!searching && suggestions.length > 0 && (
            <ul>
              {suggestions.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => handleSelect(item)}>
                    {buildLocationLabel(item)}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!searching && suggestions.length === 0 && query && (
            <div className={styles.dropdownInfo}>No suggestions</div>
          )}

          {history.length > 0 && (
            <div className={styles.history}>
              <div className={styles.historyHeader}>
                <span>Recent searches</span>
                <button type="button" onClick={() => setExpanded(false)}>
                  Close
                </button>
              </div>
              <ul>
                {history.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => handleSelect(item)}>
                      {buildLocationLabel(item)}
                    </button>
                    <span className={styles.historyActions}>
                      {activeLocation?.id === item.id && <span className={styles.active}>Active</span>}
                      <button type="button" onClick={() => onRemoveHistory(item.id)}>
                        Remove
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className={styles.errorBanner}>
          <div>
            <strong>Unable to load data.</strong>
            <span>{error}</span>
          </div>
          <div className={styles.errorActions}>
            <button type="button" onClick={onRetry}>
              Retry
            </button>
            <button type="button" onClick={onClearError}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchLocation;
