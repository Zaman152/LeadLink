import { useState, useCallback, useEffect, useRef } from 'react';

interface UseInstantlyLeadsReturn {
  leads: any[];
  loading: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
  hasMore: boolean;
  refresh: () => Promise<void>;
  cursor: string | null;
}

export function useInstantlyLeads(campaignId: string, pageSize = 50): UseInstantlyLeadsReturn {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const hasLoadedRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (!campaignId || !hasMore || loading) return;

    setLoading(true);
    setError(null);

    try {
      const q = new URLSearchParams({
        campaign_id: campaignId,
        limit: String(pageSize),
      });

      if (cursor) {
        q.set('starting_after', cursor);
      }

      const res = await fetch(`/api/instantly/leads?${q.toString()}`);
      const json = await res.json();

      if (!json.ok) {
        throw new Error(json.error || 'Failed to fetch leads');
      }

      // Extract items from response (handle different formats)
      const items = json.raw?.items || json.raw?.data || [];
      
      // Extract next cursor token
      const nextCursor = json.raw?.next_starting_after || json.raw?.starting_after || null;

      console.log('📥 useInstantlyLeads: Fetched', items.length, 'leads');
      console.log('📄 Next cursor:', nextCursor);

      setLeads((prev) => {
        // If we have a cursor, append; otherwise replace (first load or refresh)
        return cursor ? [...prev, ...items] : items;
      });

      setCursor(nextCursor);
      setHasMore(Boolean(nextCursor));

      if (items.length === 0 && nextCursor) {
        console.log('ℹ️ API returned 0 rows but has a valid cursor token');
      }
    } catch (err: any) {
      console.error('Error loading leads:', err);
      setError(err.message || 'Failed to load leads');
    } finally {
      setLoading(false);
      hasLoadedRef.current = true;
    }
  }, [campaignId, cursor, pageSize, hasMore, loading]);

  const refresh = useCallback(async () => {
    setLeads([]);
    setCursor(null);
    setHasMore(true);
    setError(null);
    hasLoadedRef.current = false;
    
    // Manually fetch first page
    setLoading(true);
    try {
      const q = new URLSearchParams({
        campaign_id: campaignId,
        limit: String(pageSize),
      });
      const res = await fetch(`/api/instantly/leads?${q.toString()}`);
      const json = await res.json();
      if (json.ok) {
        const items = json.raw?.items || json.raw?.data || [];
        const nextCursor = json.raw?.next_starting_after || json.raw?.starting_after || null;
        setLeads(items);
        setCursor(nextCursor);
        setHasMore(Boolean(nextCursor));
      } else {
        throw new Error(json.error || 'Failed to refresh leads');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to refresh leads');
    } finally {
      setLoading(false);
      hasLoadedRef.current = true;
    }
  }, [campaignId, pageSize]);

  // Auto-load on mount if campaignId is provided
  useEffect(() => {
    if (campaignId && !hasLoadedRef.current && !loading) {
      loadMore();
    }
  }, [campaignId, loadMore, loading]);

  return {
    leads,
    loading,
    error,
    loadMore,
    hasMore,
    refresh,
    cursor,
  };
}
