'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CreateCampaignDialog } from '@/components/campaigns/CreateCampaignDialog';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Campaign {
  id: string;
  name: string;
  status: number;
  [key: string]: any;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCampaigns();
  }, []);

  useEffect(() => {
    filterCampaigns();
  }, [campaigns, statusFilter, searchQuery]);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Fetching campaigns...');
      
      const response = await fetch('/api/instantly/campaigns');
      console.log('📡 Response:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch campaigns: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Campaigns API response:', data);
      
      // Handle new API response format
      if (data.ok && data.raw) {
        const items = data.raw.items || [];
        console.log('📊 Campaigns fetched:', items.length);
        console.log('📄 Next cursor token:', data.raw.next_starting_after);
        
        if (items.length > 0) {
          setCampaigns(items);
        } else {
          setError('No campaigns found. Please create a campaign first.');
        }
      } else if (data.items) {
        // Fallback to old format
        setCampaigns(data.items);
      } else if (Array.isArray(data)) {
        setCampaigns(data);
      } else {
        setError('Unexpected response format from API');
      }
    } catch (err: any) {
      console.error('❌ Error loading campaigns:', err);
      setError(err.message || 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const filterCampaigns = () => {
    let filtered = [...campaigns];

    // Apply status filter
    if (statusFilter !== 'all') {
      const statusMap: Record<string, number> = {
        active: 1,
        paused: 2,
        completed: 3,
        draft: 0,
      };
      filtered = filtered.filter(c => c.status === statusMap[statusFilter]);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.name?.toLowerCase().includes(query)
      );
    }

    setFilteredCampaigns(filtered);
  };

  const getStatusBadge = (status: number) => {
    const statusMap: Record<number, { label: string; className: string }> = {
      0: { label: 'Draft', className: 'bg-gray-100 text-gray-800' },
      1: { label: 'Active', className: 'bg-pastel-mint text-gray-800' },
      2: { label: 'Paused', className: 'bg-pastel-yellow text-gray-800' },
      3: { label: 'Completed', className: 'bg-pastel-purple text-gray-800' },
    };

    const statusInfo = statusMap[status] || statusMap[0];
    
    return (
      <span className={`px-3 py-1 rounded-xl text-xs font-medium ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    );
  };

  const handleCreateSuccess = () => {
    loadCampaigns();
  };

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

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
            <p className="text-gray-600 mt-1">Manage your email outreach campaigns</p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
        </div>

        {/* Filters */}
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-pastel-pink/50 border border-pastel-pink/50 rounded-xl p-4 mb-6">
            <p className="text-red-800">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={loadCampaigns}
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Campaigns Grid */}
        {filteredCampaigns.length === 0 && !loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">
              {campaigns.length === 0 
                ? 'No campaigns found. Create your first campaign to get started.'
                : 'No campaigns match your filters.'}
            </p>
            {campaigns.length === 0 && (
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign, index) => {
              const pastelColors = [
                'bg-pastel-mint border-pastel-mint/50',
                'bg-pastel-pink border-pastel-pink/50',
                'bg-pastel-yellow border-pastel-yellow/50',
                'bg-pastel-purple border-pastel-purple/50',
              ];
              const colorClass = pastelColors[index % pastelColors.length];
              return (
              <Link key={campaign.id} href={`/campaigns/${campaign.id}/analytics`}>
                <Card className={`${colorClass} hover:shadow-md transition-shadow cursor-pointer h-full`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{campaign.name}</CardTitle>
                      {getStatusBadge(campaign.status)}
                    </div>
                    <CardDescription>
                      Campaign ID: {campaign.id}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {campaign.leads_count !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Leads:</span>
                          <span className="font-medium">{campaign.leads_count}</span>
                        </div>
                      )}
                      {campaign.emails_sent_count !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Emails Sent:</span>
                          <span className="font-medium">{campaign.emails_sent_count}</span>
                        </div>
                      )}
                      {campaign.created_at && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Created:</span>
                          <span className="font-medium">
                            {new Date(campaign.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Campaign Dialog */}
      <CreateCampaignDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
}
