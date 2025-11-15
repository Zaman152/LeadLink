'use client';

import { Lead } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ExternalLink } from 'lucide-react';

interface LeadDetailsDialogProps {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeadDetailsDialog({ lead, open, onOpenChange }: LeadDetailsDialogProps) {
  const getTemperatureBadge = (temp: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive', label: string }> = {
      warm: { variant: 'default', label: 'Warm' },
      cold: { variant: 'destructive', label: 'Cold' },
      no_response: { variant: 'secondary', label: 'No Response' },
    };
    const config = variants[temp] || variants.no_response;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Lead Details</DialogTitle>
          <DialogDescription>Complete information for this lead</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Name</label>
              <p className="mt-1">{lead.name || '—'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Title</label>
              <p className="mt-1">{lead.title || '—'}</p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Company</label>
            <p className="mt-1">{lead.company || '—'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">LinkedIn URL</label>
            <p className="mt-1">
              <a
                href={lead.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline flex items-center gap-1"
              >
                {lead.linkedinUrl} <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <p className="mt-1">{lead.email || '—'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Phone</label>
              <p className="mt-1">{lead.phone || '—'}</p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Location</label>
            <p className="mt-1">{lead.location || '—'}</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Outreach Sent</label>
              <p className="mt-1">
                {lead.outreachSent ? (
                  <Badge variant="default">Yes</Badge>
                ) : (
                  <Badge variant="secondary">No</Badge>
                )}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Message Sent</label>
              <p className="mt-1">
                {lead.messageSent ? (
                  <Badge variant="default">Yes</Badge>
                ) : (
                  <Badge variant="secondary">No</Badge>
                )}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Lead Temperature</label>
              <p className="mt-1">{getTemperatureBadge(lead.leadTemperature)}</p>
            </div>
          </div>
          {lead.messageContent && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Message Content</label>
              <p className="mt-1 p-3 bg-muted rounded-md">{lead.messageContent}</p>
            </div>
          )}
          {lead.replyText && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Reply</label>
              <p className="mt-1 p-3 bg-muted rounded-md">{lead.replyText}</p>
              {lead.replyTimestamp && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Replied on {format(new Date(lead.replyTimestamp), 'PPp')}
                </p>
              )}
            </div>
          )}
          {lead.notes && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Notes</label>
              <p className="mt-1 p-3 bg-muted rounded-md whitespace-pre-wrap">{lead.notes}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Created</label>
              <p className="mt-1 text-sm">{format(new Date(lead.createdAt), 'PPp')}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
              <p className="mt-1 text-sm">{format(new Date(lead.lastUpdated), 'PPp')}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

