import { LucideIcon } from 'lucide-react';

interface MetricsCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  icon?: LucideIcon;
  iconColor?: string;
  gradient?: string;
}

export function MetricsCard({ 
  title, 
  value, 
  subValue, 
  icon: Icon,
  iconColor = 'text-blue-500',
  gradient = 'from-blue-50 to-indigo-50'
}: MetricsCardProps) {
  return (
    <div className="group relative bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-gray-200/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Gradient background overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-0`} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <h4 className="text-sm font-medium text-gray-600 uppercase tracking-wide">{title}</h4>
          {Icon && (
            <div className={`p-2 rounded-xl bg-white/60 shadow-sm ${iconColor}`}>
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
        <p className="text-4xl font-bold text-gray-900 mb-1 tracking-tight">{value}</p>
        {subValue && (
          <p className="text-sm text-gray-500 font-medium mt-2">{subValue}</p>
        )}
      </div>
      
      {/* Decorative corner accent */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-100/30 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
}

