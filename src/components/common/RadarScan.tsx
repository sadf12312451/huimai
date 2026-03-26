import { motion } from 'framer-motion';

interface RadarScanProps {
  size?: number;
  className?: string;
}

export function RadarScan({ size = 200, className = '' }: RadarScanProps) {
  return (
    <div 
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Outer rings */}
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-cyan-500/20"
          style={{
            width: size * (i / 3),
            height: size * (i / 3),
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Cross lines */}
      <div 
        className="absolute top-1/2 left-0 right-0 h-px bg-cyan-500/20"
        style={{ transform: 'translateY(-50%)' }}
      />
      <div 
        className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-500/20"
        style={{ transform: 'translateX(-50%)' }}
      />
      
      {/* Scanning line */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: size,
          height: size,
          background: 'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(6, 182, 212, 0.3) 360deg)',
        }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      
      {/* Center dot */}
      <div 
        className="absolute w-2 h-2 bg-cyan-400 rounded-full"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          boxShadow: '0 0 10px rgba(6, 182, 212, 0.8)',
        }}
      />
      
      {/* Detection points */}
      {[
        { x: 30, y: 25, active: true },
        { x: 65, y: 40, active: false },
        { x: 45, y: 70, active: true },
      ].map((point, i) => (
        <motion.div
          key={i}
          className={`absolute w-2 h-2 rounded-full ${point.active ? 'bg-green-400' : 'bg-gray-400'}`}
          style={{
            left: `${point.x}%`,
            top: `${point.y}%`,
            boxShadow: point.active ? '0 0 8px rgba(34, 197, 94, 0.8)' : 'none',
          }}
          animate={point.active ? {
            scale: [1, 1.2, 1],
            opacity: [1, 0.7, 1],
          } : {}}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        />
      ))}
    </div>
  );
}
