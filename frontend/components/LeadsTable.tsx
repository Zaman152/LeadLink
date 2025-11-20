'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RefreshCw, ChevronLeft, ChevronRight, Filter, X, MessageSquare, Search } from 'lucide-react';
import { TwilioQuickSms } from './leads/TwilioQuickSms';

// Type definition for Supabase Leads table row
interface LeadRow {
  profileUrl: string | null;
  fullName: string | null;
  connectionDegree: string | null;
  category: string | null;
  firstName: string | null;
  lastName: string | null;
  headline: string | null;
  location: string | null;
  company: string | null;
  companyUrl: string | null;
  companySlug: string | null;
  industry: string | null;
  company2: string | null;
  companyUrl2: string | null;
  jobTitle: string | null;
  jobDateRange: string | null;
  jobTitle2: string | null;
  jobDateRange2: string | null;
  school: string | null;
  schoolDegree: string | null;
  school2: string | null;
  schoolDegree2: string | null;
  'Last Message Sent': string | null;
  'Invitation Sent?': boolean | null;
  'Email Address': string | null;
  'Phone Number': string | null;
  'Request Accepted?': boolean | null;
  'Lead Temperature': string | null;
}

// Filter types
type FilterValue = string | boolean | null | 'all';

interface Filters {
  leadTemperature: FilterValue;
  requestAccepted: FilterValue;
  invitationSent: FilterValue;
  hasPhoneNumber: FilterValue;
  hasEmailAddress: FilterValue;
}

