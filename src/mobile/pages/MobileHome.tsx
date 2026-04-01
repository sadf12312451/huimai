import { useState } from 'react';
import type { Alert } from '@/types';
import { mockAlerts, mockElderly, mockRooms } from '@/data/mock';
import { AlertCard } from '@/mobile/components/AlertCard';

const levelOrder: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  normal: 4,
};

function sortAlerts(alerts: Alert[]): Alert[] {
  return [...alerts].sort((a, b) => {
    const levelDiff = (levelOrder[a.level] ?? 99) - (levelOrder[b.level] ?? 99);
    if (levelDiff !== 0) return levelDiff;
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });
}

export function MobileHome() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const unresolvedCount = alerts.filter(a => a.status !== 'resolved').length;

  const handleHandle = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'processing' as const } : a));
  };

  const handleCallSupport = (_id: string) => {
    alert('已呼叫支援，请等待协助');
  };

  const handleComplete = (id: string, note: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' as const, handleNote: note } : a));
  };

  const sorted = sortAlerts(alerts);

  return (
    <div className="p-4 flex flex-col" style={{ gap: 'var(--m-card-gap)' }}>
      {unresolvedCount > 0 ? (
        <div className="bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl px-4 py-3 text-center font-semibold">
          当前有 {unresolvedCount} 条未处理告警
        </div>
      ) : (
        <div className="bg-green-500/20 text-green-400 rounded-xl px-4 py-3 text-center font-semibold">
          所有告警已处理完毕 ✓
        </div>
      )}
      {sorted.map(alert => (
        <AlertCard
          key={alert.id}
          alert={alert}
          onHandle={handleHandle}
          onCallSupport={handleCallSupport}
          onComplete={handleComplete}
        />
      ))}
    </div>
  );
}
