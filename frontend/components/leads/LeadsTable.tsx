'use client';

import { useState } from 'react';
import { Lead } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EditLeadDialog } from './EditLeadDialog';
import { LeadDetailsDialog } from './LeadDetailsDialog';
import { ExternalLink, Edit, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface LeadsTableProps {
  leads: Lead[];
  onUpdate: () => void;
}

export function LeadsTable({ leads, onUpdate }: LeadsTableProps) {
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);

  const toggleSelectAll = () => {
    if (selectedLeads.length === leads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(leads.map(l => l.id));
    }
  };

  const toggleSelectLead = (id: string) => {
    setSelectedLeads(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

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
    <div className="space-y-4">
      {selectedLeads.length > 0 && (
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <span className="text-sm font-medium">{selectedLeads.length} lead(s) selected</span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedLeads([])}
            >
              Clear Selection
            </Button>
          </div>
        </div>
      )}

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedLeads.length === leads.length && leads.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Headline</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>LinkedIn</TableHead>
              <TableHead>Temperature</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Outreach</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Reply</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={13} className="text-center py-8 text-muted-foreground">
                  No leads found
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedLeads.includes(lead.id)}
                      onCheckedChange={() => toggleSelectLead(lead.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{lead.name || '—'}</TableCell>
                  <TableCell className="max-w-xs truncate">{lead.headline || '—'}</TableCell>
                  <TableCell>{lead.company || '—'}</TableCell>
                  <TableCell>{lead.title || '—'}</TableCell>
                  <TableCell>
                    {lead.linkedinUrl ? (
                      <a
                        href={lead.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    {lead.outreachSent ? (
                      <Badge variant="default">Yes</Badge>
                    ) : (
                      <Badge variant="secondary">No</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {lead.messageSent ? (
                      <Badge variant="default">Yes</Badge>
                    ) : (
                      <Badge variant="secondary">No</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {lead.replyText ? (
                      <div className="max-w-xs">
                        <Badge variant="default" className="mb-1">Replied</Badge>
                        <p className="text-xs text-muted-foreground truncate">
                          {lead.replyText.slice(0, 40)}
                          {lead.replyText.length > 40 ? '...' : ''}
                        </p>
                      </div>
                    ) : (
                      <Badge variant="secondary">No Reply</Badge>
                    )}
                  </TableCell>
                  <TableCell>{getTemperatureBadge(lead.leadTemperature)}</TableCell>
                  <TableCell>{lead.email || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(lead.lastUpdated), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewingLead(lead)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingLead(lead)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingLead && (
        <EditLeadDialog
          lead={editingLead}
          open={!!editingLead}
          onOpenChange={(open) => !open && setEditingLead(null)}
          onSuccess={() => {
            setEditingLead(null);
            onUpdate();
          }}
        />
      )}

      {viewingLead && (
        <LeadDetailsDialog
          lead={viewingLead}
          open={!!viewingLead}
          onOpenChange={(open) => !open && setViewingLead(null)}
        />
      )}
    </div>
  );
}
