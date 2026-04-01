import type { Elderly } from '@/types';

interface ElderlyCardProps {
  elderly: Elderly;
  onClick: (id: string) => void;
}

const statusDotColor: Record<string, string> = {
  normal: 'bg-green-500',
  sleeping: 'bg-blue-500',
  active: 'bg-cyan-500',
  abnormal: 'bg-red-500',
  offline: 'bg-gray-500',
};

const riskLabel: Record<string, { text: string; color: string }> = {
  normal: { text: '正常', color: 'text-green-400' },
  low: { text: '低风险', color: 'text-blue-400' },
  medium: { text: '中风险', color: 'text-yellow-400' },
  high: { text: '高风险', color: 'text-orange-400' },
  critical: { text: '极高风险', color: 'text-red-400' },
};

export function ElderlyCard({ elderly, onClick }: ElderlyCardProps) {
  const initial = elderly.name.charAt(0);
  const avatarColor =
    elderly.gender === 'male'
      ? 'bg-blue-500/20 text-blue-400'
      : 'bg-pink-500/20 text-pink-400';

  const risk = riskLabel[elderly.riskLevel] ?? { text: elderly.riskLevel, color: 'text-slate-400' };

  return (
    <div
      onClick={() => onClick(elderly.id)}
      className="bg-slate-900 rounded-xl flex items-center gap-3"
      style={{ padding: 'var(--m-card-padding)' }}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shrink-0 ${avatarColor}`}
      >
        {initial}
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-bold text-white truncate">{elderly.name}</div>
        <div className="text-sm text-slate-400">
          {elderly.age}岁 · {elderly.roomNumber}房
        </div>
      </div>

      <div className="flex flex-col items-end gap-1 shrink-0">
        <span
          className={`w-2.5 h-2.5 rounded-full ${statusDotColor[elderly.currentStatus] ?? 'bg-gray-500'}`}
        />
        <span className={`text-xs font-medium ${risk.color}`}>{risk.text}</span>
      </div>
    </div>
  );
}
