'use client';

interface ScheduleTabProps {
  campaign: any;
}

export function ScheduleTab({ campaign }: ScheduleTabProps) {
  const schedule = campaign?.campaign_schedule || {};

  if (!schedule || Object.keys(schedule).length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No schedule information available for this campaign
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Campaign Schedule</h3>
      
      <div className="bg-white border rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        </div>

        {schedule.send_days && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Send Days</p>
            <div className="flex gap-2">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => {
                const dayKey = day.toLowerCase().slice(0, 3);
                const isEnabled = schedule.send_days?.[dayKey] !== false;
                return (
                  <span
                    key={day}
                    className={`px-3 py-1 rounded-full text-sm ${
                      isEnabled
                        ? 'bg-blue-100 text-blue-800'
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

      {Object.keys(schedule).length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Schedule settings not configured
        </div>
      )}
    </div>
  );
}

