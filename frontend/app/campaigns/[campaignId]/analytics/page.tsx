'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MetricsCard } from '@/components/campaigns/MetricsCard';
import { FunnelChart } from '@/components/campaigns/FunnelChart';
import { InstantlyCampaignAnalytics } from '@/lib/instantly-types';
import { RefreshCw, Send, Users, MessageSquare, Target, AlertCircle, Sparkles, Calendar, TrendingUp } from 'lucide-react';

export default function CampaignAnalyticsPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;
  const [analytics, setAnalytics] = useState<InstantlyCampaignAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<'7' | '30' | '90'>('30');

  useEffect(() => {
    if (campaignId) {
      fetchAnalytics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId, dateRange]);

  // Helper function to check if analytics data is empty
  const isEmptyAnalytics = (analytics: any) => {
    if (!analytics || typeof analytics !== "object") return true;
    // Check if ANY metric has a non-zero value
    return !Object.values(analytics).some(
      (value) => typeof value === "number" && value > 0
    );
  };

  async function fetchAnalytics() {
    try {
      setError(null);
      setLoading(true);

      const endDate = new Date().toISOString().split('T')[0];
      const start = new Date();
      const days = dateRange === '7' ? 7 : dateRange === '90' ? 90 : 30;
      start.setDate(start.getDate() - days);
      const startDate = start.toISOString().split('T')[0];

      const res = await fetch(
        `/api/instantly/analytics/overview?id=${campaignId}&start_date=${startDate}&end_date=${endDate}`
      );

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Failed fetching analytics");
      }

      const json = await res.json();
      console.log('[Campaign Analytics] Received data:', json);
      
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
        campaignId: campaignId,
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

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto" />
          </div>
          <p className="text-gray-600 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-8 shadow-sm">
        <div className="text-center space-y-4">
          <div className="p-3 bg-red-100 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <div>
            <p className="text-red-900 font-semibold text-lg mb-2">{error}</p>
            <p className="text-red-700 text-sm">
              {(error.includes('No analytics rows returned') || error.includes('No analytics / No data'))
                ? 'No analytics data available for this campaign in the selected date range. Try selecting a different date range.'
                : 'Please verify the Instantly campaign ID and try again.'}
            </p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl hover:from-red-700 hover:to-orange-700 transition-all duration-200 text-sm font-semibold shadow-lg shadow-red-500/30"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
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
    );
  }

  // Use correct field mappings from Instantly API
  const sequenceStarted = analytics.sequenceStarted ?? 0; // emails_sent_count
  const newLeadsContacted = analytics.newLeadsContacted ?? 0; // new_leads_contacted_count
  const replies = analytics.replies ?? 0; // reply_count
  const repliesUnique = analytics.repliesUnique ?? 0; // reply_count_unique
  const interested = analytics.interested ?? 0; // total_interested
  const opportunities = analytics.opportunities ?? 0; // total_opportunities
  const opportunityValue = analytics.opportunityValue ?? 0; // total_opportunity_value
  const bounces = analytics.bounces ?? 0; // bounced_count

  return (
    <div className="space-y-6 bg-gradient-to-br from-gray-50 via-white to-gray-50 min-h-screen p-6">
      {/* Header Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Campaign Analytics</h2>
            <p className="text-gray-600">Performance metrics and engagement insights</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              {(['7', '30', '90'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    dateRange === range
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                  }`}
                >
                  {range === '7' ? 'Last 7 days' : range === '30' ? 'Last 30 days' : 'Last 90 days'}
                </button>
              ))}
            </div>
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-gray-700 border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
          title="Interested" 
          value={interested.toLocaleString()} 
          icon={Sparkles}
          iconColor="text-amber-600"
          gradient="from-amber-50 to-yellow-50"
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
          title="Bounces" 
          value={bounces.toLocaleString()} 
          icon={AlertCircle}
          iconColor="text-red-600"
          gradient="from-red-50 to-orange-50"
        />
      </div>

      {/* Funnel Chart Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50 shadow-lg">
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Campaign Funnel</h3>
          <p className="text-sm text-gray-600">Visual representation of your campaign conversion funnel</p>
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

      {/* Info Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Sparkles className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Additional Metrics</h3>
            <p className="text-sm text-gray-700">
              Instantly's getCampaignAnalyticsOverview endpoint currently provides aggregate totals only.
              Daily and step-level analytics are not available with this integration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

