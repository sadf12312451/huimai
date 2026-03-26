import { motion } from 'framer-motion';
import type { RiskLevel } from '@/types';

interface RiskIndicatorProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const riskLabels: Record<RiskLevel, string> = {
  normal: '正常',
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  critical: '极高风险',
};

const riskColors: Record<RiskLevel, string> = {
  normal: 'bg-green-500',
  low: 'bg-blue-500',
  medium: 'bg-yellow-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500',
};

const sizeClasses = {
  sm: 'w-2 h-2',
  md: 'w-3 h-3',
  lg: 'w-4 h-4',
};

export function RiskIndicator({
  level,
  size = 'md',
  showLabel = false,
  className = '',
}: RiskIndicatorProps) {
  const isCritical = level === 'critical';
  const isHigh = level === 'high';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        {/* Pulse ring for critical/high risk */}
        {(isCritical || isHigh) && (
          <motion.div
            className={`absolute inset-0 rounded-full ${riskColors[level]}`}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
        <div className={`relative rounded-full ${sizeClasses[size]} ${riskColors[level]}`} />
      </div>
      {showLabel && (
        <span className={`text-sm font-medium ${
          level === 'critical' ? 'text-red-400' :
          level === 'high' ? 'text-orange-400' :
          level === 'medium' ? 'text-yellow-400' :
          level === 'low' ? 'text-blue-400' :
          'text-green-400'
        }`}>
          {riskLabels[level]}
        </span>
      )}
    </div>
  );
}
