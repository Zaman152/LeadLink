"use client";

import { useState, useEffect } from "react";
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
import { MessageSquare, Loader2, CheckCircle2, XCircle } from "lucide-react";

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
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<SendResult[] | null>(null);

  // Filter leads that have phone numbers
  const leadsWithPhone = leads.filter(
    (l) => l["Phone Number"] && String(l["Phone Number"]).trim()
  );

  // Filter leads based on search query
  const filtered = query.trim()
    ? leadsWithPhone.filter((l) => {
        const searchLower = query.toLowerCase();
        const name = (l.fullName || `${l.firstName || ""} ${l.lastName || ""}`.trim() || "").toLowerCase();
        const phone = String(l["Phone Number"] || "").toLowerCase();
        const company = (l.company || "").toLowerCase();
        return name.includes(searchLower) || phone.includes(searchLower) || company.includes(searchLower);
      })
    : leadsWithPhone; // Show all leads with phones when no search query

  // Debug logging (remove in production)
  useEffect(() => {
    if (open) {
      console.log("[TwilioQuickSms] Total leads:", leads.length);
      console.log("[TwilioQuickSms] Leads with phone:", leadsWithPhone.length);
      console.log("[TwilioQuickSms] Filtered leads:", filtered.length);
      console.log("[TwilioQuickSms] Search query:", query);
    }
  }, [open, leads.length, leadsWithPhone.length, filtered.length, query]);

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
      setSelected(new Set());
      setBody("");
      setResults(null);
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
      const allPhones = new Set(filtered.map((l) => l["Phone Number"]!).filter(Boolean));
      setSelected(allPhones);
    } else {
      setSelected(new Set());
    }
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
      const res = await fetch("/api/twilio/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          recipients,
          body: body.trim(),
        }),
      });

      const json = await res.json();

      if (json.ok && json.results) {
        setResults(json.results);
        // Clear selected leads and message on success
        setSelected(new Set());
        setBody("");
      } else {
        alert(`Failed to send SMS: ${json.details || json.error || "Unknown error"}`);
      }
    } catch (err: any) {
      alert(`Error sending SMS: ${String(err)}`);
    } finally {
      setSending(false);
    }
  };

  const selectedCount = selected.size;
  const allSelected = filtered.length > 0 && selectedCount === filtered.length && filtered.every(l => selected.has(l["Phone Number"]!));
  const charCount = body.length;
  const maxChars = 1600; // SMS character limit (Twilio supports up to 1600)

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

          {/* Search Leads */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Leads</label>
            <Input
              placeholder="Search by name, phone, or company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            {/* Select All Checkbox - Show when there are leads to display */}
            {filtered.length > 0 && (
              <div className="flex items-center gap-2 p-2 border rounded-md bg-muted/30">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                />
                <span className="text-sm font-medium">
                  Select all visible ({filtered.length} lead{filtered.length !== 1 ? "s" : ""})
                </span>
              </div>
            )}
            
            {/* Info message when no results but there are leads with phones */}
            {leadsWithPhone.length > 0 && filtered.length === 0 && query.trim() && (
              <div className="p-2 border rounded-md bg-yellow-50 text-yellow-800 text-sm">
                No leads match "{query}". Clear the search to see all {leadsWithPhone.length} lead{leadsWithPhone.length !== 1 ? "s" : ""} with phone numbers.
              </div>
            )}

            {/* Leads List */}
            <div className="border rounded-md max-h-48 overflow-y-auto">
              {leadsWithPhone.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  <p className="font-medium mb-1">No leads with phone numbers found</p>
                  <p className="text-xs">Make sure your leads have phone numbers in the "Phone Number" field.</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  <p className="font-medium mb-1">No leads match your search</p>
                  <p className="text-xs">Try clearing the search or using different keywords.</p>
                </div>
              ) : (
                <div className="divide-y">
                  {filtered.map((lead) => {
                    const phone = lead["Phone Number"]!;
                    const isSelected = selected.has(phone);
                    const name = lead.fullName || `${lead.firstName || ""} ${lead.lastName || ""}`.trim() || "Unknown";
                    
                    return (
                      <div
                        key={phone}
                        className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer"
                        onClick={() => toggleLead(phone)}
                      >
                        <Checkbox 
                          checked={isSelected} 
                          onCheckedChange={(checked) => {
                            // Prevent event bubbling
                            if (checked !== undefined) {
                              toggleLead(phone);
                            }
                          }}
                        />
                        <div className="flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                          <div className="font-medium truncate">{name}</div>
                          <div className="text-sm text-muted-foreground truncate">
                            {lead.jobTitle && `${lead.jobTitle}${lead.company ? " at " : ""}`}
                            {lead.company}
                          </div>
                          <div className="text-sm text-muted-foreground">{phone}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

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

