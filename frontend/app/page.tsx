'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { LeadTemperatureChart } from '@/components/dashboard/LeadTemperatureChart';
import { RequestAcceptedChart } from '@/components/dashboard/RequestAcceptedChart';
import { InvitationSentChart } from '@/components/dashboard/InvitationSentChart';
import CalendarWidget from '@/components/dashboard/CalendarWidget';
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
      const { data: leads, error } = await supabase
        .from('Leads')
        .select('*');

      if (error) {
        console.error('Error fetching leads:', error);
        throw error;
      }

      const validLeads = (leads || []).filter((lead: any) => {
        return Object.values(lead).some(
          (value) => value !== null && value !== undefined && value !== ''
        );
      });

      const totalLeads = validLeads.length;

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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto" />
          </div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-sm border-2 border-red-200 rounded-2xl p-8 shadow-sm">
          <p className="text-red-600 font-semibold text-lg">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const activeCampaigns = 0;
  const conversionRate = dashboardData.requestAcceptedData.find(d => d.name === 'Yes')?.value || 0;
  const totalWithRequests = dashboardData.requestAcceptedData.reduce((sum, d) => sum + d.value, 0);
  const conversionPercentage = totalWithRequests > 0 ? ((conversionRate / totalWithRequests) * 100).toFixed(1) : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Hero Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Welcome back 👋</h1>
              <p className="text-gray-600 text-lg">Your dashboard overview and insights</p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search something..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium shadow-sm hover:border-gray-300 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Stats Cards - Enhanced Design */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          {/* Total Leads - Mint Green */}
          <div className="group relative bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200/50 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200/20 rounded-full -mr-16 -mt-16" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-emerald-600" />
                  <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Total Leads</p>
                </div>
                <p className="text-4xl font-bold text-gray-900 mb-1 tracking-tight">{dashboardData.totalLeads.toLocaleString()}</p>
              </div>
              <button className="w-12 h-12 rounded-xl bg-white/80 backdrop-blur-sm border border-emerald-200 flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-200 shadow-md">
                <ArrowUpRight className="h-5 w-5 text-emerald-600" />
              </button>
            </div>
          </div>

          {/* Active Campaigns - Yellow */}
          <div className="group relative bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-200/50 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-200/20 rounded-full -mr-16 -mt-16" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <FolderKanban className="h-5 w-5 text-amber-600" />
                  <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Active Campaigns</p>
                </div>
                <p className="text-4xl font-bold text-gray-900 mb-1 tracking-tight">{activeCampaigns}</p>
              </div>
              <button className="w-12 h-12 rounded-xl bg-white/80 backdrop-blur-sm border border-amber-200 flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-200 shadow-md">
                <ArrowUpRight className="h-5 w-5 text-amber-600" />
              </button>
            </div>
          </div>

          {/* Conversion Rate - Purple */}
          <div className="group relative bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200/50 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/20 rounded-full -mr-16 -mt-16" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Percent className="h-5 w-5 text-purple-600" />
                  <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Conversion Rate</p>
                </div>
                <p className="text-4xl font-bold text-gray-900 mb-1 tracking-tight">{conversionPercentage}%</p>
              </div>
              <button className="w-12 h-12 rounded-xl bg-white/80 backdrop-blur-sm border border-purple-200 flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-200 shadow-md">
                <ArrowUpRight className="h-5 w-5 text-purple-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Lead Temperature Chart */}
              <div className="bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <h3 className="text-lg font-bold text-gray-900">Lead Temperature</h3>
                  <p className="text-sm text-gray-600 mt-1">Distribution overview</p>
                </div>
                <div className="p-6">
                  <LeadTemperatureChart data={dashboardData.temperatureData} />
                </div>
              </div>

              {/* Request Accepted Chart */}
              <div className="bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
                  <h3 className="text-lg font-bold text-gray-900">Request Accepted</h3>
                  <p className="text-sm text-gray-600 mt-1">Acceptance status</p>
                </div>
                <div className="p-6">
                  <RequestAcceptedChart data={dashboardData.requestAcceptedData} />
                </div>
              </div>
            </div>

            {/* Invitation Sent Chart - Full Width */}
            <div className="bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
                <h3 className="text-lg font-bold text-gray-900">Invitation Sent</h3>
                <p className="text-sm text-gray-600 mt-1">Invitation distribution</p>
              </div>
              <div className="p-6">
                <InvitationSentChart data={dashboardData.invitationSentData} />
              </div>
            </div>
          </div>

          {/* Right Column - Calendar Space */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-cyan-50 to-blue-50">
                <h3 className="text-lg font-bold text-gray-900">Calendar</h3>
                <p className="text-sm text-gray-600 mt-1">Schedule and events</p>
              </div>
              <div className="p-6">
                <CalendarWidget />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
