import { useState, useCallback, useEffect, useRef } from 'react';

interface UseCampaignSubsequencesReturn {
  subsequences: any[];
  loading: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
  hasMore: boolean;
  refresh: () => Promise<void>;
  cursor: string | null;
}

export function useCampaignSubsequences(parentCampaign: string, pageSize = 50): UseCampaignSubsequencesReturn {
  const [subsequences, setSubsequences] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const hasLoadedRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (!parentCampaign || !hasMore || loading) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        parent_campaign: parentCampaign,
        limit: String(pageSize),
      });

      if (cursor) {
        params.set('starting_after', cursor);
      }

      const res = await fetch(`/api/instantly/subsequences?${params.toString()}`);
      const json = await res.json();

      if (!json.ok) {
        throw new Error(json.error || 'Failed to fetch subsequences');
      }

      // Extract items from response
      const items = json.raw?.items || [];
      const nextCursor = json.raw?.next_starting_after || null;

      console.log('📥 useCampaignSubsequences: Fetched', items.length, 'subsequences');
      console.log('📄 Next cursor:', nextCursor);

      setSubsequences((prev) => {
        // If we have a cursor, append; otherwise replace (first load or refresh)
        return cursor ? [...prev, ...items] : items;
      });

      setCursor(nextCursor);
      setHasMore(Boolean(nextCursor));

      if (items.length === 0 && nextCursor) {
        console.log('ℹ️ API returned 0 rows but has a valid cursor token');
      }
    } catch (err: any) {
      console.error('Error loading subsequences:', err);
      setError(err.message || 'Failed to load subsequences');
    } finally {
      setLoading(false);
      hasLoadedRef.current = true;
    }
  }, [parentCampaign, cursor, pageSize, hasMore, loading]);

  const refresh = useCallback(async () => {
    setSubsequences([]);
    setCursor(null);
    setHasMore(true);
    setError(null);
    hasLoadedRef.current = false;
    
    // Manually fetch first page
    setLoading(true);
    try {
      const params = new URLSearchParams({
        parent_campaign: parentCampaign,
        limit: String(pageSize),
      });
      const res = await fetch(`/api/instantly/subsequences?${params.toString()}`);
      const json = await res.json();
      if (json.ok) {
        const items = json.raw?.items || [];
        const nextCursor = json.raw?.next_starting_after || null;
        setSubsequences(items);
        setCursor(nextCursor);
        setHasMore(Boolean(nextCursor));
      } else {
        throw new Error(json.error || 'Failed to refresh subsequences');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to refresh subsequences');
    } finally {
      setLoading(false);
      hasLoadedRef.current = true;
    }
  }, [parentCampaign, pageSize]);

  // Auto-load on mount if parentCampaign is provided
  useEffect(() => {
    if (parentCampaign && !hasLoadedRef.current && !loading) {
      loadMore();
    }
  }, [parentCampaign, loadMore, loading]);

  return {
    subsequences,
    loading,
    error,
    loadMore,
    hasMore,
    refresh,
    cursor,
  };
}