export default function LeadsTable() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [allLeads, setAllLeads] = useState<LeadRow[]>([]); // Store all fetched leads for search
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter states
  const [filters, setFilters] = useState<Filters>({
    leadTemperature: 'all',
    requestAccepted: 'all',
    invitationSent: 'all',
    hasPhoneNumber: 'all',
    hasEmailAddress: 'all',
  });

  const buildQuery = () => {
    let query = supabase.from('Leads').select('*', { count: 'exact' });

    // Apply Lead Temperature filter (server-side)
    if (filters.leadTemperature !== 'all' && filters.leadTemperature !== null) {
      query = query.eq('Lead Temperature', filters.leadTemperature);
    }

    // NOTE: Request Accepted? and Invitation Sent? filters are applied client-side
    // because PostgREST cannot handle question marks in column names properly

    // Apply Has Phone Number filter (server-side)
    if (filters.hasPhoneNumber !== 'all' && filters.hasPhoneNumber !== null) {
      if (filters.hasPhoneNumber === true || filters.hasPhoneNumber === 'true') {
        query = query.not('Phone Number', 'is', null);
      } else {
        query = query.is('Phone Number', null);
      }
    }

    // Apply Has Email Address filter (server-side)
    if (filters.hasEmailAddress !== 'all' && filters.hasEmailAddress !== null) {
      if (filters.hasEmailAddress === true || filters.hasEmailAddress === 'true') {
        query = query.not('Email Address', 'is', null);
      } else {
        query = query.is('Email Address', null);
      }
    }

    return query;
  };

  // Client-side filter function for columns with question marks
  const applyClientSideFilters = (data: LeadRow[]): LeadRow[] => {
    let filtered = [...data];

    // Apply Request Accepted? filter (client-side)
    if (filters.requestAccepted !== 'all' && filters.requestAccepted !== null) {
      const boolValue = filters.requestAccepted === true || filters.requestAccepted === 'true';
      filtered = filtered.filter((lead) => lead['Request Accepted?'] === boolValue);
    }

    // Apply Invitation Sent? filter (client-side)
    if (filters.invitationSent !== 'all' && filters.invitationSent !== null) {
      const boolValue = filters.invitationSent === true || filters.invitationSent === 'true';
      filtered = filtered.filter((lead) => lead['Invitation Sent?'] === boolValue);
    }

    return filtered;
  };

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);

    try {
      // Build query with server-side filters only
      const countQuery = buildQuery();
      
      // Get total count with server-side filters applied
      // Use a simpler count query - select just one column for counting
      // Note: Client-side filters will affect displayed count but not total count
      const { count, error: countError } = await (countQuery as any)
        .select('profileUrl', { count: 'exact', head: true });
      
      console.log('📊 Total count from Supabase:', count);

      if (countError) {
        console.error('Count query error:', countError);
        console.error('Count query details:', {
          message: countError.message,
          code: countError.code,
          details: countError.details,
          hint: countError.hint
        });
        
        // If count query fails, try to fetch a sample and estimate
        console.warn('⚠️ Count query failed, attempting alternative count method...');
        try {
          const sampleQuery = buildQuery();
          const { data: sampleData, error: sampleError } = await sampleQuery
            .select('profileUrl')
            .limit(1);
          
          if (!sampleError && sampleData) {
            // If we can fetch at least one record, try fetching all to count
            // This is a fallback - not ideal for large datasets but will work
            const allQuery = buildQuery();
            const { data: allData } = await allQuery
              .select('profileUrl')
              .limit(50000);
            
            const estimatedCount = allData?.length || 0;
            console.log(`📊 Estimated count (fallback): ${estimatedCount}`);
            // Use estimated count if available, otherwise use 0
            const finalCount = estimatedCount > 0 ? estimatedCount : null;
            
            // Continue with the estimated count
            if (finalCount === null) {
              throw new Error('Unable to determine record count');
            }
            
            // Set count manually and continue
            const hasClientSideFilters = 
              (filters.requestAccepted !== 'all' && filters.requestAccepted !== null) ||
              (filters.invitationSent !== 'all' && filters.invitationSent !== null);
            
            if (!hasClientSideFilters) {
              setTotalRows(finalCount);
            }
            
            // Continue with data fetching using estimated count
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - 30);
            
            // Fetch all data if count is reasonable, otherwise use pagination
            if (finalCount <= 50000) {
              const allDataQuery = buildQuery();
              const { data: fullData, error: fullDataError } = await allDataQuery
                .limit(50000);
              
              if (fullDataError) {
                throw fullDataError;
              }
              
              // Filter out empty rows
              let filteredData = (fullData || []).filter((lead: LeadRow) => {
                const hasData = Object.values(lead).some(
                  (value) => value !== null && value !== undefined && value !== ''
                );
                return hasData;
              });
              
              setTotalRows(filteredData.length);
              
              // Store all filtered data for search
              setAllLeads(filteredData);
              
              // Apply search filter if search query exists
              let searchFilteredData = filteredData;
              if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase().trim();
                searchFilteredData = filteredData.filter((lead: LeadRow) => {
                  const fullName = (lead.fullName || '').toLowerCase();
                  const firstName = (lead.firstName || '').toLowerCase();
                  const lastName = (lead.lastName || '').toLowerCase();
                  const phoneNumber = (lead['Phone Number'] || '').toString().toLowerCase();
                  
                  return fullName.includes(query) ||
                         firstName.includes(query) ||
                         lastName.includes(query) ||
                         phoneNumber.includes(query);
                });
              }
              
              setTotalRows(searchFilteredData.length);
              
              // Apply pagination
              const from = currentPage * pageSize;
              const to = from + pageSize;
              const paginatedData = searchFilteredData.slice(from, to);
              setLeads(paginatedData);
              
              setLoading(false);
              return;
            }
          }
        } catch (fallbackError) {
          console.error('Fallback count method also failed:', fallbackError);
        }
        
        throw countError;
      }
      
      // If count is still null, fetch all records to count them
      let finalCount = count;
      if (count === null || count === undefined) {
        console.warn('⚠️ Count returned null, fetching all records to count...');
        const allQuery = buildQuery();
        const { data: allData, error: allDataError } = await allQuery
          .limit(50000);
        
        if (!allDataError && allData) {
          // Filter out empty rows first
          const nonEmptyData = allData.filter((lead: LeadRow) => {
            const hasData = Object.values(lead).some(
              (value) => value !== null && value !== undefined && value !== ''
            );
            return hasData;
          });
          
          finalCount = nonEmptyData.length;
          console.log(`📊 Actual count from fetching all records: ${finalCount}`);
          
          // Since we already have all the data, use it directly
          const hasClientSideFilters = 
            (filters.requestAccepted !== 'all' && filters.requestAccepted !== null) ||
            (filters.invitationSent !== 'all' && filters.invitationSent !== null);
          
          if (hasClientSideFilters) {
            // Apply client-side filters
            const filteredData = applyClientSideFilters(nonEmptyData);
            finalCount = filteredData.length;
            
            // Store all filtered data for search
            setAllLeads(filteredData);
            
            // Apply search filter if search query exists
            let searchFilteredData = filteredData;
            if (searchQuery.trim()) {
              const query = searchQuery.toLowerCase().trim();
              searchFilteredData = filteredData.filter((lead: LeadRow) => {
                const fullName = (lead.fullName || '').toLowerCase();
                const firstName = (lead.firstName || '').toLowerCase();
                const lastName = (lead.lastName || '').toLowerCase();
                const phoneNumber = (lead['Phone Number'] || '').toString().toLowerCase();
                
                return fullName.includes(query) ||
                       firstName.includes(query) ||
                       lastName.includes(query) ||
                       phoneNumber.includes(query);
              });
            }
            
            setTotalRows(searchFilteredData.length);
            
            // Apply pagination
            const from = currentPage * pageSize;
            const to = from + pageSize;
            const paginatedData = searchFilteredData.slice(from, to);
            setLeads(paginatedData);
          } else {
            // No client-side filters, just paginate
            // Store all data for search
            setAllLeads(nonEmptyData);
            
            // Apply search filter if search query exists
            let searchFilteredData = nonEmptyData;
            if (searchQuery.trim()) {
              const query = searchQuery.toLowerCase().trim();
              searchFilteredData = nonEmptyData.filter((lead: LeadRow) => {
                const fullName = (lead.fullName || '').toLowerCase();
                const firstName = (lead.firstName || '').toLowerCase();
                const lastName = (lead.lastName || '').toLowerCase();
                const phoneNumber = (lead['Phone Number'] || '').toString().toLowerCase();
                
                return fullName.includes(query) ||
                       firstName.includes(query) ||
                       lastName.includes(query) ||
                       phoneNumber.includes(query);
              });
            }
            
            setTotalRows(searchFilteredData.length);
            
            // Apply pagination
            const from = currentPage * pageSize;
            const to = from + pageSize;
            const paginatedData = searchFilteredData.slice(from, to);
            setLeads(paginatedData);
          }
          
          setLoading(false);
          return;
        } else {
          console.error('Failed to get count via alternative method:', allDataError);
          // Continue with count = 0, which will show no results
          finalCount = 0;
        }
      }

      // Check if we have client-side filters active
      const hasClientSideFilters = 
        (filters.requestAccepted !== 'all' && filters.requestAccepted !== null) ||
        (filters.invitationSent !== 'all' && filters.invitationSent !== null);

      let allFilteredData: LeadRow[] = [];
      let totalFilteredCount = 0;

      if (hasClientSideFilters) {
        // When client-side filters are active, fetch all data, filter, then paginate
        // Supabase has a default limit of 1000, so we need to fetch in batches if needed
        const allDataQuery = buildQuery();
        // Fetch ALL records - Supabase default limit is 1000, increase to 50000 to handle large datasets
        const { data: allData, error: allDataError } = await (allDataQuery as any)
          .select('*', { count: 'exact' })
          .limit(50000);
        
        console.log(`📥 Fetched ${allData?.length || 0} records for client-side filtering (total available: ${finalCount || 0})`);
        
        if (allDataError) {
          throw allDataError;
        }

        // Filter out completely empty rows (where ALL fields are null/empty)
        // Only filter if row has absolutely no data
        let nonEmptyData = (allData || []).filter((lead: LeadRow) => {
          // Check if row has at least one non-null/non-empty value
          const hasData = Object.values(lead).some(
            (value) => value !== null && value !== undefined && value !== ''
          );
          return hasData;
        });

        console.log(`📊 After filtering empty rows: ${nonEmptyData.length} records`);

        // Apply client-side filters
        allFilteredData = applyClientSideFilters(nonEmptyData);
        totalFilteredCount = allFilteredData.length;
        
        // Store all filtered data for search
        setAllLeads(allFilteredData);
        
        // Apply search filter if search query exists
        let searchFilteredData = allFilteredData;
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          searchFilteredData = allFilteredData.filter((lead: LeadRow) => {
            const fullName = (lead.fullName || '').toLowerCase();
            const firstName = (lead.firstName || '').toLowerCase();
            const lastName = (lead.lastName || '').toLowerCase();
            const phoneNumber = (lead['Phone Number'] || '').toString().toLowerCase();
            
            return fullName.includes(query) ||
                   firstName.includes(query) ||
                   lastName.includes(query) ||
                   phoneNumber.includes(query);
          });
        }
        
        setTotalRows(searchFilteredData.length);
        
        console.log(`📊 After client-side filters and search: ${searchFilteredData.length} records`);

        // Apply pagination to filtered data
        const from = currentPage * pageSize;
        const to = from + pageSize;
        const paginatedData = searchFilteredData.slice(from, to);
        setLeads(paginatedData);
      } else {
        // No client-side filters - fetch all data for search, then paginate
        // If search query exists, we need to fetch all data to search through it
        if (searchQuery.trim()) {
          // Fetch all data to search through it
          const allDataQuery = buildQuery();
          const { data: allData, error: allDataError } = await allDataQuery
            .limit(50000);
          
          if (allDataError) {
            throw allDataError;
          }
          
          // Filter out empty rows
          const nonEmptyData = (allData || []).filter((lead: LeadRow) => {
            const hasData = Object.values(lead).some(
              (value) => value !== null && value !== undefined && value !== ''
            );
            return hasData;
          });
          
          // Apply search filter
          const query = searchQuery.toLowerCase().trim();
          const searchFilteredData = nonEmptyData.filter((lead: LeadRow) => {
            const fullName = (lead.fullName || '').toLowerCase();
            const firstName = (lead.firstName || '').toLowerCase();
            const lastName = (lead.lastName || '').toLowerCase();
            const phoneNumber = (lead['Phone Number'] || '').toString().toLowerCase();
            const company = (lead.company || '').toLowerCase();
            
            return fullName.includes(query) ||
                   firstName.includes(query) ||
                   lastName.includes(query) ||
                   phoneNumber.includes(query) ||
                   company.includes(query);
          });
          
          setTotalRows(searchFilteredData.length);
          setAllLeads(searchFilteredData);
          
          // Apply pagination to search results
          const from = currentPage * pageSize;
          const to = from + pageSize;
          const paginatedData = searchFilteredData.slice(from, to);
          setLeads(paginatedData);
          setLoading(false);
          return;
        }
        
        // No search - use server-side pagination
        setTotalRows(finalCount || 0);

        // Calculate pagination range
        const from = currentPage * pageSize;
        const to = from + pageSize - 1;

        // Fetch paginated data with server-side filters
        const dataQuery = buildQuery();
        const { data, error: dataError } = await dataQuery
          .range(from, to)
          .order('profileUrl', { ascending: true, nullsFirst: false });
        
        console.log(`📥 Fetched ${data?.length || 0} records (range ${from}-${to} of ${finalCount || 0})`);

        if (dataError) {
          console.error('Data query error:', dataError);
          console.error('Data query details:', {
            message: dataError.message,
            code: dataError.code,
            details: dataError.details,
            hint: dataError.hint
          });
          throw dataError;
        }

        // Filter out completely empty rows (where ALL fields are null/empty)
        // Only filter if row has absolutely no data
        let filteredData = (data || []).filter((lead: LeadRow) => {
          // Check if row has at least one non-null/non-empty value
          const hasData = Object.values(lead).some(
            (value) => value !== null && value !== undefined && value !== ''
          );
          return hasData;
        });
        
        console.log(`📊 After filtering empty rows: ${filteredData.length} records (from ${data?.length || 0} fetched)`);
        
        // Store all filtered data for search
        setAllLeads(filteredData);
        
        // Apply search filter if search query exists (shouldn't happen here, but keep for safety)
        let searchFilteredData = filteredData;
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          searchFilteredData = filteredData.filter((lead: LeadRow) => {
            const fullName = (lead.fullName || '').toLowerCase();
            const firstName = (lead.firstName || '').toLowerCase();
            const lastName = (lead.lastName || '').toLowerCase();
            const phoneNumber = (lead['Phone Number'] || '').toString().toLowerCase();
            const company = (lead.company || '').toLowerCase();
            
            return fullName.includes(query) ||
                   firstName.includes(query) ||
                   lastName.includes(query) ||
                   phoneNumber.includes(query) ||
                   company.includes(query);
          });
        }
        
        setTotalRows(searchFilteredData.length);
        setLeads(searchFilteredData);
      }
    } catch (err: any) {
      console.error('Error fetching leads:', err);
      setError(err.message || 'Failed to load leads');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset to first page when filters change
    setCurrentPage(0);
    // Fetch will be triggered by the next useEffect
  }, [filters]);

  useEffect(() => {
    // Reset to first page when search query changes
    setCurrentPage(0);
  }, [searchQuery]);

  useEffect(() => {
    fetchLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, filters, searchQuery]);

  const totalPages = totalRows > 0 ? Math.ceil(totalRows / pageSize) : 1;
  const canGoPrevious = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1 && totalRows > 0;

  const handlePageSizeChange = useCallback((newSize: string) => {
    console.log('Page size change:', newSize);
    const newPageSize = Number(newSize);
    if (isNaN(newPageSize) || newPageSize <= 0) {
      console.error('Invalid page size:', newSize);
      return;
    }
    setPageSize(newPageSize);
    // Reset to first page when changing page size
    setCurrentPage(0);
  }, []);

  const handlePrevious = useCallback(() => {
    setCurrentPage((prev) => {
      if (prev > 0) {
        const newPage = prev - 1;
        console.log('Previous: Setting page to:', newPage, 'from:', prev);
        return newPage;
      }
      return prev;
    });
  }, []);

  const handleNext = useCallback(() => {
    setCurrentPage((prev) => {
      const totalPagesCalc = totalRows > 0 ? Math.ceil(totalRows / pageSize) : 1;
      if (prev < totalPagesCalc - 1 && totalRows > 0) {
        const newPage = prev + 1;
        console.log('Next: Setting page to:', newPage, 'from:', prev, 'totalPages:', totalPagesCalc);
        return newPage;
      }
      return prev;
    });
  }, [totalRows, pageSize]);

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return String(value);
  };

  // Count active filters
  const getActiveFiltersCount = (): number => {
    let count = 0;
    if (filters.leadTemperature !== 'all') count++;
    if (filters.requestAccepted !== 'all') count++;
    if (filters.invitationSent !== 'all') count++;
    if (filters.hasPhoneNumber !== 'all') count++;
    if (filters.hasEmailAddress !== 'all') count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      leadTemperature: 'all',
      requestAccepted: 'all',
      invitationSent: 'all',
      hasPhoneNumber: 'all',
      hasEmailAddress: 'all',
    });
  };

  // Update filter
  const updateFilter = (key: keyof Filters, value: string) => {
    let filterValue: FilterValue = value;
    
    // Convert string values to appropriate types
    if (value === 'all') {
      filterValue = 'all';
    } else if (key === 'requestAccepted' || key === 'invitationSent') {
      filterValue = value === 'true';
    } else if (key === 'hasPhoneNumber' || key === 'hasEmailAddress') {
      filterValue = value === 'true' ? true : false;
    } else {
      filterValue = value;
    }
    
    setFilters((prev) => ({
      ...prev,
      [key]: filterValue,
    }));
  };

  if (loading && leads.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground mr-2" />
        <p className="text-muted-foreground">Loading leads...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border border-destructive rounded-lg bg-destructive/10">
        <p className="text-destructive font-medium">Error: {error}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchLeads}
          className="mt-2"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="border rounded-lg p-4 bg-muted/50">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filters:</span>
          </div>

          {/* Lead Temperature Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-temperature" className="text-sm">
              Temperature:
            </label>
            <Select
              value={filters.leadTemperature === 'all' ? 'all' : String(filters.leadTemperature)}
              onValueChange={(value) => updateFilter('leadTemperature', value)}
            >
              <SelectTrigger id="filter-temperature" className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="warm">Warm</SelectItem>
                <SelectItem value="cold">Cold</SelectItem>
                <SelectItem value="no_response">No Response</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Request Accepted Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-request-accepted" className="text-sm">
              Request Accepted:
            </label>
            <Select
              value={filters.requestAccepted === 'all' ? 'all' : filters.requestAccepted === true ? 'true' : 'false'}
              onValueChange={(value) => updateFilter('requestAccepted', value)}
            >
              <SelectTrigger id="filter-request-accepted" className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Invitation Sent Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-invitation-sent" className="text-sm">
              Invitation Sent:
            </label>
            <Select
              value={filters.invitationSent === 'all' ? 'all' : filters.invitationSent === true ? 'true' : 'false'}
              onValueChange={(value) => updateFilter('invitationSent', value)}
            >
              <SelectTrigger id="filter-invitation-sent" className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Has Phone Number Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-phone" className="text-sm">
              Has Phone:
            </label>
            <Select
              value={filters.hasPhoneNumber === 'all' ? 'all' : filters.hasPhoneNumber === true ? 'true' : 'false'}
              onValueChange={(value) => updateFilter('hasPhoneNumber', value)}
            >
              <SelectTrigger id="filter-phone" className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Has Email Address Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-email" className="text-sm">
              Has Email:
            </label>
            <Select
              value={filters.hasEmailAddress === 'all' ? 'all' : filters.hasEmailAddress === true ? 'true' : 'false'}
              onValueChange={(value) => updateFilter('hasEmailAddress', value)}
            >
              <SelectTrigger id="filter-email" className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active Filters Count */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-muted-foreground">
                {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} applied
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="h-8"
              >
                <X className="h-3 w-3 mr-1" />
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="border rounded-lg p-4 bg-muted/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 flex-1">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or phone number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            />
          </div>
          {searchQuery && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery('')}
              className="h-9"
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="page-size" className="text-sm font-medium">
              Page size:
            </label>
            <Select 
              value={String(pageSize)} 
              onValueChange={(value) => {
                console.log('Select onValueChange called with:', value);
                handlePageSizeChange(value);
              }}
            >
              <SelectTrigger id="page-size" className="w-20">
                <SelectValue placeholder="Select page size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-sm text-muted-foreground">
            Page {currentPage + 1} of {totalPages}
          </p>
          <p className="text-sm text-muted-foreground">
            Total: {totalRows} rows
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSmsDialogOpen(true)}
            title="Send SMS via Twilio"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Send SMS
          </Button>
          <Button variant="outline" onClick={fetchLeads} disabled={loading}>
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Table with horizontal scroll */}
      <div className="border rounded-lg overflow-x-auto">
        <div className="min-w-max">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="whitespace-nowrap">No.</TableHead>
                <TableHead className="whitespace-nowrap">Profile URL</TableHead>
                <TableHead className="whitespace-nowrap">Full Name</TableHead>
                <TableHead className="whitespace-nowrap">Connection Degree</TableHead>
                <TableHead className="whitespace-nowrap">Category</TableHead>
                <TableHead className="whitespace-nowrap">First Name</TableHead>
                <TableHead className="whitespace-nowrap">Last Name</TableHead>
                <TableHead className="whitespace-nowrap">Headline</TableHead>
                <TableHead className="whitespace-nowrap">Location</TableHead>
                <TableHead className="whitespace-nowrap">Company</TableHead>
                <TableHead className="whitespace-nowrap">Company URL</TableHead>
                <TableHead className="whitespace-nowrap">Company Slug</TableHead>
                <TableHead className="whitespace-nowrap">Industry</TableHead>
                <TableHead className="whitespace-nowrap">Company 2</TableHead>
                <TableHead className="whitespace-nowrap">Company URL 2</TableHead>
                <TableHead className="whitespace-nowrap">Job Title</TableHead>
                <TableHead className="whitespace-nowrap">Job Date Range</TableHead>
                <TableHead className="whitespace-nowrap">Job Title 2</TableHead>
                <TableHead className="whitespace-nowrap">Job Date Range 2</TableHead>
                <TableHead className="whitespace-nowrap">School</TableHead>
                <TableHead className="whitespace-nowrap">School Degree</TableHead>
                <TableHead className="whitespace-nowrap">School 2</TableHead>
                <TableHead className="whitespace-nowrap">School Degree 2</TableHead>
                <TableHead className="whitespace-nowrap">Last Message Sent</TableHead>
                <TableHead className="whitespace-nowrap">Invitation Sent?</TableHead>
                <TableHead className="whitespace-nowrap">Email Address</TableHead>
                <TableHead className="whitespace-nowrap">Phone Number</TableHead>
                <TableHead className="whitespace-nowrap">Request Accepted?</TableHead>
                <TableHead className="whitespace-nowrap">Lead Temperature</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={30}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No leads found
                  </TableCell>
                </TableRow>
              ) : (
                leads.map((lead, index) => {
                  // Calculate row number based on current page and index
                  const rowNumber = currentPage * pageSize + index + 1;
                  
                  return (
                    <TableRow key={index}>
                      <TableCell className="whitespace-nowrap font-medium">
                        {rowNumber}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {lead.profileUrl ? (
                          <a
                            href={lead.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            View
                          </a>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatValue(lead.fullName)}
                      </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.connectionDegree)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.category)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.firstName)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.lastName)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap max-w-xs truncate">
                      {formatValue(lead.headline)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.location)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.company)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {lead.companyUrl ? (
                        <a
                          href={lead.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline text-xs"
                        >
                          Link
                        </a>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.companySlug)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.industry)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.company2)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {lead.companyUrl2 ? (
                        <a
                          href={lead.companyUrl2}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline text-xs"
                        >
                          Link
                        </a>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.jobTitle)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.jobDateRange)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.jobTitle2)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.jobDateRange2)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.school)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.schoolDegree)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.school2)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead.schoolDegree2)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead['Last Message Sent'])}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead['Invitation Sent?'])}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead['Email Address'])}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead['Phone Number'])}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead['Request Accepted?'])}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatValue(lead['Lead Temperature'])}
                    </TableCell>
                  </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Previous button clicked');
            handlePrevious();
          }}
          disabled={!canGoPrevious || loading}
          type="button"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Showing {leads.length > 0 ? currentPage * pageSize + 1 : 0} to{' '}
          {Math.min((currentPage + 1) * pageSize, totalRows)} of {totalRows}{' '}
          results
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Next button clicked');
            handleNext();
          }}
          disabled={!canGoNext || loading}
          type="button"
        >
          Next
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Twilio SMS Dialog */}
      <TwilioQuickSms
        leads={leads}
        open={smsDialogOpen}
        onOpenChange={setSmsDialogOpen}
      />
    </div>
  );
}

