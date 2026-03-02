import { useState, useCallback } from 'react';
import { getSettings, saveSettings } from '../api/client.js';

export function useSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const save = useCallback(async (payload) => {
    setSaving(true);
    setError(null);
    try {
      await saveSettings(payload);
      await load();
      return true;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }, [load]);

  return { settings, loading, saving, error, load, save };
}
