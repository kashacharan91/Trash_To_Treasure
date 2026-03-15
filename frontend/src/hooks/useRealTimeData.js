import { useEffect, useRef, useCallback, useState } from 'react';
import apiClient from '../lib/api';
import { useAuthStore } from '../lib/store';

/**
 * Real-time data polling hook.
 * Fetches data at regular intervals and provides live updates.
 * 
 * @param {string} endpoint - API endpoint to poll
 * @param {number} intervalMs - Polling interval in milliseconds (default: 5000ms)
 * @param {boolean} enabled - Whether polling is active
 */
export function useRealTimeData(endpoint, intervalMs = 5000, enabled = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!enabled || !endpoint) return;
    try {
      const response = await apiClient.get(endpoint);
      if (mountedRef.current) {
        setData(response.data);
        setLastUpdated(new Date());
        setError(null);
        setLoading(false);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err);
        setLoading(false);
      }
    }
  }, [endpoint, enabled]);

  // Initial fetch
  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => { mountedRef.current = false; };
  }, [fetchData]);

  // Polling
  useEffect(() => {
    if (!enabled) return;
    intervalRef.current = setInterval(fetchData, intervalMs);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData, intervalMs, enabled]);

  const refresh = useCallback(() => fetchData(), [fetchData]);

  return { data, loading, error, lastUpdated, refresh };
}

/**
 * Real-time user profile sync hook.
 * Keeps the user's points, stats, etc. up-to-date in the store.
 */
export function useRealTimeProfile(intervalMs = 8000) {
  const { user, updateProfile } = useAuthStore();
  const [syncing, setSyncing] = useState(false);

  const syncProfile = useCallback(async () => {
    if (!user?.id) return;
    setSyncing(true);
    try {
      const { data } = await apiClient.get(`/users/${user.id}`);
      updateProfile(data);
    } catch (err) {
      console.error('Profile sync failed:', err);
    } finally {
      setSyncing(false);
    }
  }, [user?.id, updateProfile]);

  useEffect(() => {
    syncProfile();
    const interval = setInterval(syncProfile, intervalMs);
    return () => clearInterval(interval);
  }, [syncProfile, intervalMs]);

  return { syncing, syncProfile };
}
