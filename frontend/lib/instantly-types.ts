// Instantly.ai API Types

export interface InstantlyCampaign {
  id: string;
  name: string;
  status: number; // 1 = Active, 0 = Paused
  created_at?: string;
  updated_at?: string;
  [key: string]: any; // Allow additional fields
}

export class InstantlyApiError extends Error {
  status: number;
  details?: string;

  constructor(message: string, status = 500, details?: string) {
    super(message);
    this.name = "InstantlyApiError";
    this.status = status;
    this.details = details;
  }
}

export interface InstantlyCampaignAnalytics {
  campaignId: string;
  sent: number;
  replies: number;
  opportunities: number;
  sequence_started: number;
  sequenceStarted: number;
  open_rate: number;
  openRate: number;
  click_rate: number;
  clickRate: number;
  opens: number;
  clicks: number;
  overviewRaw?: any;
  daily?: DailyAnalytics[];
  // New fields from Instantly API
  newLeadsContacted?: number;
  repliesUnique?: number;
  interested?: number;
  opportunityValue?: number;
  bounces?: number;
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

