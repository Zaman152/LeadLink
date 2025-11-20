'use client';

import { useState, useEffect } from 'react';
import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { TrendingUp, Users, Mail, Calendar, Settings, Play, Pause, GitBranch } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Campaign {
  id: string;
  name: string;
  status: number;
  [key: string]: any;
}

export default function CampaignLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const campaignId = params.campaignId as string;
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadCampaign();
  }, [campaignId]);

  const loadCampaign = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/instantly/campaign/${campaignId}`);
      if (response.ok) {
        const json = await response.json();
        // Handle new API response format
        const campaignData = json.ok && json.raw ? json.raw : json;
        setCampaign(campaignData);
      }
    } catch (err) {
      console.error('Error loading campaign:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePauseCampaign = async () => {
    if (!campaign) return;
    setActionLoading(true);
    try {
      const response = await fetch(`/api/instantly/campaign/${campaignId}/pause`, {
        method: 'POST',
      });
      if (response.ok) {
        await loadCampaign();
      }
    } catch (err) {
      console.error('Error pausing campaign:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivateCampaign = async () => {
    if (!campaign) return;
    setActionLoading(true);
    try {
      const response = await fetch(`/api/instantly/campaign/${campaignId}/activate`, {
        method: 'POST',
      });
      if (response.ok) {
        await loadCampaign();
      }
    } catch (err) {
      console.error('Error activating campaign:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, href: `/campaigns/${campaignId}/analytics` },
    { id: 'leads', label: 'Leads', icon: Users, href: `/campaigns/${campaignId}/leads` },
    { id: 'sequences', label: 'Sequences', icon: Mail, href: `/campaigns/${campaignId}/sequences` },
    { id: 'subsequences', label: 'Subsequences', icon: GitBranch, href: `/campaigns/${campaignId}/subsequences` },
    { id: 'schedule', label: 'Schedule', icon: Calendar, href: `/campaigns/${campaignId}/schedule` },
    { id: 'options', label: 'Options', icon: Settings, href: `/campaigns/${campaignId}/options` },
  ];

  const getStatusBadge = (status: number) => {
    const statusMap: Record<number, { label: string; className: string }> = {
      0: { label: 'Draft', className: 'bg-gray-100 text-gray-800' },
      1: { label: 'Active', className: 'bg-pastel-mint text-gray-800' },
      2: { label: 'Paused', className: 'bg-pastel-yellow text-gray-800' },
      3: { label: 'Completed', className: 'bg-pastel-purple text-gray-800' },
    };
    const statusInfo = statusMap[status] || statusMap[0];
    return (
      <span className={`px-3 py-1 rounded-xl text-sm font-medium ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Campaign not found</p>
          <Link href="/campaigns">
            <Button variant="outline">Back to Campaigns</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Link href="/campaigns" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
                ← Back to Campaigns
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge(campaign.status)}
              {campaign.status === 1 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePauseCampaign}
                  disabled={actionLoading}
                >
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleActivateCampaign}
                  disabled={actionLoading}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Activate
                </Button>
              )}
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="flex space-x-8 border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={`
                    flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                    ${isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Page Content */}
      <div className="max-w-7xl mx-auto p-6">
        {children}
      </div>
    </div>
  );
}

