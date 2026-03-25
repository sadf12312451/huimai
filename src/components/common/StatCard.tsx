import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  status?: 'normal' | 'warning' | 'danger' | 'critical' | 'offline';
  onClick?: () => void;
  className?: string;
}

export function StatCard({
  title,
  value,
  unit,
  icon,
  trend,
  trendValue,
  status = 'normal',
  onClick,
  className = '',
}: StatCardProps) {
  const statusColors = {
    normal: 'border-green-500/30 bg-green-500/5',
    warning: 'border-yellow-500/30 bg-yellow-500/5',
    danger: 'border-orange-500/30 bg-orange-500/5',
    critical: 'border-red-500/30 bg-red-500/5',
    offline: 'border-gray-500/30 bg-gray-500/5',
  };

  const statusGlow = {
    normal: 'glow-green',
    warning: 'glow-yellow',
    danger: 'glow-orange',
    critical: 'glow-red',
    offline: '',
  };

  const trendIcons = {
    up: <TrendingUp className="w-3 h-3" />,
    down: <TrendingDown className="w-3 h-3" />,
    stable: <Minus className="w-3 h-3" />,
  };

  const trendColors = {
    up: 'text-green-400',
    down: 'text-red-400',
    stable: 'text-gray-400',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-xl border p-4 ${onClick ? 'cursor-pointer' : ''}
        backdrop-blur-sm transition-all duration-300
        ${statusColors[status]}
        ${onClick ? 'hover:brightness-110' : ''}
        ${className}
      `}
    >
      {/* Background glow effect */}
      <div className={`absolute inset-0 opacity-20 ${statusGlow[status]}`} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">{title}</span>
          <div className="text-cyan-400">{icon}</div>
        </div>
        
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white font-mono-num">{value}</span>
          {unit && <span className="text-sm text-gray-500">{unit}</span>}
        </div>
        
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-xs ${trendColors[trend]}`}>
            {trendIcons[trend]}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
      
      {/* Corner decoration */}
      <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-transparent to-white/5 rounded-full" />
    </motion.div>
  );
}
