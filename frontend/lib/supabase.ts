import { Lead } from './api';

// Re-export Supabase client and table name from the single source of truth
export { supabase, TABLE_NAME as TABLE } from './supabaseClient';

// Type definition for Supabase Leads table
export interface SupabaseLead {
  id?: string;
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
  // Note: Table doesn't have updated_at or created_at columns
}

// Helper function to map Supabase lead to the existing Lead interface
export function mapSupabaseLeadToLead(supabaseLead: SupabaseLead): Lead {
  // Use id if available, otherwise use profileUrl as unique identifier
  const uniqueId = supabaseLead.id || supabaseLead.profileUrl || `lead-${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    id: uniqueId,
    name: supabaseLead.fullName || null,
    linkedinUrl: supabaseLead.profileUrl || '',
    company: supabaseLead.company || null,
    title: supabaseLead.jobTitle || null,
    headline: supabaseLead.headline || null,
    email: supabaseLead['Email Address'] || null,
    phone: supabaseLead['Phone Number'] || null,
    location: supabaseLead.location || null,
    domain: null,
    fromSearchExport: false,
    outreachSent: supabaseLead['Invitation Sent?'] || false,
    connectionRequestSent: supabaseLead['Request Accepted?'] || false,
    messageSent: !!supabaseLead['Last Message Sent'],
    messageContent: supabaseLead['Last Message Sent'] || null,
    replyText: null,
    replyTimestamp: null,
    leadTemperature: (supabaseLead['Lead Temperature']?.toLowerCase() as 'warm' | 'cold' | 'no_response') || 'no_response',
    campaignId: null,
    campaign: null,
    notes: null,
    // Table doesn't have updated_at or created_at, so use current date
    lastUpdated: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
