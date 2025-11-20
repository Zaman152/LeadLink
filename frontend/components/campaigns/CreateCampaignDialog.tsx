'use client';

import { useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface SequenceStep {
  subject: string;
  body: string;
  wait_days: number;
}

interface CreateCampaignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateCampaignDialog({ open, onOpenChange, onSuccess }: CreateCampaignDialogProps) {
  const [campaignName, setCampaignName] = useState('');
  const [sequences, setSequences] = useState<SequenceStep[]>([
    { subject: '', body: '', wait_days: 0 },
    { subject: '', body: '', wait_days: 2 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addSequenceStep = () => {
    if (sequences.length < 4) {
      setSequences([...sequences, { subject: '', body: '', wait_days: 2 }]);
    }
  };

  const removeSequenceStep = (index: number) => {
    if (sequences.length > 2) {
      setSequences(sequences.filter((_, i) => i !== index));
    }
  };

  const updateSequence = (index: number, field: keyof SequenceStep, value: string | number) => {
    const updated = [...sequences];
    updated[index] = { ...updated[index], [field]: value };
    setSequences(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate
      if (!campaignName.trim()) {
        throw new Error('Campaign name is required');
      }

      if (sequences.length < 2) {
        throw new Error('At least 2 sequence steps are required');
      }

      // Validate each sequence
      for (let i = 0; i < sequences.length; i++) {
        const seq = sequences[i];
        if (!seq.subject.trim()) {
          throw new Error(`Sequence step ${i + 1} subject is required`);
        }
        if (!seq.body.trim()) {
          throw new Error(`Sequence step ${i + 1} body is required`);
        }
        if (seq.wait_days < 0) {
          throw new Error(`Sequence step ${i + 1} wait days must be 0 or greater`);
        }
      }

      const response = await fetch('/api/instantly/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: campaignName,
          sequences: sequences.map((seq, index) => ({
            subject: seq.subject,
            body: seq.body,
            wait_days: index === 0 ? 0 : seq.wait_days, // First step has no delay
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create campaign');
      }

      const data = await response.json();
      console.log('✅ Campaign created:', data);

      // Reset form
      setCampaignName('');
      setSequences([
        { subject: '', body: '', wait_days: 0 },
        { subject: '', body: '', wait_days: 2 },
      ]);
      
      onOpenChange(false);
      onSuccess();
    } catch (err: any) {
      console.error('Error creating campaign:', err);
      setError(err.message || 'Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Campaign</DialogTitle>
          <DialogDescription>
            Create a new email campaign with sequence steps. Define 2-4 email steps with delays between them.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Campaign Name */}
          <div>
            <Label htmlFor="campaign-name">Campaign Name *</Label>
            <Input
              id="campaign-name"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="e.g., Q4 Outreach Campaign"
              required
            />
          </div>

          {/* Sequence Steps */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label>Email Sequence Steps * (2-4 steps)</Label>
              {sequences.length < 4 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSequenceStep}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Step
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {sequences.map((sequence, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Step {index + 1}</h4>
                    {sequences.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSequenceStep(index)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`subject-${index}`}>Subject *</Label>
                    <Input
                      id={`subject-${index}`}
                      value={sequence.subject}
                      onChange={(e) => updateSequence(index, 'subject', e.target.value)}
                      placeholder="Email subject line"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor={`body-${index}`}>Email Body *</Label>
                    <Textarea
                      id={`body-${index}`}
                      value={sequence.body}
                      onChange={(e) => updateSequence(index, 'body', e.target.value)}
                      placeholder="Email body content. Use {{first_name}} for personalization."
                      rows={6}
                      required
                    />
                  </div>

                  {index > 0 && (
                    <div>
                      <Label htmlFor={`wait-${index}`}>
                        Wait Days (days before sending this step) *
                      </Label>
                      <Input
                        id={`wait-${index}`}
                        type="number"
                        min="0"
                        value={sequence.wait_days}
                        onChange={(e) => updateSequence(index, 'wait_days', parseInt(e.target.value) || 0)}
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Number of days to wait after the previous step before sending this email
                      </p>
                    </div>
                  )}

                  {index === 0 && (
                    <p className="text-xs text-gray-500">
                      First step is sent immediately when leads are added to the campaign
                    </p>
                  )}
                </div>
              ))}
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
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Campaign'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

