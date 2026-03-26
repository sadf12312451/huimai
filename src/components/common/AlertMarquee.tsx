import { motion } from 'framer-motion';
import { AlertTriangle, Clock, MapPin, User } from 'lucide-react';
import type { Alert } from '@/types';
import { AlertBadge } from './AlertBadge';

interface AlertMarqueeProps {
  alerts: Alert[];
  onAlertClick?: (alert: Alert) => void;
  className?: string;
}

export function AlertMarquee({ alerts, onAlertClick, className = '' }: AlertMarqueeProps) {
  // Duplicate alerts for seamless loop
  const duplicatedAlerts = [...alerts, ...alerts];

  return (
    <div className={`relative overflow-hidden bg-slate-900/80 border-t border-slate-700/50 ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border-b border-red-500/20">
        <AlertTriangle className="w-4 h-4 text-red-400" />
        <span className="text-sm font-medium text-red-400">实时告警</span>
        <span className="text-xs text-red-400/70">({alerts.length} 条未处理)</span>
      </div>
      
      {/* Marquee container */}
      <div className="relative h-32 overflow-hidden">
        <motion.div
          className="absolute w-full"
          animate={{ y: ['0%', '-50%'] }}
          transition={{
            y: {
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
            },
          }}
        >
          {duplicatedAlerts.map((alert, index) => (
            <motion.div
              key={`${alert.id}-${index}`}
              onClick={() => onAlertClick?.(alert)}
              className="
                flex items-center gap-4 px-4 py-2 border-b border-slate-700/30
                cursor-pointer hover:bg-slate-800/50 transition-colors
              "
              whileHover={{ x: 4 }}
            >
              {/* Time */}
              <div className="flex items-center gap-1 text-xs text-gray-500 min-w-[60px]">
                <Clock className="w-3 h-3" />
                {alert.timestamp.split(' ')[1]}
              </div>
              
              {/* Room */}
              <div className="flex items-center gap-1 text-xs text-cyan-400 min-w-[50px]">
                <MapPin className="w-3 h-3" />
                {alert.roomNumber}
              </div>
              
              {/* Elderly name */}
              {alert.elderlyName && (
                <div className="flex items-center gap-1 text-xs text-white min-w-[70px]">
                  <User className="w-3 h-3" />
                  {alert.elderlyName}
                </div>
              )}
              
              {/* Alert type */}
              <AlertBadge type={alert.type} level={alert.level} />
              
              {/* Status */}
              <AlertBadge status={alert.status} />
              
              {/* Message */}
              <span className="text-xs text-gray-400 flex-1 truncate">{alert.message}</span>
            </motion.div>
          ))}
        </motion.div>
        
        {/* Gradient overlays */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-slate-900/80 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-slate-900/80 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
