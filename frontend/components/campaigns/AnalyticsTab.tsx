'use client';

import { useState } from 'react';
import { MetricsCard } from './MetricsCard';
import { AnalyticsChart } from './AnalyticsChart';
import { StepAnalyticsTable } from './StepAnalyticsTable';
import { FunnelChart } from './FunnelChart';

interface AnalyticsTabProps {
  overview: any;
  dailyData: any[];
  stepData: any[];
  campaignId: string;
  onDateRangeChange?: (startDate: string, endDate: string) => void;
}

export function AnalyticsTab({ overview, dailyData, stepData, campaignId, onDateRangeChange }: AnalyticsTabProps) {
  const [dateRange, setDateRange] = useState('30'); // Default to 30 days

  const handleDateRangeChange = (range: string) => {
    setDateRange(range);
    
    if (onDateRangeChange) {
      const endDate = new Date();
      const startDate = new Date();
      
      switch (range) {
        case '7':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '30':
          startDate.setDate(endDate.getDate() - 30);
          break;
        case '90':
          startDate.setDate(endDate.getDate() - 90);
          break;
        default:
          startDate.setDate(endDate.getDate() - 30);
      }
      
      onDateRangeChange(
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      );
    }
  };
  if (!overview) {
    return (
      <div className="text-center py-8 text-gray-500">
        Loading analytics...
      </div>
    );
  }

  const emailsSent = overview.emails_sent_count || overview.sent || 0;
  const opened = overview.open_count_unique || overview.unique_opened || 0;
  const clicked = overview.link_click_count_unique || overview.unique_clicked || 0;
  const opportunities = overview.total_opportunities || overview.opportunities || 0;
  const opportunityValue = overview.total_opportunity_value || 0;

  const openRate = emailsSent > 0 ? ((opened / emailsSent) * 100).toFixed(1) : '0.0';
  const clickRate = emailsSent > 0 ? ((clicked / emailsSent) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      {/* Date Range Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Analytics</h2>
        <div className="flex gap-2">
          <button
            onClick={() => handleDateRangeChange('7')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              dateRange === '7'
                ? 'bg-pastel-mint text-gray-800'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-pastel-mint/20'
            }`}
          >
            Last 7 days
          </button>
          <button
            onClick={() => handleDateRangeChange('30')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              dateRange === '30'
                ? 'bg-pastel-mint text-gray-800'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-pastel-mint/20'
            }`}
          >
            Last 30 days
          </button>
          <button
            onClick={() => handleDateRangeChange('90')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              dateRange === '90'
                ? 'bg-pastel-mint text-gray-800'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-pastel-mint/20'
            }`}
          >
            Last 90 days
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricsCard 
          title="Sequence Started"
          value={emailsSent}
        />
        <MetricsCard 
          title="Open Rate"
          value={`${openRate}%`}
          subValue={`${opened} opened`}
        />
        <MetricsCard 
          title="Click Rate"
          value={`${clickRate}%`}
          subValue={`${clicked} clicked`}
        />
        <MetricsCard 
          title="Opportunities"
          value={opportunities}
          subValue={opportunityValue > 0 ? `$${opportunityValue.toLocaleString()}` : undefined}
        />
      </div>

      {/* Analytics Chart */}
      {dailyData && dailyData.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">Performance Over Time</h3>
          <AnalyticsChart data={dailyData} />
        </div>
      )}

      {/* Funnel Chart */}
      {overview && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">Campaign Funnel</h3>
          <FunnelChart
            data={[
              {
                stage: 'Leads',
                count: overview.leads_count || overview.emails_sent_count || 0,
              },
              {
                stage: 'Sent',
                count: overview.emails_sent_count || overview.sent || 0,
              },
              {
                stage: 'Opened',
                count: overview.open_count_unique || overview.unique_opened || 0,
              },
              {
                stage: 'Replied',
                count: overview.reply_count_unique || overview.unique_replied || 0,
              },
              {
                stage: 'Opportunities',
                count: overview.total_opportunities || overview.opportunities || 0,
              },
            ]}
          />
        </div>
      )}

      {/* Step Analytics Table */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Step Analytics</h3>
        <StepAnalyticsTable data={stepData || []} />
      </div>
    </div>
  );
}

