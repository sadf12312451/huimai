import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface WaveChartProps {
  data?: number[];
  color?: string;
  height?: number;
  width?: number;
  amplitude?: number;
  frequency?: number;
  speed?: number;
  className?: string;
}

export function WaveChart({
  data,
  color = '#06b6d4',
  height = 60,
  width = 200,
  amplitude = 20,
  frequency = 0.02,
  speed = 0.05,
  className = '',
}: WaveChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      
      // Generate wave points
      for (let x = 0; x < width; x++) {
        let y = height / 2;
        
        if (data && data.length > 0) {
          // Use provided data
          const dataIndex = Math.floor((x / width) * (data.length - 1));
          const normalizedValue = (data[dataIndex] - Math.min(...data)) / (Math.max(...data) - Math.min(...data) || 1);
          y = height - (normalizedValue * height * 0.8 + height * 0.1);
        } else {
          // Generate sine wave
          y = height / 2 + Math.sin(x * frequency + timeRef.current) * amplitude;
          y += Math.sin(x * frequency * 2 + timeRef.current * 1.5) * amplitude * 0.5;
        }
        
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.stroke();
      
      // Add glow effect
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      
      // Fill area under line
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, color + '40');
      gradient.addColorStop(1, color + '00');
      ctx.fillStyle = gradient;
      ctx.fill();
      
      timeRef.current += speed;
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [data, color, height, width, amplitude, frequency, speed]);

  return (
    <motion.canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`rounded ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    />
  );
}
