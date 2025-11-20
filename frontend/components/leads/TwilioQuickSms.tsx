"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MessageSquare, Loader2, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

interface TwilioNumber {
  sid: string;
  phone_number: string;
  friendly_name: string;
  capabilities: any;
}

interface Lead {
  profileUrl?: string | null;
  fullName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  "Phone Number"?: string | null;
  "Email Address"?: string | null;
  headline?: string | null;
  [key: string]: any;
}

interface TwilioQuickSmsProps {
  leads: Lead[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SendResult {
  recipient: string;
  success: boolean;
  sid?: string;
  status?: string;
  error?: string;
}

export function TwilioQuickSms({ leads, open, onOpenChange }: TwilioQuickSmsProps) {
  const [numbers, setNumbers] = useState<TwilioNumber[]>([]);
  const [loadingNumbers, setLoadingNumbers] = useState(false);
  const [from, setFrom] = useState("");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<SendResult[] | null>(null);
  
  // Search API state
  const [searchLeads, setSearchLeads] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20); // Fixed at 20, no dropdown
  const [total, setTotal] = useState(0);

  // Manual search trigger function - bypasses debounce
  const handleSearch = useCallback(() => {
    console.log('[TwilioQuickSms] Search button clicked, query:', query);
    // Immediately trigger search without debounce
    setDebouncedQuery(query);
    setPage(1); // Reset to first page on new search
  }, [query]);

  // Debounce search query (300ms) - auto-search on typing (but not when button is clicked)
  useEffect(() => {
    // Only auto-search if query changed (not from button click)
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1); // Reset to first page on new search
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Fetch leads from search API - loads on open/focus and on search
  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const fetchLeads = async () => {
      setLoadingLeads(true);
      setSearchError(null);

      try {
        const params = new URLSearchParams({
          q: debouncedQuery,
          page: page.toString(),
          limit: limit.toString(),
        });

        console.log('[TwilioQuickSms] fetchLeads q=', debouncedQuery, 'page=', page, 'limit=', limit);
        const res = await fetch(`/api/leads/search?${params.toString()}`);
        const json = await res.json();
        console.log('[TwilioQuickSms] fetchLeads q=', debouncedQuery, 'res=', json);

        if (!cancelled) {
          // Check for HTTP error or server error response
          if (!res.ok || json.ok === false) {
            const errorMsg = json?.details ? `${json.error || 'Error'}: ${json.details}` : (json.error || 'Server error');
            console.error('[TwilioQuickSms] Search failed:', { status: res.status, json });
            setSearchError(errorMsg);
            setSearchLeads([]);
            setTotal(0);
          } else {
            // Filter to ensure only leads with phone numbers are shown (client-side safety check)
            const itemsWithPhone = (json.items || []).filter((lead: Lead) => {
              const phone = lead["Phone Number"];
              const hasPhone = phone && String(phone).trim() !== '';
              if (!hasPhone && json.items && json.items.length > 0) {
                console.warn('[TwilioQuickSms] Filtered out lead without phone:', {
                  name: lead.fullName || lead.firstName,
                  phone: phone
                });
              }
              return hasPhone;
            });
            
            console.log('[TwilioQuickSms] After filtering:', {
              originalCount: json.items?.length || 0,
              filteredCount: itemsWithPhone.length
            });
            
            setSearchLeads(itemsWithPhone);
            setTotal(json.total || 0);
            setSearchError(null);
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error('[TwilioQuickSms] fetch failed', err);
          setSearchError('Network error while loading leads');
          setSearchLeads([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) {
          setLoadingLeads(false);
        }
      }
    };

    // Load immediately (debouncing is handled by debouncedQuery)
    // Auto-load on open
    fetchLeads();
    
    return () => {
      cancelled = true;
    };
  }, [open, debouncedQuery, page, limit]);

  // Fetch Twilio numbers when dialog opens
  useEffect(() => {
    if (!open) return;

    setLoadingNumbers(true);
    fetch("/api/twilio/numbers")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok && j.items) {
          setNumbers(j.items);
          if (j.items.length > 0) {
            setFrom(j.items[0].phone_number);
          }
        } else {
          console.error("Failed to load Twilio numbers:", j);
          setNumbers([]);
        }
      })
      .catch((err) => {
        console.error("Error loading Twilio numbers:", err);
        setNumbers([]);
      })
      .finally(() => setLoadingNumbers(false));
  }, [open]);

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebouncedQuery("");
      setSelected(new Set());
      setBody("");
      setResults(null);
      setPage(1);
      setSearchLeads([]);
      setSearchError(null);
    }
  }, [open]);

  const toggleLead = (phone: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(phone)) {
      newSelected.delete(phone);
    } else {
      newSelected.add(phone);
    }
    setSelected(newSelected);
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      const allPhones = new Set(searchLeads.map((l) => l["Phone Number"]!).filter(Boolean));
      setSelected(allPhones);
    } else {
      setSelected(new Set());
    }
  };

  // Template replacement function
  const replaceTemplates = (text: string, lead: Lead): string => {
    let result = text;
    const firstName = lead.firstName || lead.fullName?.split(' ')[0] || '';
    result = result.replace(/\{firstName\}/g, firstName);
    return result;
  };

  const handleSend = async () => {
    // Validation
    if (!from) {
      alert("Please select a Twilio number to send from");
      return;
    }

    const recipients = Array.from(selected);
    if (recipients.length === 0) {
      alert("Please select at least one recipient");
      return;
    }

    if (!body.trim()) {
      alert("Please enter a message");
      return;
    }

    setSending(true);
    setResults(null);

    try {
      // Normalize phone numbers to E.164 format (keep + if present, otherwise send as-is for server validation)
      const normalizedRecipients = recipients.map((phone: string) => {
        // If phone starts with +, keep it; otherwise let server validate
        return phone.trim();
      });

      console.log('[TwilioQuickSms] sending to', normalizedRecipients);

      // Resolve templates for each recipient
      const recipientBodies: Record<string, string> = {};
      normalizedRecipients.forEach((phone: string) => {
        const lead = searchLeads.find((l) => l["Phone Number"] === phone);
        recipientBodies[phone] = lead ? replaceTemplates(body.trim(), lead) : body.trim();
      });

      // Send all messages with per-recipient resolved bodies
      const res = await fetch("/api/twilio/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          recipients: normalizedRecipients,
          body: body.trim(), // Template body (for fallback)
          recipientBodies, // Per-recipient resolved bodies
        }),
      });

      const json = await res.json();
      console.log('[TwilioQuickSms] send results', json);

      if (json.ok && json.results) {
        setResults(json.results);
        
        // Show success/error summary
        const successCount = json.results.filter((r: SendResult) => r.success).length;
        const failCount = json.results.filter((r: SendResult) => !r.success).length;
        
        if (failCount === 0) {
          // Show success toast
          toast({
            title: "Message sent successfully",
            description: "Your SMS was delivered via Twilio.",
            duration: 3000,
          });
          // Clear selected leads and message on full success
          setSelected(new Set());
          setBody("");
        } else {
          // Show partial success warning
          alert(`⚠️ Sent ${successCount} message${successCount !== 1 ? 's' : ''}, ${failCount} failed. Check details below.`);
        }
      } else {
        // Show error toast
        const errorMsg = json.details || json.error || "Unknown error";
        console.error('[TwilioQuickSms] Send failed:', json);
        alert(`❌ Failed to send SMS: ${errorMsg}`);
      }
    } catch (err: any) {
      alert(`Error sending SMS: ${String(err)}`);
    } finally {
      setSending(false);
    }
  };

  const selectedCount = selected.size;
  const allSelected = searchLeads.length > 0 && selectedCount === searchLeads.length && 
    searchLeads.every(l => selected.has(l["Phone Number"]!));
  const charCount = body.length;
  const maxChars = 1600;
  const totalPages = Math.ceil(total / limit);
  const canGoPrevious = page > 1;
  const canGoNext = page < totalPages;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Send SMS via Twilio
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* From Number Dropdown */}
          <div className="space-y-2">
            <label className="text-sm font-medium">From (Twilio Number)</label>
            {loadingNumbers ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading Twilio numbers...
              </div>
            ) : numbers.length === 0 ? (
              <p className="text-sm text-destructive">
                No Twilio numbers found. Please configure Twilio credentials.
              </p>
            ) : (
              <Select value={from} onValueChange={setFrom}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a Twilio number" />
                </SelectTrigger>
                <SelectContent>
                  {numbers.map((n) => (
                    <SelectItem key={n.sid} value={n.phone_number}>
                      {n.phone_number} {n.friendly_name !== n.phone_number && `(${n.friendly_name})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Search Leads - Inline Searchable Results */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, phone, or company..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  onFocus={() => {
                    // Trigger load on focus if not already loaded
                    if (searchLeads.length === 0 && !loadingLeads) {
                      setDebouncedQuery(query);
                    }
                  }}
                  className="w-full pl-9 pr-9"
                />
                {query && (
                  <button
                    onClick={() => {
                      setQuery('');
                      setDebouncedQuery('');
                      setPage(1);
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button
                onClick={handleSearch}
                disabled={loadingLeads}
                variant="default"
                size="default"
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>

            {/* Select All Checkbox */}
            {searchLeads.length > 0 && (
              <div className="flex items-center gap-2 p-2 border rounded-md bg-muted/30">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                />
                <span className="text-sm font-medium">
                  Select all visible ({searchLeads.length} lead{searchLeads.length !== 1 ? "s" : ""})
                </span>
              </div>
            )}

            {/* Leads List - Table Style Matching Leads Page */}
            <div className="border rounded-md overflow-hidden">
              {loadingLeads ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                  <p>Loading leads...</p>
                </div>
              ) : searchError ? (
                <div className="p-4 text-center text-sm text-destructive border border-destructive/50 rounded-md bg-destructive/10">
                  <p className="font-medium mb-1">Error loading leads</p>
                  <p className="text-xs break-words">{searchError}</p>
                  <p className="text-xs mt-2 text-muted-foreground">Please check server logs and ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are configured.</p>
                </div>
              ) : searchLeads.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  <p className="font-medium mb-1">No leads with phone numbers found</p>
                  <p className="text-xs">Make sure your leads have phone numbers in the "Phone Number" field.</p>
                </div>
              ) : (
                <div className="overflow-y-auto max-h-64">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 border-b">
                      <tr>
                        <th className="text-left p-2 font-medium w-12">
                          <Checkbox
                            checked={allSelected}
                            onCheckedChange={toggleSelectAll}
                          />
                        </th>
                        <th className="text-left p-2 font-medium">Name</th>
                        <th className="text-left p-2 font-medium">Job Title</th>
                        <th className="text-left p-2 font-medium">Company</th>
                        <th className="text-left p-2 font-medium">Phone Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      {searchLeads
                        .filter((lead) => {
                          // Double-check: only show leads with phone numbers
                          const phone = lead["Phone Number"];
                          return phone && String(phone).trim() !== '';
                        })
                        .map((lead) => {
                          const phone = lead["Phone Number"]!;
                          const isSelected = selected.has(phone);
                          const name = lead.fullName || `${lead.firstName || ""} ${lead.lastName || ""}`.trim() || "Unknown";
                          const jobTitle = lead.jobTitle || lead.headline || "—";
                          const company = lead.company || "—";
                          
                          return (
                            <tr
                              key={phone}
                              className={`border-b hover:bg-muted/30 cursor-pointer ${isSelected ? 'bg-muted/50' : ''}`}
                              onClick={() => toggleLead(phone)}
                            >
                              <td className="p-2" onClick={(e) => e.stopPropagation()}>
                                <Checkbox 
                                  checked={isSelected} 
                                  onCheckedChange={(checked) => {
                                    if (checked !== undefined) {
                                      toggleLead(phone);
                                    }
                                  }}
                                />
                              </td>
                              <td className="p-2 font-medium whitespace-nowrap">{name}</td>
                              <td className="p-2 text-muted-foreground whitespace-nowrap truncate max-w-xs">{jobTitle}</td>
                              <td className="p-2 text-muted-foreground whitespace-nowrap truncate max-w-xs">{company}</td>
                              <td className="p-2 text-muted-foreground whitespace-nowrap font-mono text-xs">{phone}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Pagination */}
            {total > 0 && (
              <div className="flex items-center justify-between text-sm">
                <div className="text-muted-foreground">
                  Showing {searchLeads.length > 0 ? (page - 1) * limit + 1 : 0} to {Math.min(page * limit, total)} of {total}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={!canGoPrevious || loadingLeads}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-muted-foreground">
                    Page {page} of {totalPages || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={!canGoNext || loadingLeads}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {selectedCount > 0 && (
              <p className="text-sm text-muted-foreground">
                {selectedCount} recipient{selectedCount !== 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          {/* Message Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Message</label>
              <span className={`text-xs ${charCount > maxChars ? "text-destructive" : "text-muted-foreground"}`}>
                {charCount} / {maxChars} characters
              </span>
            </div>
            <Textarea
              placeholder="Hi {firstName}, I wanted to connect..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Use {"{firstName}"} to personalize messages (e.g., "Hi {"{firstName}"}, I wanted to connect...")
            </p>
            {charCount > maxChars && (
              <p className="text-xs text-destructive">
                Message exceeds {maxChars} characters and will be split into multiple SMS messages.
              </p>
            )}
          </div>

          {/* Results */}
          {results && (
            <div className="space-y-2 border rounded-md p-4 bg-muted/50">
              <h4 className="text-sm font-medium">Send Results</h4>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {results.map((result, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    {result.success ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-green-600">
                          {result.recipient}: Sent ({result.status})
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-destructive" />
                        <span className="text-destructive">
                          {result.recipient}: Failed - {result.error || "Unknown error"}
                        </span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending || !from || selectedCount === 0 || !body.trim()}>
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <MessageSquare className="h-4 w-4 mr-2" />
                Send SMS ({selectedCount})
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
