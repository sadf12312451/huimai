import { motion } from 'framer-motion';

interface GaugeChartProps {
  value: number;
  max?: number;
  min?: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
  showValue?: boolean;
  unit?: string;
  className?: string;
}

export function GaugeChart({
  value,
  max = 100,
  min = 0,
  label,
  size = 120,
  strokeWidth = 10,
  color = '#06b6d4',
  showValue = true,
  unit = '%',
  className = '',
}: GaugeChartProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const progress = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const dashOffset = circumference * (1 - progress);

  // Color based on value
  const getColor = () => {
    if (value >= 90) return '#22c55e';
    if (value >= 70) return '#eab308';
    if (value >= 50) return '#f97316';
    return '#ef4444';
  };

  const finalColor = color === 'auto' ? getColor() : color;

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <svg width={size} height={size / 2 + 10} className="overflow-visible">
        {/* Background arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="rgba(148, 163, 184, 0.2)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        
        {/* Progress arc */}
        <motion.path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={finalColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 6px ${finalColor}40)`,
          }}
        />
      </svg>
      
      {/* Value display */}
      {showValue && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/4 text-center">
          <motion.span
            className="text-2xl font-bold font-mono-num"
            style={{ color: finalColor }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {value}
          </motion.span>
          <span className="text-xs text-gray-500 ml-0.5">{unit}</span>
        </div>
      )}
      
      {/* Label */}
      {label && (
        <span className="text-xs text-gray-400 mt-1">{label}</span>
      )}
    </div>
  );
}
