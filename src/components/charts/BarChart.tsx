import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface BarChartProps {
  data: { name: string; value: number; color?: string }[];
  height?: number;
  showGrid?: boolean;
  barSize?: number;
  radius?: number;
  className?: string;
}

const defaultColors = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#eab308'];

export function BarChart({
  data,
  height = 150,
  showGrid = true,
  barSize = 20,
  radius = 4,
  className = '',
}: BarChartProps) {
  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReBarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="rgba(148, 163, 184, 0.1)" 
              vertical={false}
            />
          )}
          <XAxis 
            dataKey="name" 
            stroke="rgba(148, 163, 184, 0.3)"
            tick={{ fill: 'rgba(148, 163, 184, 0.6)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            stroke="rgba(148, 163, 184, 0.3)"
            tick={{ fill: 'rgba(148, 163, 184, 0.6)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            cursor={{ fill: 'rgba(6, 182, 212, 0.1)' }}
          />
          <Bar dataKey="value" radius={[radius, radius, 0, 0]} barSize={barSize}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color || defaultColors[index % defaultColors.length]} 
              />
            ))}
          </Bar>
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
}
