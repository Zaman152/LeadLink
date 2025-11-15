'use client';

interface OptionsTabProps {
  campaign: any;
}

export function OptionsTab({ campaign }: OptionsTabProps) {
  if (!campaign) {
    return (
      <div className="text-center py-8 text-gray-500">
        Loading campaign options...
      </div>
    );
  }

  const settings = campaign.settings || {};
  const options = {
    'Campaign Name': campaign.name,
    'Status': campaign.status === 1 ? 'Active' : campaign.status === 2 ? 'Paused' : 'Draft',
    'Follow-up Settings': settings.follow_up_enabled ? 'Enabled' : 'Disabled',
    'Unsubscribe Handling': settings.unsubscribe_handling || 'Default',
    'Bounce Handling': settings.bounce_handling || 'Default',
    ...settings,
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Campaign Options</h3>
      
      <div className="bg-white border rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(options).map(([key, value]) => {
            if (value === null || value === undefined) return null;
            
            return (
              <div key={key}>
                <p className="text-sm font-medium text-gray-700 mb-1">{key}</p>
                <p className="text-gray-900">
                  {typeof value === 'boolean' 
                    ? value ? 'Yes' : 'No'
                    : typeof value === 'object'
                    ? JSON.stringify(value, null, 2)
                    : String(value)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

