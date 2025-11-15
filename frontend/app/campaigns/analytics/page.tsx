'use client';

import { useEffect, useState, useMemo } from 'react';
import { 
  InstantlyCampaign, 
  AnalyticsOverview, 
  DailyAnalytics, 
  StepAnalytics 
} from '@/lib/instantly-types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Send, 
  MailOpen, 
  MousePointerClick, 
  TrendingUp, 
  DollarSign,
  Calendar,
  BarChart3,
  Loader2
} from 'lucide-react';
import { format, subDays, subWeeks, subMonths, startOfDay } from 'date-fns';

type DateRange = '4weeks' | '1month' | '3months' | 'custom';

export default function CampaignAnalyticsPage() {
  const [campaigns, setCampaigns] = useState<InstantlyCampaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [dateRange, setDateRange] = useState<DateRange>('4weeks');
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [dailyData, setDailyData] = useState<DailyAnalytics[]>([]);
  const [stepData, setStepData] = useState<StepAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate date range
  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    let start: Date;
    
    switch (dateRange) {
      case '4weeks':
        start = subWeeks(end, 4);
        break;
      case '1month':
        start = subMonths(end, 1);
        break;
      case '3months':
        start = subMonths(end, 3);
        break;
      default:
        start = subWeeks(end, 4);
    }
    
    return {
      startDate: format(startOfDay(start), 'yyyy-MM-dd'),
      endDate: format(startOfDay(end), 'yyyy-MM-dd'),
    };
  }, [dateRange]);

  // Fetch campaigns list
  useEffect(() => {
    fetchCampaigns();
  }, []);

  // Fetch analytics when campaign or date range changes
  useEffect(() => {
    if (selectedCampaignId) {
      fetchAnalytics();
    }
  }, [selectedCampaignId, startDate, endDate]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching campaigns from /api/instantly/campaigns');
      
      const response = await fetch('/api/instantly/campaigns');
      console.log('Campaigns API response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Campaigns API error:', response.status, errorText);
        throw new Error(`Failed to fetch campaigns: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Campaigns data received:', data);
      
      // Handle different response formats
      const campaignsList = Array.isArray(data) 
        ? data 
        : data.campaigns || data.results || data.data || [];
      
      console.log('Processed campaigns list:', campaignsList);
      setCampaigns(campaignsList);
      
      if (campaignsList.length > 0) {
        setSelectedCampaignId(campaignsList[0].id);
      } else {
        setError('No campaigns found. Please create a campaign in Instantly.ai first.');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load campaigns';
      setError(errorMessage);
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    if (!selectedCampaignId) return;
    
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching analytics for campaign:', selectedCampaignId, 'Date range:', startDate, 'to', endDate);

      // Fetch overview
      const overviewUrl = `/api/instantly/analytics/overview?campaign_id=${selectedCampaignId}&start_date=${startDate}&end_date=${endDate}`;
      console.log('Fetching overview from:', overviewUrl);
      const overviewRes = await fetch(overviewUrl);
      if (overviewRes.ok) {
        const overviewData = await overviewRes.json();
        console.log('Overview data:', overviewData);
        setOverview(overviewData);
      } else {
        const errorText = await overviewRes.text();
        console.error('Overview API error:', overviewRes.status, errorText);
      }

      // Fetch daily analytics
      const dailyUrl = `/api/instantly/analytics/daily?campaign_id=${selectedCampaignId}&start_date=${startDate}&end_date=${endDate}`;
      console.log('Fetching daily analytics from:', dailyUrl);
      const dailyRes = await fetch(dailyUrl);
      if (dailyRes.ok) {
        const dailyData = await dailyRes.json();
        console.log('Daily data:', dailyData);
        setDailyData(Array.isArray(dailyData) ? dailyData : dailyData.data || []);
      } else {
        const errorText = await dailyRes.text();
        console.error('Daily analytics API error:', dailyRes.status, errorText);
      }

      // Fetch step analytics
      const stepsUrl = `/api/instantly/analytics/steps?campaign_id=${selectedCampaignId}&start_date=${startDate}&end_date=${endDate}`;
      console.log('Fetching step analytics from:', stepsUrl);
      const stepsRes = await fetch(stepsUrl);
      if (stepsRes.ok) {
        const stepsData = await stepsRes.json();
        console.log('Steps data:', stepsData);
        setStepData(Array.isArray(stepsData) ? stepsData : stepsData.data || []);
      } else {
        const errorText = await stepsRes.text();
        console.error('Step analytics API error:', stepsRes.status, errorText);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load analytics';
      setError(errorMessage);
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectedCampaign = campaigns.find(c => c.id === selectedCampaignId);
  const isActive = selectedCampaign?.status === 1;

  // Calculate metrics
  const openRate = overview?.sent 
    ? ((overview.unique_opened / overview.sent) * 100).toFixed(1)
    : '0';
  const clickRate = overview?.sent 
    ? ((overview.unique_clicked / overview.sent) * 100).toFixed(1)
    : '0';

  // Format chart data
  const chartData = dailyData.map(day => ({
    date: format(new Date(day.date), 'MMM d'),
    'Sent': day.sent,
    'Total opens': day.opened,
    'Unique opens': day.unique_opened,
    'Total replies': day.replies,
    'Unique replies': day.unique_replies,
    'Total clicks': day.clicks,
    'Unique clicks': day.unique_clicks,
  }));

  const chartColors = {
    'Sent': '#3b82f6',
    'Total opens': '#8b5cf6',
    'Unique opens': '#a855f7',
    'Total replies': '#10b981',
    'Unique replies': '#34d399',
    'Total clicks': '#f59e0b',
    'Unique clicks': '#fbbf24',
  };

  if (loading && !overview) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-white mx-auto mb-4" />
          <p className="text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Campaign Analytics</h1>
            <p className="text-gray-400">Track performance and engagement metrics</p>
          </div>
          
          {/* Campaign Selector */}
          <div className="flex items-center gap-3">
            <select
              value={selectedCampaignId}
              onChange={(e) => setSelectedCampaignId(e.target.value)}
              className="bg-[#2a2a2a] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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

            {/* Status Badge */}
            {selectedCampaign && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isActive
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-gray-700 text-gray-400 border border-gray-600'
                }`}
              >
                {isActive ? 'Active' : 'Paused'}
              </span>
            )}
          </div>
        </div>

        {/* Date Range Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <div className="flex gap-2">
            {(['4weeks', '1month', '3months'] as DateRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  dateRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#2a2a2a] text-gray-300 hover:bg-[#333]'
                }`}
              >
                {range === '4weeks' ? 'Last 4 weeks' : range === '1month' ? 'Last month' : 'Last 3 months'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400">
            Error: {error}
          </div>
        )}

        {/* Metrics Cards */}
        {overview && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Sequence Started */}
            <div className="bg-[#2a2a2a] rounded-lg p-5 border border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Send className="h-5 w-5 text-blue-400" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">Sequence Started</p>
              <p className="text-2xl font-bold">{overview.sent.toLocaleString()}</p>
            </div>

            {/* Open Rate */}
            <div className="bg-[#2a2a2a] rounded-lg p-5 border border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <MailOpen className="h-5 w-5 text-purple-400" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">Open Rate</p>
              <p className="text-2xl font-bold">{openRate}%</p>
              <p className="text-xs text-gray-500 mt-1">
                {overview.unique_opened.toLocaleString()} unique opens
              </p>
            </div>

            {/* Click Rate */}
            <div className="bg-[#2a2a2a] rounded-lg p-5 border border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-amber-500/20 rounded-lg">
                  <MousePointerClick className="h-5 w-5 text-amber-400" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">Click Rate</p>
              <p className="text-2xl font-bold">{clickRate}%</p>
              <p className="text-xs text-gray-500 mt-1">
                {overview.unique_clicked.toLocaleString()} unique clicks
              </p>
            </div>

            {/* Opportunities */}
            <div className="bg-[#2a2a2a] rounded-lg p-5 border border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-400" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">Opportunities</p>
              <p className="text-2xl font-bold">{overview.opportunities.toLocaleString()}</p>
              {overview.conversion_value && (
                <p className="text-xs text-gray-500 mt-1">
                  ${overview.conversion_value.toLocaleString()}
                </p>
              )}
            </div>

            {/* Conversions */}
            <div className="bg-[#2a2a2a] rounded-lg p-5 border border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <DollarSign className="h-5 w-5 text-emerald-400" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">Conversions</p>
              <p className="text-2xl font-bold">{overview.conversions.toLocaleString()}</p>
            </div>
          </div>
        )}

        {/* Area Chart */}
        {chartData.length > 0 && (
          <div className="bg-[#2a2a2a] rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Daily Analytics
              </h2>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={chartData}>
                <defs>
                  {Object.entries(chartColors).map(([key, color]) => (
                    <linearGradient key={key} id={`color${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.8} />
                      <stop offset="95%" stopColor={color} stopOpacity={0.1} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a1a',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="Sent"
                  stackId="1"
                  stroke={chartColors['Sent']}
                  fill={`url(#colorSent)`}
                />
                <Area
                  type="monotone"
                  dataKey="Total opens"
                  stackId="2"
                  stroke={chartColors['Total opens']}
                  fill={`url(#colorTotal opens)`}
                />
                <Area
                  type="monotone"
                  dataKey="Unique opens"
                  stackId="2"
                  stroke={chartColors['Unique opens']}
                  fill={`url(#colorUnique opens)`}
                />
                <Area
                  type="monotone"
                  dataKey="Total replies"
                  stackId="3"
                  stroke={chartColors['Total replies']}
                  fill={`url(#colorTotal replies)`}
                />
                <Area
                  type="monotone"
                  dataKey="Unique replies"
                  stackId="3"
                  stroke={chartColors['Unique replies']}
                  fill={`url(#colorUnique replies)`}
                />
                <Area
                  type="monotone"
                  dataKey="Total clicks"
                  stackId="4"
                  stroke={chartColors['Total clicks']}
                  fill={`url(#colorTotal clicks)`}
                />
                <Area
                  type="monotone"
                  dataKey="Unique clicks"
                  stackId="4"
                  stroke={chartColors['Unique clicks']}
                  fill={`url(#colorUnique clicks)`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Step Analytics Table */}
        {stepData.length > 0 && (
          <div className="bg-[#2a2a2a] rounded-lg border border-gray-800 overflow-hidden">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-xl font-semibold">Step Analytics</h2>
              <p className="text-sm text-gray-400 mt-1">Performance breakdown by email step</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#1a1a1a] border-b border-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      STEP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      SENT
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      OPENED
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      REPLIED
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      CLICKED
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      OPPORTUNITIES
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {stepData.map((step, index) => (
                    <tr key={`${step.step}-${step.variant}-${index}`} className="hover:bg-[#333] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        Step {step.step}
                        {step.variant !== '0' && ` (Variant ${step.variant})`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {step.sent.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {step.unique_opened.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {step.unique_replies.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {step.unique_clicks.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {step.opportunities?.toLocaleString() || '0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!overview && !loading && (
          <div className="text-center py-12 text-gray-400">
            <p>Select a campaign to view analytics</p>
          </div>
        )}
      </div>
    </div>
  );
}

