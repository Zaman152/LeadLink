'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
// Card components not used - using custom styled divs for better control
import { LeadTemperatureChart } from '@/components/dashboard/LeadTemperatureChart';
import { RequestAcceptedChart } from '@/components/dashboard/RequestAcceptedChart';
import { InvitationSentChart } from '@/components/dashboard/InvitationSentChart';
import { Search, ArrowUpRight, Users, FolderKanban, Percent } from 'lucide-react';

interface DashboardData {
  totalLeads: number;
  temperatureData: Array<{ name: string; value: number }>;
  requestAcceptedData: Array<{ name: string; value: number }>;
  invitationSentData: Array<{ name: string; value: number }>;
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Fetch all leads data
      const { data: leads, error } = await supabase
        .from('Leads')
        .select('*');

      if (error) {
        console.error('Error fetching leads:', error);
        throw error;
      }

      // Filter out empty rows
      const validLeads = (leads || []).filter((lead: any) => {
        return Object.values(lead).some(
          (value) => value !== null && value !== undefined && value !== ''
        );
      });

      const totalLeads = validLeads.length;

      // Calculate Lead Temperature distribution
      const temperatureCounts: Record<string, number> = {};
      validLeads.forEach((lead: any) => {
        const temp = lead['Lead Temperature']?.toLowerCase() || 'no_response';
        const key = temp === 'no_response' ? 'No Response' : temp.charAt(0).toUpperCase() + temp.slice(1);
        temperatureCounts[key] = (temperatureCounts[key] || 0) + 1;
      });
      const temperatureData = Object.entries(temperatureCounts).map(([name, value]) => ({
        name,
        value,
      }));

      // Calculate Request Accepted? distribution
      const requestAcceptedCounts: Record<string, number> = {
        'Yes': 0,
        'No': 0,
        'Not Set': 0,
      };
      validLeads.forEach((lead: any) => {
        const value = lead['Request Accepted?'];
        if (value === true) {
          requestAcceptedCounts['Yes']++;
        } else if (value === false) {
          requestAcceptedCounts['No']++;
        } else {
          requestAcceptedCounts['Not Set']++;
        }
      });
      const requestAcceptedData = Object.entries(requestAcceptedCounts)
        .filter(([_, count]) => count > 0)
        .map(([name, value]) => ({ name, value }));

      // Calculate Invitation Sent? distribution
      const invitationSentCounts: Record<string, number> = {
        'Yes': 0,
        'No': 0,
        'Not Set': 0,
      };
      validLeads.forEach((lead: any) => {
        const value = lead['Invitation Sent?'];
        if (value === true) {
          invitationSentCounts['Yes']++;
        } else if (value === false) {
          invitationSentCounts['No']++;
        } else {
          invitationSentCounts['Not Set']++;
        }
      });
      const invitationSentData = Object.entries(invitationSentCounts)
        .filter(([_, count]) => count > 0)
        .map(([name, value]) => ({ name, value }));

      setDashboardData({
        totalLeads,
        temperatureData,
        requestAcceptedData,
        invitationSentData,
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-teal-50/30 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute left-0 top-0 w-64 h-64 bg-blue-100/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute right-0 bottom-0 w-96 h-96 bg-teal-100/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
        
        <div className="relative p-8">
          <div className="text-center">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-teal-50/30 relative overflow-hidden">
        <div className="relative p-8">
          <div className="text-center text-destructive">Failed to load dashboard data</div>
        </div>
      </div>
    );
  }

