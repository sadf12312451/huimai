import { motion } from 'framer-motion';
import type { AlertType, AlertStatus, RiskLevel } from '@/types';

interface AlertBadgeProps {
  type?: AlertType;
  status?: AlertStatus;
  level?: RiskLevel;
  text?: string;
  showDot?: boolean;
  className?: string;
}

const alertTypeLabels: Record<AlertType, string> = {
  fall: '跌倒',
  heart_rate_high: '心率过高',
  heart_rate_low: '心率过低',
  breath_abnormal: '呼吸异常',
  breath_pause: '呼吸暂停',
  static_long: '长时间静止',
  device_offline: '设备离线',
  heartbeat_abnormal: '心跳异常',
  leave_bed: '离床预警',
  sos: '紧急呼救',
};

const alertStatusLabels: Record<AlertStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  resolved: '已解决',
};

export function AlertBadge({
  type,
  status,
  level,
  text,
  showDot = true,
  className = '',
}: AlertBadgeProps) {
  const levelColors: Record<RiskLevel, string> = {
    normal: 'bg-green-500/20 text-green-400 border-green-500/30',
    low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const levelDotColors: Record<RiskLevel, string> = {
    normal: 'bg-green-500',
    low: 'bg-blue-500',
    medium: 'bg-yellow-500',
    high: 'bg-orange-500',
    critical: 'bg-red-500 animate-pulse',
  };

  const statusColors: Record<AlertStatus, string> = {
    pending: 'bg-red-500/20 text-red-400 border-red-500/30',
    processing: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    resolved: 'bg-green-500/20 text-green-400 border-green-500/30',
  };

  const displayText = text || (type && alertTypeLabels[type]) || (status && alertStatusLabels[status]) || '';
  const colorClass = level ? levelColors[level] : status ? statusColors[status] : levelColors.normal;
  const dotColorClass = level ? levelDotColors[level] : status === 'pending' ? 'bg-red-500 animate-pulse' : 'bg-gray-500';

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border
        ${colorClass}
        ${className}
      `}
    >
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColorClass}`} />
      )}
      {displayText}
    </motion.span>
  );
}
