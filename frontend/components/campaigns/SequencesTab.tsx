'use client';

interface Sequence {
  step: number;
  subject?: string;
  body?: string;
  wait_days?: number;
  [key: string]: any;
}

interface SequencesTabProps {
  campaign: any;
}

export function SequencesTab({ campaign }: SequencesTabProps) {
  const sequences = campaign?.sequences || [];

  if (sequences.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No sequences found for this campaign
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Email Sequences</h3>
      
      <div className="space-y-4">
        {sequences.map((sequence: Sequence, index: number) => (
          <div key={index} className="border rounded-lg p-6 bg-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="font-semibold text-lg">Step {sequence.step || index + 1}</h4>
                {sequence.wait_days && (
                  <p className="text-sm text-gray-500 mt-1">
                    Wait {sequence.wait_days} day{sequence.wait_days !== 1 ? 's' : ''} before sending
                  </p>
                )}
              </div>
            </div>
            
            {sequence.subject && (
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Subject:</p>
                <p className="text-gray-900">{sequence.subject}</p>
              </div>
            )}
            
            {sequence.body && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Body:</p>
                <div className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded border">
                  {sequence.body}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

