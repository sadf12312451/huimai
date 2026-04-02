import { useState } from 'react';
import { mockUsers } from '@/data/mock';
import { useLargeText } from '@/mobile/hooks/use-large-text';

interface MobileProfileProps {
  onSwitchToDesktop?: () => void;
}

const roleLabels: Record<string, string> = {
  admin: '管理员',
  director: '院长',
  caregiver: '护理',
  maintenance: '工程师',
  family: '家属',
};

export function MobileProfile({ onSwitchToDesktop }: MobileProfileProps) {
  const currentUser = mockUsers[0];
  const { isLargeText, toggleLargeText } = useLargeText();
  const [showShiftSummary, setShowShiftSummary] = useState(false);

  const alertCount = 6;
  const taskCount = 3;
  const workHours = '8:00-16:00';

  const initial = currentUser.name.charAt(0);

  return (
    <div
      className="p-4 flex flex-col gap-[var(--m-card-gap)]"
      style={{ gap: 'var(--m-card-gap)' }}
    >
      <div className="bg-slate-900 rounded-2xl p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-2xl font-bold flex-shrink-0">
          {initial}
        </div>
        <div>
          <div className="text-xl font-bold text-white">{currentUser.name}</div>
          <div className="text-sm text-slate-400">{roleLabels[currentUser.role] ?? currentUser.role}</div>
        </div>
      </div>

      <button
        onClick={toggleLargeText}
        className={`w-full rounded-2xl flex items-center justify-center gap-3 transition-colors ${
          isLargeText ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-200'
        }`}
        style={{
          height: 'var(--m-button-height)',
          fontSize: 'var(--m-button-font)',
        }}
      >
        <span className="text-2xl">👴</span>
        <span className="font-bold">大字版</span>
      </button>
      <p className="text-center text-xs text-slate-500 -mt-1">放大字体和按钮，方便查看</p>

      <div className="bg-slate-900 rounded-2xl p-4 grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-cyan-400">{alertCount}</div>
          <div className="text-sm text-slate-400">处理告警（条）</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-cyan-400">{taskCount}</div>
          <div className="text-sm text-slate-400">完成任务（项）</div>
        </div>
      </div>

      <div className="flex flex-col gap-[var(--m-card-gap)]">
        <button
          onClick={() => setShowShiftSummary(prev => !prev)}
          className="w-full bg-slate-900 rounded-2xl text-white flex items-center justify-center gap-2 transition-colors active:bg-slate-700"
          style={{
            height: 'var(--m-button-height)',
            fontSize: 'var(--m-button-font)',
          }}
        >
          🔄 交接班
        </button>

        {showShiftSummary && (
          <div className="bg-slate-900 rounded-2xl p-5 text-sm text-slate-300 space-y-2">
            <div className="text-base font-bold text-white mb-3">今日工作摘要</div>
            <div>处理告警：{alertCount} 条</div>
            <div>完成任务：{taskCount} 项</div>
            <div>工作时间：{workHours}</div>
            <div className="text-xs text-slate-500 mt-3">可截图发送给接班人员</div>
          </div>
        )}

        <button
          onClick={onSwitchToDesktop}
          className="w-full bg-slate-900 rounded-2xl text-white flex items-center justify-center gap-2 transition-colors active:bg-slate-700"
          style={{
            height: 'var(--m-button-height)',
            fontSize: 'var(--m-button-font)',
          }}
        >
          🖥️ 切换到大屏版
        </button>

        <button
          onClick={() => alert('已退出登录')}
          className="w-full bg-slate-900 rounded-2xl text-red-400 flex items-center justify-center gap-2 transition-colors active:bg-slate-700"
          style={{
            height: 'var(--m-button-height)',
            fontSize: 'var(--m-button-font)',
          }}
        >
          🚪 退出登录
        </button>
      </div>
    </div>
  );
}
