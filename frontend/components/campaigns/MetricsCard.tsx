interface MetricsCardProps {
  title: string;
  value: string | number;
  subValue?: string;
}

export function MetricsCard({ title, value, subValue }: MetricsCardProps) {
  return (
    <div className="bg-white p-6 rounded-lg border">
      <h4 className="text-sm text-gray-600 mb-2">{title}</h4>
      <p className="text-3xl font-bold">{value}</p>
      {subValue && <p className="text-sm text-gray-500 mt-1">{subValue}</p>}
    </div>
  );
}

