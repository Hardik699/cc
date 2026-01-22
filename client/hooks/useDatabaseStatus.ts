import { useState, useEffect } from 'react';
import { DatabaseStatusResponse } from '@shared/api';

export function useDatabaseStatus() {
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkConnection = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/db-status');
        if (!response.ok) {
          throw new Error('Failed to check database status');
        }
        const data: DatabaseStatusResponse = await response.json();
        setConnected(data.connected);
        setError(data.error || null);
      } catch (err) {
        setConnected(false);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    checkConnection();
  }, []);

  return { connected, error, loading };
}
