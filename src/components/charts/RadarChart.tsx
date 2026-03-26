import {
  RadarChart as ReRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface RadarChartProps {
  data: { subject: string; value: number; fullMark?: number }[];
  height?: number;
  color?: string;
  fillColor?: string;
  className?: string;
}

export function RadarChart({
  data,
  height = 200,
  color = '#06b6d4',
  fillColor = 'rgba(6, 182, 212, 0.3)',
  className = '',
}: RadarChartProps) {
  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReRadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="rgba(148, 163, 184, 0.2)" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: 'rgba(148, 163, 184, 0.7)', fontSize: 10 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]} 
            tick={false}
            axisLine={false}
          />
          <Radar
            name="风险值"
            dataKey="value"
            stroke={color}
            fill={fillColor}
            fillOpacity={1}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
        </ReRadarChart>
      </ResponsiveContainer>
    </div>
  );
}
