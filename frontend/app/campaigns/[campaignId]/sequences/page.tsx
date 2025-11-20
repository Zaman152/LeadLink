'use client';

import { useParams } from 'next/navigation';
import { RefreshCw, Mail, Clock, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCampaignSequences } from '@/hooks/useCampaignSequences';

export default function CampaignSequencesPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;
  const { sequences, campaign, loading, error, refresh } = useCampaignSequences(campaignId);

  if (loading && sequences.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading sequences...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-pastel-pink/50 border border-pastel-pink/50 rounded-xl p-4">
          <p className="text-red-800">{error}</p>
          <Button variant="outline" size="sm" onClick={refresh} className="mt-2">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const sequencesList = sequences || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Email Sequences</h2>
          <p className="text-gray-600 mt-1">
            {sequencesList.length} sequence step{sequencesList.length !== 1 ? 's' : ''} configured
            {campaign?.name && ` for ${campaign.name}`}
          </p>
        </div>
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Sequences List */}
      {sequencesList.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
          <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">No sequences found</p>
          <p className="text-gray-400 text-sm">
            This campaign doesn't have any email sequences configured yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sequencesList.map((sequence: any, index: number) => {
            const stepNumber = sequence.step || sequence.step_number || index + 1;
            const waitDays = sequence.wait_days || sequence.delay_days || 0;
            const variants = sequence.variants || [sequence].filter(Boolean);
            
            return (
              <Card key={index} className="overflow-hidden">
                <CardHeader className="bg-pastel-mint/30 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-pastel-mint text-gray-800 font-bold">
                        {stepNumber}
                      </div>
                      <div>
                        <CardTitle className="text-lg">Step {stepNumber}</CardTitle>
                        {waitDays > 0 && (
                          <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                            <Clock className="h-3 w-3" />
                            Wait {waitDays} day{waitDays !== 1 ? 's' : ''} before sending
                          </div>
                        )}
                      </div>
                    </div>
                    {variants.length > 1 && (
                      <span className="px-3 py-1 rounded-xl text-xs font-medium bg-pastel-purple text-gray-800">
                        {variants.length} variant{variants.length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {variants.map((variant: any, variantIndex: number) => (
                      <div
                        key={variantIndex}
                        className={`p-4 rounded-lg border ${
                          variants.length > 1 ? 'bg-gray-50' : 'bg-white'
                        }`}
                      >
                        {variants.length > 1 && (
                          <div className="mb-3 pb-3 border-b">
                            <span className="text-sm font-medium text-gray-700">
                              Variant {variantIndex + 1}
                            </span>
                          </div>
                        )}
                        
                        {variant.subject && (
                          <div className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Mail className="h-4 w-4 text-gray-400" />
                              <p className="text-sm font-medium text-gray-700">Subject Line</p>
                            </div>
                            <p className="text-gray-900 font-medium">{variant.subject}</p>
                          </div>
                        )}
                        
                        {variant.body && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="h-4 w-4 text-gray-400" />
                              <p className="text-sm font-medium text-gray-700">Email Body</p>
                            </div>
                            <div className="text-gray-700 whitespace-pre-wrap bg-white p-4 rounded border border-gray-200 max-h-64 overflow-y-auto">
                              {variant.body}
                            </div>
                          </div>
                        )}

                        {/* Additional variant metadata */}
                        {(variant.open_tracking || variant.click_tracking || variant.reply_tracking) && (
                          <div className="mt-3 pt-3 border-t flex gap-4 text-xs text-gray-500">
                            {variant.open_tracking && <span>📊 Open tracking</span>}
                            {variant.click_tracking && <span>🖱️ Click tracking</span>}
                            {variant.reply_tracking && <span>↩️ Reply tracking</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
