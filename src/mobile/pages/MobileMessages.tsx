import { useState } from 'react';
import { mockNotifications, type NotificationMessage } from '@/data/mock';
import { timeAgo } from '@/mobile/utils';

interface MobileMessagesProps {
  onNavigate?: (page: string) => void;
}

const typeIconMap: Record<NotificationMessage['type'], string> = {
  alert: '🚨',
  health: '❤️',
  task: '📋',
  device: '📡',
  system: '⚙️',
};

export function MobileMessages({ onNavigate }: MobileMessagesProps) {
  const [notifications, setNotifications] = useState<NotificationMessage[]>(() =>
    [...mockNotifications].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  );
  const [selectedMessage, setSelectedMessage] = useState<NotificationMessage | null>(null);

  const handleSelectMessage = (msg: NotificationMessage) => {
    if (!msg.read) {
      setNotifications(prev =>
        prev.map(n => (n.id === msg.id ? { ...n, read: true } : n))
      );
    }
    setSelectedMessage({ ...msg, read: true });
  };

  const handleBack = () => {
    setSelectedMessage(null);
  };

  if (selectedMessage) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <button
            onClick={handleBack}
            className="text-cyan-400 text-sm"
          >
            ← 返回
          </button>
          <span className="text-white font-semibold">消息详情</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4" style={{ paddingBottom: 'calc(var(--m-card-padding, 16px) + 60px)' }}>
          <div
            className="bg-slate-900 rounded-xl p-4"
            style={{ padding: 'var(--m-card-padding, 16px)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{typeIconMap[selectedMessage.type]}</span>
              <h2 className="text-lg font-bold text-white">{selectedMessage.title}</h2>
            </div>
            <p className="text-slate-400 text-xs mb-4">
              {timeAgo(selectedMessage.timestamp)}
            </p>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
              {selectedMessage.content}
            </p>
          </div>
        </div>

        {(selectedMessage.type === 'alert' || selectedMessage.type === 'task') && (
          <div className="fixed bottom-16 left-0 right-0 p-4 bg-slate-950 border-t border-slate-800">
            {selectedMessage.type === 'alert' && (
              <button
                onClick={() => onNavigate?.('alerts')}
                className="w-full py-3 rounded-xl bg-cyan-500 text-white font-bold text-sm"
              >
                查看告警
              </button>
            )}
            {selectedMessage.type === 'task' && (
              <button
                onClick={() => onNavigate?.('tasks')}
                className="w-full py-3 rounded-xl bg-cyan-500 text-white font-bold text-sm"
              >
                查看任务
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4" style={{ padding: 'var(--m-card-padding, 16px)' }}>
      <div className="flex flex-col" style={{ gap: 'var(--m-card-gap, 12px)' }}>
        {notifications.map(msg => (
          <button
            key={msg.id}
            onClick={() => handleSelectMessage(msg)}
            className={`bg-slate-900 rounded-xl text-left w-full relative ${
              !msg.read ? 'border-l-4 border-cyan-500' : ''
            }`}
            style={{ padding: 'var(--m-card-padding, 16px)' }}
          >
            {!msg.read && (
              <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-red-500" />
            )}
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0 mt-0.5">
                {typeIconMap[msg.type]}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-white text-sm">{msg.title}</p>
                <p className="text-slate-400 text-xs mt-1 line-clamp-2">
                  {msg.summary}
                </p>
                <p className="text-slate-500 text-xs mt-2">
                  {timeAgo(msg.timestamp)}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
