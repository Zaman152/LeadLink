'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface FunnelChartProps {
  data: {
    stage: string;
    count: number;
    percentage?: number;
  }[];
}

// Pastel colors matching the design
const COLORS = ['#a0d4b8', '#ffb3d1', '#ffe6a0', '#d4b3ff', '#b3d4ff'];

export function FunnelChart({ data }: FunnelChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        No funnel data available
      </div>
    );
  }

  const chartData = data.map((item, index) => ({
    ...item,
    percentage: item.percentage || ((item.count / data[0]?.count) * 100).toFixed(1),
  }));

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 20, right: 40, left: 100, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
          <XAxis 
            type="number" 
            stroke="#6b7280" 
            fontSize={12}
            tick={{ fill: '#6b7280' }}
          />
          <YAxis 
            dataKey="stage" 
            type="category" 
            stroke="#6b7280" 
            width={90}
            fontSize={12}
            tick={{ fill: '#374151', fontWeight: 500 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              padding: '12px',
            }}
            formatter={(value: number, name: string) => {
              if (name === 'count') {
                return [value.toLocaleString(), 'Count'];
              }
              return value;
            }}
            labelStyle={{ fontWeight: 600, marginBottom: '8px', color: '#111827' }}
          />
          <Bar dataKey="count" radius={[0, 12, 12, 0]} barSize={40}>
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[index % COLORS.length]}
                style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

