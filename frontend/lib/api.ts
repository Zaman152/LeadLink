// Use relative paths for Next.js API routes, or backend URL if specified
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const api = {
  async get<T>(endpoint: string): Promise<T> {
    // If endpoint starts with /api, use relative path (Next.js API route)
    // Otherwise, use the backend API URL
    const baseUrl = endpoint.startsWith('/api') ? '' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    const url = `${baseUrl}${endpoint}`;
    
    console.log('🔄 API GET:', url);
    
    const response = await fetch(url);
    console.log('📡 Response:', response.status, response.ok);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      console.error('❌ API Error:', response.status, errorData);
      throw new Error(errorData.message || errorData.error || `API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('✅ API Success:', data);
    return data;
  },

  async post<T>(endpoint: string, data: any): Promise<T> {
    const baseUrl = endpoint.startsWith('/api') ? '' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    const url = `${baseUrl}${endpoint}`;
    
    console.log('🔄 API POST:', url, data);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    console.log('📡 Response:', response.status, response.ok);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      console.error('❌ API Error:', response.status, errorData);
      throw new Error(errorData.message || errorData.error || `API error: ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log('✅ API Success:', result);
    return result;
  },

  async put<T>(endpoint: string, data: any): Promise<T> {
    const baseUrl = endpoint.startsWith('/api') ? '' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    const url = `${baseUrl}${endpoint}`;
    
    console.log('🔄 API PUT:', url, data);
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    console.log('📡 Response:', response.status, response.ok);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      console.error('❌ API Error:', response.status, errorData);
      throw new Error(errorData.message || errorData.error || `API error: ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log('✅ API Success:', result);
    return result;
  },

  async delete<T>(endpoint: string): Promise<T> {
    const baseUrl = endpoint.startsWith('/api') ? '' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    const url = `${baseUrl}${endpoint}`;
    
    console.log('🔄 API DELETE:', url);
    
    const response = await fetch(url, {
      method: 'DELETE',
    });
    
    console.log('📡 Response:', response.status, response.ok);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      console.error('❌ API Error:', response.status, errorData);
      throw new Error(errorData.message || errorData.error || `API error: ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log('✅ API Success:', result);
    return result;
  },
};

export interface Lead {
  id: string;
  name: string | null;
  linkedinUrl: string;
  company: string | null;
  title: string | null;
  headline: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  domain: string | null;
  fromSearchExport: boolean;
  outreachSent: boolean;
  connectionRequestSent: boolean;
  messageSent: boolean;
  messageContent: string | null;
  replyText: string | null;
  replyTimestamp: Date | null;
  leadTemperature: 'warm' | 'cold' | 'no_response';
  campaignId: string | null;
  campaign: {
    id: string;
    name: string;
  } | null;
  notes: string | null;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Campaign {
  id: string;
  name: string;
  description: string | null;
  leadCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardMetrics {
  kpis: {
    totalLeads: number;
    searchExportLeads: number;
    outreachSent: number;
    messageSent: number;
    repliesScraped: number;
    warmLeads: number;
    coldLeads: number;
    noResponseLeads: number;
  };
  dailyActivity: Array<{
    date: string;
    count: number;
  }>;
  funnel: Array<{
    stage: string;
    count: number;
  }>;
  campaignPerformance: Array<{
    campaignId: string;
    campaignName: string;
    leadCount: number;
  }>;
}

