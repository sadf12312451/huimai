import {
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface PieChartProps {
  data: { name: string; value: number; color?: string }[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLegend?: boolean;
  className?: string;
}

const defaultColors = {
  normal: '#22c55e',
  low: '#3b82f6',
  medium: '#eab308',
  high: '#f97316',
  critical: '#ef4444',
  empty: '#6b7280',
  offline: '#374151',
};

export function PieChart({
  data,
  height = 200,
  innerRadius = 60,
  outerRadius = 80,
  showLegend = true,
  className = '',
}: PieChartProps) {
  const getColor = (name: string) => {
    const key = name.toLowerCase();
    if (key.includes('正常')) return defaultColors.normal;
    if (key.includes('低')) return defaultColors.low;
    if (key.includes('中')) return defaultColors.medium;
    if (key.includes('高')) return defaultColors.high;
    if (key.includes('极高') || key.includes('严重')) return defaultColors.critical;
    if (key.includes('空')) return defaultColors.empty;
    if (key.includes('离线')) return defaultColors.offline;
    return '#06b6d4';
  };

  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RePieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color || getColor(entry.name)} 
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          {showLegend && (
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
              wrapperStyle={{ fontSize: '11px' }}
            />
          )}
        </RePieChart>
      </ResponsiveContainer>
    </div>
  );
}
