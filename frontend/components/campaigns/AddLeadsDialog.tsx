'use client';

import { useState, useEffect } from 'react';
import { Search, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Lead {
  [key: string]: any;
  'Email Address'?: string;
  'First Name'?: string;
  'Last Name'?: string;
  'Company'?: string;
  fullName?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  company?: string;
}

interface AddLeadsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignId: string;
  onSuccess: () => void;
}

export function AddLeadsDialog({ open, onOpenChange, campaignId, onSuccess }: AddLeadsDialogProps) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (open && campaignId) {
      loadLeads();
    }
  }, [open, campaignId]);

  const loadLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/leads/local?limit=1000');
      if (!response.ok) {
        throw new Error('Failed to load leads');
      }
      const data = await response.json();
      setLeads(data.items || []);
    } catch (err: any) {
      console.error('Error loading leads:', err);
      setError(err.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  const toggleLead = (lead: Lead) => {
    const email = lead.email || lead['Email Address'];
    if (!email) return;

    const newSelected = new Set(selectedLeads);
    if (newSelected.has(email)) {
      newSelected.delete(email);
    } else {
      newSelected.add(email);
    }
    setSelectedLeads(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedLeads.size === filteredLeads.length) {
      setSelectedLeads(new Set());
    } else {
      const emails = new Set(
        filteredLeads
          .map((lead) => lead.email || lead['Email Address'])
          .filter((email): email is string => !!email)
      );
      setSelectedLeads(emails);
    }
  };

  const getLeadDisplayName = (lead: Lead): string => {
    const firstName = lead.firstName || lead['First Name'] || lead.first_name;
    const lastName = lead.lastName || lead['Last Name'] || lead.last_name;
    const fullName = lead.fullName || lead['Full Name'];
    
    if (fullName) return fullName;
    if (firstName || lastName) return `${firstName || ''} ${lastName || ''}`.trim();
    return 'Unknown';
  };

  const getLeadEmail = (lead: Lead): string => {
    return lead.email || lead['Email Address'] || '';
  };

  const getLeadCompany = (lead: Lead): string => {
    return lead.company || lead['Company'] || lead.company_name || '—';
  };

  const filteredLeads = leads.filter((lead) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const name = getLeadDisplayName(lead).toLowerCase();
    const email = getLeadEmail(lead).toLowerCase();
    const company = getLeadCompany(lead).toLowerCase();
    return name.includes(query) || email.includes(query) || company.includes(query);
  });

  const handleSubmit = async () => {
    if (selectedLeads.size === 0) {
      setError('Please select at least one lead');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const selectedLeadData = leads.filter((lead) => {
        const email = getLeadEmail(lead);
        return email && selectedLeads.has(email);
      });

      const response = await fetch('/api/instantly/leads/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign_id: campaignId,
          leads: selectedLeadData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add leads');
      }

      const data = await response.json();
      console.log('✅ Leads added:', data);

      setSelectedLeads(new Set());
      onOpenChange(false);
      onSuccess();
    } catch (err: any) {
      console.error('Error adding leads:', err);
      setError(err.message || 'Failed to add leads to campaign');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Leads to Campaign</DialogTitle>
          <DialogDescription>
            Select leads from your local database to add to this campaign
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name, email, or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Selection Info */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {selectedLeads.size} of {filteredLeads.length} selected
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleSelectAll}
            >
              {selectedLeads.size === filteredLeads.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>

          {/* Leads List */}
          <div className="flex-1 overflow-y-auto border rounded-lg">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : error ? (
              <div className="p-4 text-center text-red-600">{error}</div>
            ) : filteredLeads.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No leads found</div>
            ) : (
              <div className="divide-y">
                {filteredLeads.map((lead, index) => {
                  const email = getLeadEmail(lead);
                  const isSelected = email && selectedLeads.has(email);
                  
                  if (!email) return null;

                  return (
                    <div
                      key={index}
                      className="flex items-center space-x-4 p-4 hover:bg-gray-50 cursor-pointer"
                      onClick={() => toggleLead(lead)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleLead(lead)}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">{getLeadDisplayName(lead)}</div>
                        <div className="text-sm text-gray-500 truncate">{email}</div>
                        <div className="text-xs text-gray-400">{getLeadCompany(lead)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || selectedLeads.size === 0}
          >
            {submitting ? 'Adding...' : `Add ${selectedLeads.size} Lead${selectedLeads.size !== 1 ? 's' : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

