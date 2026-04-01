import { useState } from 'react';
import type { Alert } from '@/types';
import { alertTypeToPlain, timeAgo } from '@/mobile/utils';

interface AlertCardProps {
  alert: Alert;
  onHandle: (id: string) => void;
  onCallSupport: (id: string) => void;
  onComplete: (id: string, note: string) => void;
}

const levelBorderColor: Record<string, string> = {
  critical: 'border-l-red-500',
  high: 'border-l-orange-500',
  medium: 'border-l-yellow-500',
};

const levelTextMap: Record<string, string> = {
  critical: '极高',
  high: '高',
  medium: '中',
  low: '低',
  normal: '正常',
};

function getLevelBorderColor(level: string): string {
  return levelBorderColor[level] ?? 'border-l-blue-500';
}

function getLevelText(level: string): string {
  return levelTextMap[level] ?? level;
}

export function AlertCard({ alert, onHandle, onCallSupport, onComplete }: AlertCardProps) {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [note, setNote] = useState('');

  const handleComplete = () => {
    onComplete(alert.id, note);
    setShowNoteInput(false);
    setNote('');
  };

  return (
    <div
      className={`bg-slate-900 rounded-xl border-l-4 ${getLevelBorderColor(alert.level)}`}
      style={{ padding: 'var(--m-card-padding)' }}
    >
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold">
          {alert.roomNumber} {alert.elderlyName}
        </span>
        <span className="text-xs text-slate-400">{getLevelText(alert.level)}</span>
      </div>
      <div className="text-sm text-slate-300 mt-1">{alertTypeToPlain(alert.type)}</div>
      <div className="text-xs text-slate-500 mt-0.5">{timeAgo(alert.timestamp)}</div>

      {alert.status === 'pending' && (
        <div className="flex gap-2 mt-3">
          <button
            className="flex-1 bg-red-500 text-white rounded-lg font-semibold"
            style={{ height: 'var(--m-button-height)', fontSize: 'var(--m-button-font)' }}
            onClick={() => onHandle(alert.id)}
          >
            我去处理
          </button>
          <button
            className="flex-1 bg-orange-500 text-white rounded-lg font-semibold"
            style={{ height: 'var(--m-button-height)', fontSize: 'var(--m-button-font)' }}
            onClick={() => onCallSupport(alert.id)}
          >
            呼叫支援
          </button>
        </div>
      )}

      {alert.status === 'processing' && !showNoteInput && (
        <button
          className="w-full bg-green-500 text-white rounded-lg font-semibold mt-3"
          style={{ height: 'var(--m-button-height)', fontSize: 'var(--m-button-font)' }}
          onClick={() => setShowNoteInput(true)}
        >
          已处理
        </button>
      )}

      {alert.status === 'processing' && showNoteInput && (
        <div className="mt-3">
          <input
            type="text"
            className="w-full bg-slate-800 text-white rounded-lg px-3 py-2 text-sm outline-none border border-slate-700 focus:border-green-500"
            placeholder="输入处理备注..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            className="w-full bg-green-500 text-white rounded-lg font-semibold mt-2"
            style={{ height: 'var(--m-button-height)', fontSize: 'var(--m-button-font)' }}
            onClick={handleComplete}
          >
            确认完成
          </button>
        </div>
      )}

      {alert.status === 'resolved' && (
        <div className="mt-3 text-sm text-slate-500 bg-slate-800 rounded-lg px-3 py-2 text-center">
          已解决
        </div>
      )}
    </div>
  );
}
