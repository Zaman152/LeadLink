'use client';

import { useEffect, useMemo, useState } from 'react';
import { InstantlyCampaign, InstantlyCampaignAnalytics } from '@/lib/instantly-types';
import { MetricsCard } from '@/components/campaigns/MetricsCard';
import { FunnelChart } from '@/components/campaigns/FunnelChart';
import { Calendar, Loader2, Send, MailOpen, MousePointerClick, TrendingUp, RefreshCw, Users, MessageSquare, Target, AlertCircle, Sparkles } from 'lucide-react';

type DateRange = '4weeks' | '1month' | '3months';

export default function CampaignAnalyticsPage() {
  const [campaigns, setCampaigns] = useState<InstantlyCampaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [analytics, setAnalytics] = useState<InstantlyCampaignAnalytics | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>('4weeks');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    let start = new Date(end);
    switch (dateRange) {
      case '4weeks':
        start.setDate(start.getDate() - 28);
        break;
      case '1month':
        start.setMonth(start.getMonth() - 1);
        break;
      case '3months':
        start.setMonth(start.getMonth() - 3);
        break;
    }
    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    };
  }, [dateRange]);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    if (selectedCampaignId) {
      fetchAnalytics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCampaignId, startDate, endDate]);

  async function fetchCampaigns() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/instantly/campaigns');
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to fetch campaigns (${res.status}): ${text}`);
      }
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.campaigns || data.results || [];
      setCampaigns(list);
      if (list.length > 0) {
        setSelectedCampaignId(list[0].id);
      } else {
        setError('No campaigns available. Please create one in Instantly.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load campaigns');
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  }

  // Helper function to check if analytics data is empty
  const isEmptyAnalytics = (analytics: any) => {
    if (!analytics || typeof analytics !== "object") return true;
    // Check if ANY metric has a non-zero value
    return !Object.values(analytics).some(
      (value) => typeof value === "number" && value > 0
    );
  };

  async function fetchAnalytics() {
    if (!selectedCampaignId) return;
    try {
      setLoading(true);
      setError(null);
      const url = `/api/instantly/analytics/overview?id=${selectedCampaignId}&start_date=${startDate}&end_date=${endDate}`;
      const res = await fetch(url);
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Failed fetching analytics");
      }
      const json = await res.json();
      console.log('[Analytics] Received data:', json);
      
      // Instantly returns a flat object, not an array or rows
      // Check if the response has any meaningful data
      if (isEmptyAnalytics(json)) {
        setAnalytics(null);
        setError(null);
        return;
      }
      
      // Map Instantly API v2 fields correctly
      // Instantly returns a flat object with metrics directly
      const emails_sent_count = Number(json.emails_sent_count ?? 0);
      const new_leads_contacted_count = Number(json.new_leads_contacted_count ?? 0);
      const reply_count = Number(json.reply_count ?? 0);
      const reply_count_unique = Number(json.reply_count_unique ?? 0);
      const total_interested = Number(json.total_interested ?? 0);
      const total_opportunities = Number(json.total_opportunities ?? 0);
      const total_opportunity_value = Number(json.total_opportunity_value ?? 0);
      const bounced_count = Number(json.bounced_count ?? 0);
      
      // Map to our internal format
      const mappedData: InstantlyCampaignAnalytics = {
        campaignId: selectedCampaignId,
        sent: emails_sent_count,
        replies: reply_count,
        opportunities: total_opportunities,
        sequence_started: emails_sent_count,
        sequenceStarted: emails_sent_count,
        open_rate: 0, // Not provided in this endpoint
        openRate: 0,
        click_rate: 0, // Not provided in this endpoint
        clickRate: 0,
        opens: 0, // Not provided in this endpoint
        clicks: 0, // Not provided in this endpoint
        overviewRaw: json,
        // Add new fields
        newLeadsContacted: new_leads_contacted_count,
        repliesUnique: reply_count_unique,
        interested: total_interested,
        opportunityValue: total_opportunity_value,
        bounces: bounced_count,
      };
      
      setAnalytics(mappedData);
    } catch (err: any) {
      console.error("Error loading analytics", err);
      setError(err.message);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  }

  // Use correct field mappings from Instantly API
  const sequenceStarted = analytics?.sequenceStarted ?? 0; // emails_sent_count
  const newLeadsContacted = analytics?.newLeadsContacted ?? 0; // new_leads_contacted_count
  const replies = analytics?.replies ?? 0; // reply_count
  const repliesUnique = analytics?.repliesUnique ?? 0; // reply_count_unique
  const interested = analytics?.interested ?? 0; // total_interested
  const opportunities = analytics?.opportunities ?? 0; // total_opportunities
  const opportunityValue = analytics?.opportunityValue ?? 0; // total_opportunity_value
  const bounces = analytics?.bounces ?? 0; // bounced_count

  if (loading && !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
            <div className="absolute inset-0 h-12 w-12 border-4 border-blue-100 rounded-full mx-auto" />
          </div>
          <p className="text-gray-600 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Hero Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Campaign Analytics</h1>
              <p className="text-gray-600 text-lg">Track performance and engagement metrics across your campaigns</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(e.target.value)}
                className="bg-white border-2 border-gray-200 rounded-xl px-5 py-3 text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-300 transition-colors min-w-[200px]"
              >
                {campaigns.length === 0 ? (
                  <option value="">No campaigns available</option>
                ) : (
                  campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Date Range & Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex gap-2">
                {(['4weeks', '1month', '3months'] as DateRange[]).map((range) => (
                  <button
                    key={range}
                    onClick={() => setDateRange(range)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      dateRange === range
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                    }`}
                  >
                    {range === '4weeks'
                      ? 'Last 4 weeks'
                      : range === '1month'
                        ? 'Last month'
                        : 'Last 3 months'}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={fetchAnalytics}
              disabled={loading || !selectedCampaignId}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-gray-700 border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Analytics
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-red-100 rounded-xl">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-red-900 mb-1">Error loading analytics</p>
                <p className="text-sm text-red-700 mb-2">{error}</p>
                {(error.includes('No analytics rows returned') || error.includes('No analytics / No data')) && (
                  <p className="text-xs text-red-600 mt-2">
                    No analytics data available for this campaign in the selected date range.
                    Try selecting a different date range or verify the campaign ID is correct.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Metrics Cards Grid */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
            <MetricsCard
              title="Sequence Started"
              value={sequenceStarted.toLocaleString()}
              icon={Send}
              iconColor="text-blue-600"
              gradient="from-blue-50 to-indigo-50"
            />
            <MetricsCard
              title="New Leads Contacted"
              value={newLeadsContacted.toLocaleString()}
              icon={Users}
              iconColor="text-cyan-600"
              gradient="from-cyan-50 to-blue-50"
            />
            <MetricsCard
              title="Replies"
              value={replies.toLocaleString()}
              subValue={`${repliesUnique.toLocaleString()} unique`}
              icon={MessageSquare}
              iconColor="text-purple-600"
              gradient="from-purple-50 to-pink-50"
            />
            <MetricsCard
              title="Opportunities"
              value={opportunities.toLocaleString()}
              subValue={opportunityValue > 0 ? `$${opportunityValue.toLocaleString()} value` : undefined}
              icon={Target}
              iconColor="text-green-600"
              gradient="from-green-50 to-emerald-50"
            />
            <MetricsCard
              title="Interested"
              value={interested.toLocaleString()}
              icon={Sparkles}
              iconColor="text-amber-600"
              gradient="from-amber-50 to-yellow-50"
            />
            <MetricsCard
              title="Bounces"
              value={bounces.toLocaleString()}
              icon={AlertCircle}
              iconColor="text-red-600"
              gradient="from-red-50 to-orange-50"
            />
          </div>
        )}

        {!analytics && !loading && !error && (
          <div className="bg-white/80 backdrop-blur-sm border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center shadow-sm">
            <div className="max-w-md mx-auto space-y-4">
              <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                <TrendingUp className="h-10 w-10 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-900 text-xl font-semibold mb-2">No analytics data in this date range</p>
                <p className="text-gray-600 text-sm">
                  This campaign may not have any analytics data yet, or the selected date range doesn't contain any activity.
                </p>
              </div>
              <button
                onClick={fetchAnalytics}
                className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 text-sm font-semibold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40"
              >
                Refresh Analytics
              </button>
            </div>
          </div>
        )}

        {/* Funnel Chart Section */}
        {analytics && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50 shadow-lg mb-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Funnel Overview</h2>
              <p className="text-sm text-gray-600">
                Derived from Instantly aggregate analytics (getCampaignAnalyticsOverview).
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-6">
              <FunnelChart
                data={[
                  { stage: 'Sequence Started', count: sequenceStarted },
                  { stage: 'New Leads Contacted', count: newLeadsContacted },
                  { stage: 'Replies', count: replies },
                  { stage: 'Interested', count: interested },
                  { stage: 'Opportunities', count: opportunities },
                ]}
              />
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-blue-100 rounded-xl">
              <Sparkles className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Daily & Step Analytics</h2>
              <p className="text-sm text-gray-700">
                Instantly's getCampaignAnalyticsOverview endpoint only provides aggregate totals. Daily timelines and step-level analytics are not available with this integration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

