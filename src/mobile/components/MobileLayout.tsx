import type { ReactNode } from 'react';

type TabKey = 'alerts' | 'tasks' | 'elderly' | 'messages' | 'profile';

interface MobileLayoutProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  unreadAlerts?: number;
  unreadMessages?: number;
  children: ReactNode;
}

const tabs: { key: TabKey; icon: string; label: string }[] = [
  { key: 'alerts', icon: '🚨', label: '告警' },
  { key: 'tasks', icon: '📋', label: '任务' },
  { key: 'elderly', icon: '👴', label: '老人' },
  { key: 'messages', icon: '💬', label: '消息' },
  { key: 'profile', icon: '👤', label: '我的' },
];

export function MobileLayout({ activeTab, onTabChange, unreadAlerts = 0, unreadMessages = 0, children }: MobileLayoutProps) {
  const badgeMap: Record<string, number> = {
    alerts: unreadAlerts,
    messages: unreadMessages,
  };

  return (
    <div className="mobile-app flex flex-col h-screen bg-slate-950 text-white">
      <header className="flex-shrink-0 h-12 flex items-center justify-center border-b border-slate-800 bg-slate-950">
        <h1 className="text-lg font-semibold text-cyan-400">慧脉智护</h1>
      </header>

      <main className="flex-1 overflow-y-auto pb-16">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-around z-50">
        {tabs.map(({ key, icon, label }) => {
          const isActive = activeTab === key;
          const badge = badgeMap[key] ?? 0;

          return (
            <button
              key={key}
              onClick={() => onTabChange(key)}
              className="flex flex-col items-center justify-center gap-0.5 w-16 h-full relative"
            >
              <span className="text-xl">{icon}</span>
              <span className={`text-xs ${isActive ? 'text-cyan-400' : 'text-slate-400'}`}>
                {label}
              </span>
              {badge > 0 && (
                <span className="absolute top-1.5 right-2 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
