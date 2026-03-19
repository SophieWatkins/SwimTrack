import { useState, useEffect, useCallback } from 'react';
import { get } from '../api/client';

export default function useApi(endpoint, { immediate = true } = {}) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (overrideEndpoint) => {
    setLoading(true);
    setError(null);
    try {
      const result = await get(overrideEndpoint || endpoint);
      setData(result.data);
      setMeta(result.meta);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    if (immediate && endpoint) {
      execute().catch(() => {});
    }
  }, [endpoint, immediate, execute]);

  return { data, meta, loading, error, refetch: execute, setData };
}
