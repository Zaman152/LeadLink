'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function CampaignOptionsPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;
  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCampaign();
  }, [campaignId]);

  const loadCampaign = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/instantly/campaign/${campaignId}`);
      if (response.ok) {
        const data = await response.json();
        setCampaign(data);
      }
    } catch (err) {
      console.error('Error loading campaign:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading options...</p>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-8 text-gray-500">
        Campaign not found
      </div>
    );
  }

  // Get all campaign options/settings
  const options = {
    'Campaign Name': campaign.name,
    'Status': campaign.status === 1 ? 'Active' : campaign.status === 2 ? 'Paused' : campaign.status === 3 ? 'Completed' : 'Draft',
    ...campaign.settings,
    ...campaign,
  };

  // Remove duplicates and null values
  const displayOptions = Object.entries(options)
    .filter(([key, value]) => {
      // Skip internal fields and null values
      if (key === 'id' || key === 'sequences' || key === 'campaign_schedule' || value === null || value === undefined) {
        return false;
      }
      // Skip if it's an object (we'll handle those separately)
      if (typeof value === 'object' && !Array.isArray(value)) {
        return false;
      }
      return true;
    })
    .slice(0, 20); // Limit to 20 options for display

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Campaign Options</h2>
        <p className="text-gray-600 mb-6">View and manage campaign configuration</p>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayOptions.map(([key, value]) => (
            <div key={key}>
              <p className="text-sm font-medium text-gray-700 mb-1">
                {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </p>
              <p className="text-gray-900">
                {typeof value === 'boolean' 
                  ? value ? 'Yes' : 'No'
                  : Array.isArray(value)
                  ? value.length > 0 ? `${value.length} items` : 'Empty'
                  : String(value)}
              </p>
            </div>
          ))}
        </div>

        {displayOptions.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No options available
          </div>
        )}
      </div>
    </div>
  );
}

