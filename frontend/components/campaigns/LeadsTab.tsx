'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Lead {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  status?: string;
  sequence_step?: number;
  replies?: number;
  last_activity?: string;
  [key: string]: any;
}

interface LeadsTabProps {
  leads: Lead[];
  loading?: boolean;
  campaignId?: string;
  onRefresh?: () => void;
}

export function LeadsTab({ leads, loading, campaignId, onRefresh }: LeadsTabProps) {
  const [movingLead, setMovingLead] = useState<string | null>(null);

  const getStatusBadge = (status?: string | number | any) => {
    // Convert status to string safely
    const statusStr = status != null ? String(status) : 'pending';
    const statusLower = statusStr.toLowerCase();
    const variants: Record<string, { bg: string; text: string; label: string }> = {
      replied: { bg: 'bg-pastel-mint', text: 'text-gray-800', label: 'Replied' },
      opened: { bg: 'bg-pastel-mint', text: 'text-gray-800', label: 'Opened' },
      bounced: { bg: 'bg-pastel-pink', text: 'text-gray-800', label: 'Bounced' },
      unsubscribed: { bg: 'bg-pastel-yellow', text: 'text-gray-800', label: 'Unsubscribed' },
      active: { bg: 'bg-pastel-mint', text: 'text-gray-800', label: 'Active' },
    };

    const variant = variants[statusLower] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status || 'Pending' };
    
    return (
      <span className={`px-3 py-1 rounded-xl text-xs font-medium ${variant.bg} ${variant.text}`}>
        {variant.label}
      </span>
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const handleMoveLead = async (leadId: string, targetCampaignId: string) => {
    setMovingLead(leadId);
    try {
      const response = await fetch('/api/instantly/leads/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_ids: [leadId],
          target_campaign_id: targetCampaignId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to move lead');
      }

      if (onRefresh) {
        onRefresh();
      }
    } catch (err: any) {
      console.error('Error moving lead:', err);
      alert(err.message || 'Failed to move lead');
    } finally {
      setMovingLead(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading leads...</p>
      </div>
    );
  }

  if (!leads || leads.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No leads found for this campaign
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Leads ({leads.length})</h3>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Sequence Step</TableHead>
              <TableHead>Replies</TableHead>
              <TableHead>Last Activity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead.id} className="hover:bg-gray-50">
                <TableCell>
                  {lead.first_name || lead.last_name 
                    ? `${lead.first_name || ''} ${lead.last_name || ''}`.trim() 
                    : '—'}
                </TableCell>
                <TableCell>{lead.email || '—'}</TableCell>
                <TableCell>{lead.company || '—'}</TableCell>
                <TableCell>
                  {lead.sequence_step !== undefined && lead.sequence_step !== null
                    ? `Step ${lead.sequence_step}`
                    : '—'}
                </TableCell>
                <TableCell>{lead.replies || 0}</TableCell>
                <TableCell>{formatDate(lead.last_activity)}</TableCell>
                <TableCell>{getStatusBadge(lead.status)}</TableCell>
                <TableCell>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    disabled={!campaignId || movingLead === lead.id}
                    title="Move to another campaign"
                  >
                    {movingLead === lead.id ? 'Moving...' : <ArrowRight className="h-4 w-4" />}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

