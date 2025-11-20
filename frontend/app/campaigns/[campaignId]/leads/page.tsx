'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AddLeadsDialog } from '@/components/campaigns/AddLeadsDialog';
import { useInstantlyLeads } from '@/hooks/useInstantlyLeads';

export default function CampaignLeadsPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;
  const [pageSize, setPageSize] = useState(50);
  const [searchQuery, setSearchQuery] = useState('');
  const [addLeadsDialogOpen, setAddLeadsDialogOpen] = useState(false);
  const [columns, setColumns] = useState<string[]>([]);

  // Use the custom hook for fetching leads
  const { leads, loading, error, loadMore, hasMore, refresh } = useInstantlyLeads(
    campaignId,
    pageSize
  );

  // Extract columns dynamically from leads data
  useEffect(() => {
    if (leads.length > 0 && columns.length === 0) {
      const allKeys = new Set<string>();
      leads.forEach((lead) => {
        Object.keys(lead).forEach((key) => allKeys.add(key));
      });
      setColumns(Array.from(allKeys));
      console.log('📊 Dynamic columns detected:', Array.from(allKeys));
    }
  }, [leads, columns.length]);

  const handlePageSizeChange = (newSize: string) => {
    const newPageSize = parseInt(newSize);
    setPageSize(newPageSize);
    setColumns([]); // Reset columns to re-extract
    refresh(); // Refresh with new page size
  };

  const handleAddLeadsSuccess = () => {
    refresh(); // Refresh leads after adding
  };

  const getStatusBadge = (status?: string | number | any) => {
    const statusStr = status != null ? String(status) : 'pending';
    const statusLower = statusStr.toLowerCase();
    const variants: Record<string, { bg: string; text: string; label: string }> = {
      replied: { bg: 'bg-pastel-mint', text: 'text-gray-800', label: 'Replied' },
      opened: { bg: 'bg-pastel-mint', text: 'text-gray-800', label: 'Opened' },
      bounced: { bg: 'bg-pastel-pink', text: 'text-gray-800', label: 'Bounced' },
      unsubscribed: { bg: 'bg-pastel-yellow', text: 'text-gray-800', label: 'Unsubscribed' },
      active: { bg: 'bg-pastel-mint', text: 'text-gray-800', label: 'Active' },
    };
    const variant = variants[statusLower] || { bg: 'bg-gray-100', text: 'text-gray-800', label: statusStr };
    return (
      <span className={`px-3 py-1 rounded-xl text-xs font-medium ${variant.bg} ${variant.text}`}>
        {variant.label}
      </span>
    );
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') {
      // Format objects nicely
      try {
        return JSON.stringify(value, null, 2);
      } catch {
        return String(value);
      }
    }
    return String(value);
  };

  // Client-side search filter
  const filteredLeads = useMemo(() => {
    if (!searchQuery) return leads;
    const query = searchQuery.toLowerCase();
    return leads.filter((lead) =>
      Object.values(lead).some((value) =>
        String(value || '').toLowerCase().includes(query)
      )
    );
  }, [leads, searchQuery]);

  // Prioritize common columns, then show others
  const commonColumns = ['email', 'first_name', 'last_name', 'company', 'status', 'sequence_step', 'replies', 'last_activity'];
  const displayColumns = useMemo(() => {
    if (columns.length === 0) return [];
    const prioritized = [
      ...commonColumns.filter((col) => columns.includes(col)),
      ...columns.filter((col) => !commonColumns.includes(col)),
    ];
    return prioritized.slice(0, 12); // Limit to 12 columns for display
  }, [columns]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Campaign Leads</h2>
          <p className="text-gray-600 mt-1">
            Showing {filteredLeads.length} of {leads.length} lead{leads.length !== 1 ? 's' : ''}
            {hasMore && ' (more available)'}
          </p>
        </div>
        <Button onClick={() => setAddLeadsDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Leads
        </Button>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-pastel-pink/50 border border-pastel-pink/50 rounded-xl p-4">
          <p className="text-red-800">{error}</p>
          <Button variant="outline" size="sm" onClick={refresh} className="mt-2">
            Retry
          </Button>
        </div>
      )}

      {/* Page Size Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="page-size" className="text-sm font-medium text-gray-700">
            Records per page:
          </label>
          <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
            <SelectTrigger id="page-size" className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search leads..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Leads Table */}
      {loading && leads.length === 0 ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading leads...</p>
        </div>
      ) : filteredLeads.length === 0 && !loading ? (
        <div className="text-center py-8 text-gray-500">
          {searchQuery ? 'No leads match your search' : 'No leads found for this campaign'}
        </div>
      ) : (
        <>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {displayColumns.map((col) => (
                    <TableHead key={col} className="capitalize whitespace-nowrap">
                      {col.replace(/_/g, ' ')}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map((lead, index) => (
                  <TableRow key={lead.id || lead.email || index} className="hover:bg-gray-50">
                    {displayColumns.map((col) => (
                      <TableCell key={col} className="whitespace-nowrap">
                        {col === 'status' ? (
                          getStatusBadge(lead[col])
                        ) : (
                          <span className="text-sm">{formatValue(lead[col])}</span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Load More / Pagination */}
          {hasMore && (
            <div className="flex items-center justify-center">
              <Button
                variant="outline"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    Load More
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {!hasMore && leads.length > 0 && (
            <div className="text-center text-sm text-gray-500">
              All leads loaded ({leads.length} total)
            </div>
          )}
        </>
      )}

      {/* Add Leads Dialog */}
      <AddLeadsDialog
        open={addLeadsDialogOpen}
        onOpenChange={setAddLeadsDialogOpen}
        campaignId={campaignId}
        onSuccess={handleAddLeadsSuccess}
      />
    </div>
  );
}
