import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPollDetails } from '../services/api';

export function useRealTimePoll(accessCode, intervalMs = 2000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const latestRequestRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!accessCode) return null;
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;

    try {
      const result = await fetchPollDetails(accessCode);
      if (requestId === latestRequestRef.current) {
        setData(result);
        setError('');
      }
      return result;
    } catch (err) {
      if (requestId === latestRequestRef.current) {
        setError(err.message);
      }
      return null;
    }
  }, [accessCode]);

  useEffect(() => {
    setData(null);
    setError('');
    if (!accessCode) return undefined;

    refresh();
    const timer = window.setInterval(refresh, intervalMs);
    return () => {
      latestRequestRef.current += 1;
      window.clearInterval(timer);
    };
  }, [accessCode, intervalMs, refresh]);

  return { data, error, setData, refresh };
}
