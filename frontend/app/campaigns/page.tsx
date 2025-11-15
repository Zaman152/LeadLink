'use client';

import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, Users, Mail, Calendar, Settings, GitBranch } from 'lucide-react';
import { CampaignSelector } from '@/components/campaigns/CampaignSelector';
import { AnalyticsTab } from '@/components/campaigns/AnalyticsTab';
import { LeadsTab } from '@/components/campaigns/LeadsTab';
import { SequencesTab } from '@/components/campaigns/SequencesTab';
import { ScheduleTab } from '@/components/campaigns/ScheduleTab';
import { OptionsTab } from '@/components/campaigns/OptionsTab';
import { SubsequencesTab } from '@/components/campaigns/SubsequencesTab';

type Tab = 'analytics' | 'leads' | 'sequences' | 'schedule' | 'options' | 'subsequences';

interface Campaign {
  id: string;
  name: string;
  status: number;
  [key: string]: any;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('analytics');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Analytics data states
  const [analyticsOverview, setAnalyticsOverview] = useState<any>(null);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [stepData, setStepData] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [campaignDetails, setCampaignDetails] = useState<any>(null);
  const [subsequences, setSubsequences] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | null>(null);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaignData = useCallback(async (campaignId: string) => {
    try {
      setDataLoading(true);
      
      // Load data based on active tab
      if (activeTab === 'analytics') {
        const endDate = dateRange?.end || new Date().toISOString().split('T')[0];
        const startDate = dateRange?.start || (() => {
          const d = new Date();
          d.setDate(d.getDate() - 30);
          return d.toISOString().split('T')[0];
        })();
        
        const [overviewRes, dailyRes, stepsRes] = await Promise.all([
          fetch(`/api/instantly/analytics/overview?id=${campaignId}&start_date=${startDate}&end_date=${endDate}`),
          fetch(`/api/instantly/analytics/daily?campaign_id=${campaignId}&start_date=${startDate}&end_date=${endDate}`),
          fetch(`/api/instantly/analytics/steps?campaign_id=${campaignId}`)
        ]);

        if (overviewRes.ok) {
          const overview = await overviewRes.json();
          setAnalyticsOverview(overview);
        }
        
        if (dailyRes.ok) {
          const daily = await dailyRes.json();
          setDailyData(Array.isArray(daily) ? daily : []);
        }
        
        if (stepsRes.ok) {
          const steps = await stepsRes.json();
          setStepData(Array.isArray(steps) ? steps : []);
        }
      } else if (activeTab === 'leads') {
        const response = await fetch('/api/instantly/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filters: { campaign_id: [campaignId] },
            limit: 100
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          setLeads(data.items || []);
        }
      } else if (activeTab === 'sequences' || activeTab === 'schedule' || activeTab === 'options') {
        const response = await fetch(`/api/instantly/campaign/${campaignId}`);
        
        if (response.ok) {
          const details = await response.json();
          setCampaignDetails(details);
        }
      } else if (activeTab === 'subsequences') {
        const response = await fetch(`/api/instantly/subsequences?parent_campaign=${campaignId}`);
        
        if (response.ok) {
          const data = await response.json();
          setSubsequences(data.items || []);
        }
      }
    } catch (err) {
      console.error('Error loading campaign data:', err);
    } finally {
      setDataLoading(false);
    }
  }, [activeTab, dateRange]);

  useEffect(() => {
    if (selectedCampaign) {
      loadCampaignData(selectedCampaign.id);
    }
  }, [selectedCampaign, loadCampaignData]);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching campaigns...');
      
      const response = await fetch('/api/instantly/campaigns?status=1');
      console.log('📡 Response:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch campaigns: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Campaigns data:', data);
      
      if (data.items && data.items.length > 0) {
        setCampaigns(data.items);
        setSelectedCampaign(data.items[0]);
      } else {
        setError('No campaigns found. Please create a campaign in Instantly.ai first.');
      }
    } catch (err: any) {
      console.error('❌ Error loading campaigns:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'leads', label: 'Leads', icon: Users },
    { id: 'sequences', label: 'Sequences', icon: Mail },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'options', label: 'Options', icon: Settings },
    { id: 'subsequences', label: 'Subsequences', icon: GitBranch },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading campaigns...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-red-600 text-xl mb-4">⚠️ Error</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={loadCampaigns}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
          
          {/* Campaign Selector */}
          {campaigns.length > 0 && (
            <CampaignSelector
              campaigns={campaigns}
              selectedCampaign={selectedCampaign}
              onSelect={setSelectedCampaign}
            />
          )}
        </div>

        {/* Campaign Status Badge */}
        {selectedCampaign && (
          <div className="mb-4 flex items-center gap-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              selectedCampaign.status === 1 
                ? 'bg-blue-100 text-blue-800' 
                : selectedCampaign.status === 2
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {selectedCampaign.status === 1 ? '● Active' : selectedCampaign.status === 2 ? '○ Paused' : '○ Draft'}
            </span>
            <span className="text-gray-600 text-sm">0%</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`
                      flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                      ${activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {dataLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading...</p>
              </div>
            ) : (
              <>
                {activeTab === 'analytics' && analyticsOverview && (
                  <AnalyticsTab 
                    overview={analyticsOverview}
                    dailyData={dailyData}
                    stepData={stepData}
                    campaignId={selectedCampaign?.id || ''}
                    onDateRangeChange={(start, end) => {
                      setDateRange({ start, end });
                    }}
                  />
                )}
                {activeTab === 'leads' && (
                  <LeadsTab leads={leads} loading={dataLoading} />
                )}
                {activeTab === 'sequences' && campaignDetails && (
                  <SequencesTab campaign={campaignDetails} />
                )}
                {activeTab === 'schedule' && campaignDetails && (
                  <ScheduleTab campaign={campaignDetails} />
                )}
                {activeTab === 'options' && campaignDetails && (
                  <OptionsTab campaign={campaignDetails} />
                )}
                {activeTab === 'subsequences' && (
                  <SubsequencesTab subsequences={subsequences} loading={dataLoading} />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
