import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface PanelProps {
  title?: string;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  icon?: ReactNode;
  action?: ReactNode;
  glowColor?: 'cyan' | 'red' | 'orange' | 'yellow' | 'green' | 'none';
  variant?: 'default' | 'bordered' | 'filled';
}

export function Panel({
  title,
  children,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  icon,
  action,
  glowColor = 'none',
  variant = 'default',
}: PanelProps) {
  const glowClasses = {
    cyan: 'shadow-[0_0_20px_rgba(6,182,212,0.15)]',
    red: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]',
    orange: 'shadow-[0_0_20px_rgba(249,115,22,0.15)]',
    yellow: 'shadow-[0_0_20px_rgba(234,179,8,0.15)]',
    green: 'shadow-[0_0_20px_rgba(34,197,94,0.15)]',
    none: '',
  };

  const variantClasses = {
    default: 'bg-slate-900/50 border-slate-700/50',
    bordered: 'bg-transparent border-cyan-500/30',
    filled: 'bg-slate-800/80 border-slate-700/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`
        rounded-xl border backdrop-blur-sm overflow-hidden
        ${variantClasses[variant]}
        ${glowClasses[glowColor]}
        ${className}
      `}
    >
      {title && (
        <div className={`
          flex items-center justify-between px-4 py-3 border-b border-slate-700/50
          ${headerClassName}
        `}>
          <div className="flex items-center gap-2">
            {icon && <span className="text-cyan-400">{icon}</span>}
            <h3 className="text-sm font-semibold text-white">{title}</h3>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={bodyClassName}>
        {children}
      </div>
    </motion.div>
  );
}
