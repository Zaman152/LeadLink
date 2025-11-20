'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DailyData {
  date: string;
  sent?: number;
  contacted?: number;
  opened?: number;
  unique_opened?: number;
  replies?: number;
  unique_replies?: number;
  clicks?: number;
  unique_clicks?: number;
  opportunities?: number;
  unique_opportunities?: number;
}

interface AnalyticsChartProps {
  data: DailyData[];
}

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  // Transform data for chart
  const chartData = data.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    Sent: item.sent || item.contacted || 0,
    Opened: item.opened || item.unique_opened || 0,
    Replies: item.replies || item.unique_replies || 0,
    Clicks: item.clicks || item.unique_clicks || 0,
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a0d4b8" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#a0d4b8" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffe6a0" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ffe6a0" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorReplies" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffb3d1" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ffb3d1" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d4b3ff" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#d4b3ff" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#6b7280" />
          <YAxis stroke="#6b7280" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: '1px solid #e5e7eb',
              borderRadius: '12px'
            }} 
          />
          <Legend />
          <Area type="monotone" dataKey="Sent" stroke="#a0d4b8" fillOpacity={1} fill="url(#colorSent)" />
          <Area type="monotone" dataKey="Opened" stroke="#ffe6a0" fillOpacity={1} fill="url(#colorOpened)" />
          <Area type="monotone" dataKey="Replies" stroke="#ffb3d1" fillOpacity={1} fill="url(#colorReplies)" />
          <Area type="monotone" dataKey="Clicks" stroke="#d4b3ff" fillOpacity={1} fill="url(#colorClicks)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

