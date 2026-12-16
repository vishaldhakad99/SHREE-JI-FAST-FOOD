import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api from '../services/api';
import { RestaurantSettings } from '../types';

const SETTINGS_CACHE_KEY = 'shreeji_cached_settings';

interface SettingsContextType {
  settings: RestaurantSettings | null;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: null,
  loading: true,
  error: null,
  refreshSettings: async () => {},
});

const readCachedSettings = (): RestaurantSettings | null => {
  try {
    const cached = localStorage.getItem(SETTINGS_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<RestaurantSettings | null>(readCachedSettings);
  const [loading, setLoading] = useState(!settings);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async (signal?: AbortSignal) => {
    try {
      setError(null);
      const res = await api.get('/settings', { signal });
      if (res.data?.success && res.data?.settings && !signal?.aborted) {
        setSettings(res.data.settings);
        try {
          localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(res.data.settings));
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch (err: any) {
      if (!signal?.aborted) {
        console.error('Failed to load restaurant settings:', err);
        setError('Unable to load restaurant details from server.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchSettings(controller.signal);
    return () => controller.abort();
  }, [fetchSettings]);

  const refreshSettings = useCallback(async () => {
    setLoading(true);
    await fetchSettings();
  }, [fetchSettings]);

  const contextValue = useMemo(
    () => ({
      settings,
      loading,
      error,
      refreshSettings,
    }),
    [settings, loading, error, refreshSettings]
  );

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