  // Calculate additional metrics for display
  const activeCampaigns = 0; // Placeholder - can be calculated from data if needed
  const conversionRate = dashboardData.requestAcceptedData.find(d => d.name === 'Yes')?.value || 0;
  const totalWithRequests = dashboardData.requestAcceptedData.reduce((sum, d) => sum + d.value, 0);
  const conversionPercentage = totalWithRequests > 0 ? ((conversionRate / totalWithRequests) * 100).toFixed(1) : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-pink-50/20 relative overflow-hidden">
      {/* Decorative background elements - softer pastels */}
      <div className="absolute left-0 top-0 w-96 h-96 bg-blue-100/15 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3"></div>
      <div className="absolute right-0 bottom-0 w-[500px] h-[500px] bg-pink-100/15 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>
      <div className="absolute left-1/2 top-1/2 w-80 h-80 bg-purple-100/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="relative p-5 lg:p-6 space-y-5">
        {/* Header Section - More compact */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back 👋</h1>
            <p className="text-sm text-gray-500 mt-0.5">Here's your leads overview</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search something"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200/80 bg-white/90 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-300 text-sm shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Stats Cards - Pastel colors with arrow icons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Leads */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 border border-emerald-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-5 group cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-emerald-700/80 mb-1.5">Total Leads</p>
                <p className="text-3xl font-bold text-emerald-900 mb-1">{dashboardData.totalLeads.toLocaleString()}</p>
                <p className="text-xs text-emerald-600/70">All records</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="w-11 h-11 rounded-xl bg-emerald-200/50 flex items-center justify-center group-hover:bg-emerald-200/70 transition-colors">
                  <Users className="h-5 w-5 text-emerald-700" />
                </div>
                <button className="w-8 h-8 rounded-full bg-white/80 border border-emerald-200/50 flex items-center justify-center hover:bg-emerald-50 transition-colors shadow-sm">
                  <ArrowUpRight className="h-3.5 w-3.5 text-emerald-700" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Campaigns */}
          <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-5 group cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-amber-700/80 mb-1.5">Active Campaigns</p>
                <p className="text-3xl font-bold text-amber-900 mb-1">{activeCampaigns}</p>
                <p className="text-xs text-amber-600/70">Running now</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="w-11 h-11 rounded-xl bg-amber-200/50 flex items-center justify-center group-hover:bg-amber-200/70 transition-colors">
                  <FolderKanban className="h-5 w-5 text-amber-700" />
                </div>
                <button className="w-8 h-8 rounded-full bg-white/80 border border-amber-200/50 flex items-center justify-center hover:bg-amber-50 transition-colors shadow-sm">
                  <ArrowUpRight className="h-3.5 w-3.5 text-amber-700" />
                </button>
              </div>
            </div>
          </div>

          {/* Conversion Rate */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100/60 border border-purple-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-5 group cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-purple-700/80 mb-1.5">Conversion Rate</p>
                <p className="text-3xl font-bold text-purple-900 mb-1">{conversionPercentage}%</p>
                <p className="text-xs text-purple-600/70">Request accepted</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="w-11 h-11 rounded-xl bg-purple-200/50 flex items-center justify-center group-hover:bg-purple-200/70 transition-colors">
                  <Percent className="h-5 w-5 text-purple-700" />
                </div>
                <button className="w-8 h-8 rounded-full bg-white/80 border border-purple-200/50 flex items-center justify-center hover:bg-purple-50 transition-colors shadow-sm">
                  <ArrowUpRight className="h-3.5 w-3.5 text-purple-700" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid - More compact */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-5">
            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Lead Temperature Chart */}
              <div className="bg-white/90 backdrop-blur-sm border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                <div className="p-4 pb-2 border-b border-gray-100">
                  <h3 className="text-base font-semibold text-gray-900">Lead Temperature</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Distribution overview</p>
                </div>
                <div className="p-4">
                  <LeadTemperatureChart data={dashboardData.temperatureData} />
                </div>
              </div>

              {/* Request Accepted Chart */}
              <div className="bg-white/90 backdrop-blur-sm border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                <div className="p-4 pb-2 border-b border-gray-100">
                  <h3 className="text-base font-semibold text-gray-900">Request Accepted</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Acceptance status</p>
                </div>
                <div className="p-4">
                  <RequestAcceptedChart data={dashboardData.requestAcceptedData} />
                </div>
              </div>
            </div>

            {/* Invitation Sent Chart - Full Width */}
            <div className="bg-white/90 backdrop-blur-sm border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
              <div className="p-4 pb-2 border-b border-gray-100">
                <h3 className="text-base font-semibold text-gray-900">Invitation Sent</h3>
                <p className="text-xs text-gray-500 mt-0.5">Invitation distribution</p>
              </div>
              <div className="p-4">
                <InvitationSentChart data={dashboardData.invitationSentData} />
              </div>
            </div>
          </div>

          {/* Right Column - Calendar Space */}
          <div className="space-y-5">
            <div className="bg-white/90 backdrop-blur-sm border border-gray-200/60 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 pb-2 border-b border-gray-100">
                <h3 className="text-base font-semibold text-gray-900">Calendar</h3>
                <p className="text-xs text-gray-500 mt-0.5">Schedule and events</p>
              </div>
              <div className="p-4">
                <div className="h-[400px] flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200/60 rounded-xl bg-gray-50/50">
                  <p className="text-sm">Calendar will be added here</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

