'use client';

interface Subsequence {
  id: string;
  name: string;
  status?: number;
  [key: string]: any;
}

interface SubsequencesTabProps {
  subsequences: Subsequence[];
  loading?: boolean;
}

export function SubsequencesTab({ subsequences, loading }: SubsequencesTabProps) {
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading subsequences...</p>
      </div>
    );
  }

  if (!subsequences || subsequences.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No subsequences found for this campaign
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Subsequences ({subsequences.length})</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subsequences.map((subsequence) => (
          <div key={subsequence.id} className="border rounded-lg p-6 bg-white hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold">{subsequence.name}</h4>
              <span className={`px-2 py-1 rounded-full text-xs ${
                subsequence.status === 1
                  ? 'bg-green-100 text-green-800'
                  : subsequence.status === 2
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {subsequence.status === 1 ? 'Active' : subsequence.status === 2 ? 'Paused' : 'Draft'}
              </span>
            </div>
            {subsequence.description && (
              <p className="text-sm text-gray-600 mt-2">{subsequence.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

