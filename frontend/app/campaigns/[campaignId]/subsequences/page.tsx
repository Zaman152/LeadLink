'use client';

import { useParams } from 'next/navigation';
import { RefreshCw, GitBranch, ChevronRight, Mail, Clock, FileText, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCampaignSubsequences } from '@/hooks/useCampaignSubsequences';

export default function CampaignSubsequencesPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;
  const { subsequences, loading, error, loadMore, hasMore, refresh } = useCampaignSubsequences(campaignId);

  if (loading && subsequences.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading subsequences...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Subsequences</h2>
          <p className="text-gray-600 mt-1">
            {subsequences.length} subsequence{subsequences.length !== 1 ? 's' : ''} configured
            {hasMore && ' (more available)'}
          </p>
        </div>
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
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

      {/* Subsequences List */}
      {subsequences.length === 0 && !loading ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
          <GitBranch className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">No subsequences found</p>
          <p className="text-gray-400 text-sm">
            This campaign doesn't have any follow-up subsequences configured yet.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {subsequences.map((subsequence: any, index: number) => {
              const sequences = subsequence.sequences || [];
              const conditions = subsequence.conditions || {};
              
              return (
                <Card key={subsequence.id || index} className="overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 border-b">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">
                          {subsequence.name || `Subsequence ${index + 1}`}
                        </CardTitle>
                        <CardDescription>
                          {subsequence.description || 'Follow-up sequence for this campaign'}
                        </CardDescription>
                      </div>
                      {subsequence.status && (
                        <span className={`px-3 py-1 rounded-xl text-xs font-medium ${
                          subsequence.status === 'active' 
                            ? 'bg-pastel-mint text-gray-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {subsequence.status}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {/* Conditions */}
                    {(conditions.reply_condition || conditions.open_condition || conditions.click_condition) && (
                      <div className="mb-6 p-4 bg-pastel-mint/50 rounded-xl border border-pastel-mint/50">
                        <div className="flex items-center gap-2 mb-3">
                          <Filter className="h-4 w-4 text-blue-600" />
                          <p className="text-sm font-medium text-blue-900">Trigger Conditions</p>
                        </div>
                        <div className="space-y-2 text-sm">
                          {conditions.reply_condition && (
                            <div className="flex items-center gap-2">
                              <span className="text-blue-700">↩️</span>
                              <span className="text-blue-800">Triggers on reply</span>
                            </div>
                          )}
                          {conditions.open_condition && (
                            <div className="flex items-center gap-2">
                              <span className="text-blue-700">📧</span>
                              <span className="text-blue-800">Triggers on email open</span>
                            </div>
                          )}
                          {conditions.click_condition && (
                            <div className="flex items-center gap-2">
                              <span className="text-blue-700">🖱️</span>
                              <span className="text-blue-800">Triggers on link click</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Schedule */}
                    {subsequence.schedule && (
                      <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <p className="text-sm font-medium text-gray-700">Schedule</p>
                        </div>
                        <div className="text-sm text-gray-600">
                          {JSON.stringify(subsequence.schedule, null, 2)}
                        </div>
                      </div>
                    )}

                    {/* Sequences */}
                    {sequences.length > 0 ? (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-4">
                          Sequence Steps ({sequences.length})
                        </h4>
                        <div className="space-y-3">
                          {sequences.map((seq: any, seqIndex: number) => {
                            const stepNumber = seq.step || seq.step_number || seqIndex + 1;
                            const waitDays = seq.wait_days || seq.delay_days || 0;
                            const variants = seq.variants || [seq].filter(Boolean);

                            return (
                              <div
                                key={seqIndex}
                                className="p-4 rounded-xl border border-gray-200 bg-white"
                              >
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center gap-2">
                                    <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-pastel-purple text-gray-800 font-bold text-sm">
                                      {stepNumber}
                                    </div>
                                    <span className="font-medium text-gray-900">
                                      Step {stepNumber}
                                    </span>
                                    {waitDays > 0 && (
                                      <span className="text-xs text-gray-500">
                                        (Wait {waitDays} day{waitDays !== 1 ? 's' : ''})
                                      </span>
                                    )}
                                  </div>
                                  {variants.length > 1 && (
                                    <span className="text-xs text-gray-500">
                                      {variants.length} variants
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-3">
                                  {variants.map((variant: any, variantIndex: number) => (
                                    <div
                                      key={variantIndex}
                                      className={`p-3 rounded border ${
                                        variants.length > 1 ? 'bg-gray-50' : 'bg-white'
                                      }`}
                                    >
                                      {variants.length > 1 && (
                                        <p className="text-xs font-medium text-gray-500 mb-2">
                                          Variant {variantIndex + 1}
                                        </p>
                                      )}
                                      {variant.subject && (
                                        <div className="mb-2">
                                          <p className="text-xs text-gray-500 mb-1">Subject:</p>
                                          <p className="text-sm font-medium text-gray-900">
                                            {variant.subject}
                                          </p>
                                        </div>
                                      )}
                                      {variant.body && (
                                        <div>
                                          <p className="text-xs text-gray-500 mb-1">Body:</p>
                                          <p className="text-sm text-gray-700 line-clamp-3">
                                            {variant.body}
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500 text-sm">
                        No sequence steps configured for this subsequence
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="flex items-center justify-center pt-4">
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
                    Load More Subsequences
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {!hasMore && subsequences.length > 0 && (
            <div className="text-center text-sm text-gray-500">
              All subsequences loaded ({subsequences.length} total)
            </div>
          )}
        </>
      )}
    </div>
  );
}

