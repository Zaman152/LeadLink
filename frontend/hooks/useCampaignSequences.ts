import { useState, useCallback, useEffect, useRef } from 'react';

interface UseCampaignSequencesReturn {
  sequences: any[];
  campaign: any | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useCampaignSequences(campaignId: string): UseCampaignSequencesReturn {
  const [sequences, setSequences] = useState<any[]>([]);
  const [campaign, setCampaign] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const loadSequences = useCallback(async () => {
    if (!campaignId || loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/instantly/campaign/${campaignId}`);
      const json = await response.json();

      if (!json.ok) {
        throw new Error(json.error || 'Failed to fetch campaign');
      }

      const campaignData = json.raw || json;
      const sequencesData = campaignData.sequences || [];

      console.log('📥 useCampaignSequences: Fetched', sequencesData.length, 'sequences');

      setCampaign(campaignData);
      setSequences(sequencesData);
    } catch (err: any) {
      console.error('Error loading sequences:', err);
      setError(err.message || 'Failed to load sequences');
    } finally {
      setLoading(false);
      hasLoadedRef.current = true;
    }
  }, [campaignId, loading]);

  const refresh = useCallback(async () => {
    hasLoadedRef.current = false;
    await loadSequences();
  }, [loadSequences]);

  // Auto-load on mount if campaignId is provided
  useEffect(() => {
    if (campaignId && !hasLoadedRef.current && !loading) {
      loadSequences();
    }
  }, [campaignId, loadSequences, loading]);

  return {
    sequences,
    campaign,
    loading,
    error,
    refresh,
  };
}

