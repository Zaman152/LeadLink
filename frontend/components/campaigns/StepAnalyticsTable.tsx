interface StepData {
  step: number;
  variant?: string;
  sent: number;
  opened?: number;
  unique_opened?: number;
  replies?: number;
  unique_replies?: number;
  clicks?: number;
  unique_clicks?: number;
  opportunities?: number;
  unique_opportunities?: number;
}

interface StepAnalyticsTableProps {
  data: StepData[];
}

export function StepAnalyticsTable({ data }: StepAnalyticsTableProps) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No step analytics data available
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 px-4 font-medium text-gray-700">Step</th>
            <th className="text-left py-2 px-4 font-medium text-gray-700">Variant</th>
            <th className="text-left py-2 px-4 font-medium text-gray-700">Sent</th>
            <th className="text-left py-2 px-4 font-medium text-gray-700">Opened</th>
            <th className="text-left py-2 px-4 font-medium text-gray-700">Replied</th>
            <th className="text-left py-2 px-4 font-medium text-gray-700">Clicked</th>
            <th className="text-left py-2 px-4 font-medium text-gray-700">Opportunities</th>
          </tr>
        </thead>
        <tbody>
          {data.map((step, i) => {
            const opened = step.opened || step.unique_opened || 0;
            const replies = step.replies || step.unique_replies || 0;
            const clicks = step.clicks || step.unique_clicks || 0;
            const openRate = step.sent > 0 ? ((opened / step.sent) * 100).toFixed(1) : '0.0';
            const replyRate = step.sent > 0 ? ((replies / step.sent) * 100).toFixed(1) : '0.0';
            
            return (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4">Step {step.step}</td>
                <td className="py-2 px-4 text-gray-600">{step.variant || '—'}</td>
                <td className="py-2 px-4">{step.sent}</td>
                <td className="py-2 px-4">
                  {opened} | {openRate}%
                </td>
                <td className="py-2 px-4">
                  {replies} | {replyRate}%
                </td>
                <td className="py-2 px-4">{clicks}</td>
                <td className="py-2 px-4">{step.opportunities || step.unique_opportunities || 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

