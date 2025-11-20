'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function CampaignSchedulePage() {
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
        <p className="text-gray-600">Loading schedule...</p>
      </div>
    );
  }

  const schedule = campaign?.campaign_schedule || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Campaign Schedule</h2>
        <p className="text-gray-600 mb-6">Configure when and how often emails are sent</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
        {Object.keys(schedule).length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No schedule information available for this campaign
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schedule.timezone && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Timezone</p>
                <p className="text-gray-900">{schedule.timezone}</p>
              </div>
            )}
            
            {schedule.start_date && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Start Date</p>
                <p className="text-gray-900">
                  {new Date(schedule.start_date).toLocaleDateString()}
                </p>
              </div>
            )}
            
            {schedule.end_date && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">End Date</p>
                <p className="text-gray-900">
                  {new Date(schedule.end_date).toLocaleDateString()}
                </p>
              </div>
            )}
            
            {schedule.daily_limit && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Daily Limit</p>
                <p className="text-gray-900">{schedule.daily_limit} emails per day</p>
              </div>
            )}

            {schedule.send_days && (
              <div className="md:col-span-2">
                <p className="text-sm font-medium text-gray-700 mb-2">Send Days</p>
                <div className="flex gap-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => {
                    const dayKey = day.toLowerCase().slice(0, 3);
                    const isEnabled = schedule.send_days?.[dayKey] !== false;
                    return (
                      <span
                        key={day}
                        className={`px-3 py-1 rounded-xl text-sm font-medium ${
                          isEnabled
                            ? 'bg-pastel-mint text-gray-800'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {day.slice(0, 3)}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {schedule.send_time && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Send Time</p>
                <p className="text-gray-900">{schedule.send_time}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

