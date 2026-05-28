interface StatCardProps {
  title: string;
  value: string | number;
  icon?: string;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
}

export default function StatCard({ title, value, icon, trend, className = '' }: StatCardProps) {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {trend && (
        <p className={`mt-2 text-xs font-medium ${trend.isUp ? 'text-green-600' : 'text-red-600'}`}>
          {trend.isUp ? '↑' : '↓'} {Math.abs(trend.value)}%
          <span className="text-gray-400 ml-1">vs last period</span>
        </p>
      )}
    </div>
  );
}