import {
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface LineChartProps {
  data: Array<{ value: number; label?: string; timestamp?: string }>;
  dataKey?: string;
  xAxisKey?: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  strokeWidth?: number;
  className?: string;
}

export function LineChart({
  data,
  dataKey = 'value',
  xAxisKey = 'label',
  color = '#06b6d4',
  height = 150,
  showGrid = true,
  showLegend = false,
  strokeWidth = 2,
  className = '',
}: LineChartProps) {
  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReLineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="rgba(148, 163, 184, 0.1)" 
              vertical={false}
            />
          )}
          <XAxis 
            dataKey={xAxisKey} 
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
            labelStyle={{ color: '#94a3b8' }}
          />
          {showLegend && <Legend wrapperStyle={{ fontSize: '12px' }} />}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={strokeWidth}
            dot={false}
            activeDot={{ r: 4, fill: color, stroke: '#fff', strokeWidth: 2 }}
          />
        </ReLineChart>
      </ResponsiveContainer>
    </div>
  );
}
