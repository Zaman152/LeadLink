import { useState, useCallback, useEffect, useRef } from 'react';

interface TwilioMessage {
  date: string;
  direction: 'inbound' | 'outbound';
  status: string;
  error_code: string | null;
  error_message: string | null;
  body: string;
  to: string;
  from: string;
  sid: string;
  price: string | null;
  price_unit: string | null;
}

interface TwilioFilters {
  start_date?: string;
  end_date?: string;
  direction?: 'inbound' | 'outbound';
  phone_number?: string;
  limit?: number;
}

interface UseTwilioMessagesReturn {
  messages: TwilioMessage[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useTwilioMessages(filters: TwilioFilters = {}): UseTwilioMessagesReturn {
  const [messages, setMessages] = useState<TwilioMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filters.start_date) params.set('start_date', filters.start_date);
      if (filters.end_date) params.set('end_date', filters.end_date);
      if (filters.direction) params.set('direction', filters.direction);
      if (filters.phone_number) params.set('phone_number', filters.phone_number);
      if (filters.limit) params.set('limit', String(filters.limit));

      const res = await fetch(`/api/twilio/messages?${params.toString()}`);
      const json = await res.json();

      if (!json.ok) {
        throw new Error(json.error || 'Failed to fetch messages');
      }

      const fetchedMessages = json.raw?.messages || [];
      console.log('📥 useTwilioMessages: Fetched', fetchedMessages.length, 'messages');
      setMessages(fetchedMessages);
    } catch (err: any) {
      console.error('Error loading messages:', err);
      setError(err.message || 'Failed to load messages');
    } finally {
      setLoading(false);
      hasLoadedRef.current = true;
    }
  }, [filters.start_date, filters.end_date, filters.direction, filters.phone_number, filters.limit]);

  const refresh = useCallback(async () => {
    hasLoadedRef.current = false;
    await loadMessages();
  }, [loadMessages]);

  // Auto-load when filters change
  useEffect(() => {
    if (!hasLoadedRef.current && !loading) {
      loadMessages();
    }
  }, [loadMessages, loading]);

  return {
    messages,
    loading,
    error,
    refresh,
  };
}

