'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface TemperatureData {
  name: string;
  value: number;
}

interface LeadTemperatureChartProps {
  data: TemperatureData[];
}

const COLORS = {
  warm: '#fbbf24',      // Pastel amber/yellow for warm
  cold: '#7dd3fc',      // Pastel sky blue for cold
  no_response: '#d1d5db', // Soft gray for no response
};

const COLORS_ARRAY = [COLORS.warm, COLORS.cold, COLORS.no_response];

export function LeadTemperatureChart({ data }: LeadTemperatureChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No temperature data available
      </div>
    );
  }

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent, value }) => `${name}\n${value} (${(percent * 100).toFixed(0)}%)`}
            labelStyle={{ fontSize: '11px', fill: '#374151', fontWeight: 500 }}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => {
              // Map temperature names to colors
              const nameLower = entry.name.toLowerCase();
              let color = COLORS_ARRAY[index % COLORS_ARRAY.length];
              
              if (nameLower.includes('warm')) {
                color = COLORS.warm;
              } else if (nameLower.includes('cold')) {
                color = COLORS.cold;
              } else if (nameLower.includes('no response') || nameLower.includes('no_response')) {
                color = COLORS.no_response;
              }
              
              return <Cell key={`cell-${index}`} fill={color} />;
            })}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '8px 12px'
            }}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="circle"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

