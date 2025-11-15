// Instantly.ai API Types

export interface InstantlyCampaign {
  id: string;
  name: string;
  status: number; // 1 = Active, 0 = Paused
  created_at?: string;
  updated_at?: string;
  [key: string]: any; // Allow additional fields
}

export interface AnalyticsOverview {
  sent: number;
  opened: number;
  unique_opened: number;
  replied: number;
  unique_replied: number;
  clicked: number;
  unique_clicked: number;
  bounced: number;
  unsubscribed: number;
  opportunities: number;
  conversions: number;
  conversion_value?: number; // May be included
}

export interface DailyAnalytics {
  date: string;
  sent: number;
  opened: number;
  unique_opened: number;
  replies: number;
  unique_replies: number;
  clicks: number;
  unique_clicks: number;
}

export interface StepAnalytics {
  step: string;
  variant: string;
  sent: number;
  opened: number;
  unique_opened: number;
  replies: number;
  unique_replies: number;
  clicks: number;
  unique_clicks: number;
  opportunities?: number;
}

export interface CampaignDetails {
  id: string;
  name: string;
  status: number;
  completion_percentage?: number;
  [key: string]: any;
}

