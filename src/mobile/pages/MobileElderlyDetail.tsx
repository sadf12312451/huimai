import { mockElderly, mockVitalSigns, mockAlerts } from '@/data/mock';
import { alertTypeToPlain } from '@/mobile/utils';

interface MobileElderlyDetailProps {
  elderlyId: string;
  onBack: () => void;
}

const statusText: Record<string, string> = {
  normal: '正常',
  sleeping: '睡眠中',
  active: '活动中',
  abnormal: '异常',
  offline: '离线',
};

const statusColor: Record<string, string> = {
  normal: 'text-green-400',
  sleeping: 'text-blue-400',
  active: 'text-cyan-400',
  abnormal: 'text-red-400',
  offline: 'text-gray-400',
};

const riskLabel: Record<string, { text: string; color: string }> = {
  normal: { text: '正常', color: 'text-green-400' },
  low: { text: '低风险', color: 'text-blue-400' },
  medium: { text: '中风险', color: 'text-yellow-400' },
  high: { text: '高风险', color: 'text-orange-400' },
  critical: { text: '极高风险', color: 'text-red-400' },
};

const careLevelText: Record<number, string> = {
  1: '一级',
  2: '二级',
  3: '三级',
  4: '四级',
  5: '五级',
};

const heartRateStatusText: Record<string, { text: string; color: string }> = {
  normal: { text: '正常', color: 'text-green-400' },
  high: { text: '偏高', color: 'text-red-400' },
  low: { text: '偏低', color: 'text-blue-400' },
};

const breathStatusText: Record<string, { text: string; color: string }> = {
  normal: { text: '正常', color: 'text-green-400' },
  abnormal: { text: '异常', color: 'text-red-400' },
  pause: { text: '暂停', color: 'text-red-500' },
};

export function MobileElderlyDetail({ elderlyId, onBack }: MobileElderlyDetailProps) {
  const elderly = mockElderly.find((e) => e.id === elderlyId);
  const vitalSigns = mockVitalSigns[elderlyId];
  const recentAlerts = mockAlerts
    .filter((a) => a.elderlyId === elderlyId)
    .slice(0, 3);

  if (!elderly) {
    return (
      <div className="p-4 text-center text-slate-400">
        <p>未找到老人信息</p>
        <button onClick={onBack} className="mt-4 text-cyan-400">
          返回
        </button>
      </div>
    );
  }

  const risk = riskLabel[elderly.riskLevel] ?? { text: elderly.riskLevel, color: 'text-slate-400' };

  return (
    <div className="flex flex-col gap-[var(--m-card-gap)] p-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-cyan-400 text-lg shrink-0"
        >
          ← 返回
        </button>
        <h1 className="text-xl font-bold text-white truncate">{elderly.name}</h1>
      </div>

      <div className="bg-slate-900 rounded-xl p-[var(--m-card-padding)]">
        <h2 className="text-sm font-semibold text-slate-400 mb-3">基本信息</h2>
        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
          <div>
            <span className="text-slate-500">姓名</span>
            <p className="text-white">{elderly.name}</p>
          </div>
          <div>
            <span className="text-slate-500">年龄</span>
            <p className="text-white">{elderly.age}岁</p>
          </div>
          <div>
            <span className="text-slate-500">性别</span>
            <p className="text-white">{elderly.gender === 'male' ? '男' : '女'}</p>
          </div>
          <div>
            <span className="text-slate-500">房间号</span>
            <p className="text-white">{elderly.roomNumber}</p>
          </div>
          <div>
            <span className="text-slate-500">护理等级</span>
            <p className="text-white">{careLevelText[elderly.careLevel] ?? `${elderly.careLevel}级`}</p>
          </div>
          <div>
            <span className="text-slate-500">风险等级</span>
            <p className={`font-medium ${risk.color}`}>{risk.text}</p>
          </div>
          <div className="col-span-2">
            <span className="text-slate-500">当前状态</span>
            <p className={`font-medium ${statusColor[elderly.currentStatus] ?? 'text-slate-400'}`}>
              {statusText[elderly.currentStatus] ?? elderly.currentStatus}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl p-[var(--m-card-padding)]">
        <h2 className="text-sm font-semibold text-slate-400 mb-3">紧急联系人</h2>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-white font-medium">{elderly.emergencyContact.name}</p>
            <p className="text-sm text-slate-400">
              {elderly.emergencyContact.relation} · {elderly.emergencyContact.phone}
            </p>
          </div>
          <a
            href={`tel:${elderly.emergencyContact.phone}`}
            className="bg-green-500 text-white font-bold rounded-lg flex items-center justify-center shrink-0 px-6"
            style={{ height: 'var(--m-button-height)' }}
          >
            拨号
          </a>
        </div>
      </div>

      {elderly.medicalHistory.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-[var(--m-card-padding)]">
          <h2 className="text-sm font-semibold text-slate-400 mb-3">病史</h2>
          <ul className="space-y-1">
            {elderly.medicalHistory.map((item, i) => (
              <li key={i} className="text-sm text-white">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {vitalSigns && (
        <div className="bg-slate-900 rounded-xl p-[var(--m-card-padding)]">
          <h2 className="text-sm font-semibold text-slate-400 mb-3">最近体征</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">心率</span>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">{vitalSigns.heartRate} bpm</span>
                <span className={`text-xs ${heartRateStatusText[vitalSigns.heartRateStatus]?.color ?? 'text-slate-400'}`}>
                  {heartRateStatusText[vitalSigns.heartRateStatus]?.text ?? vitalSigns.heartRateStatus}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">呼吸</span>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">{vitalSigns.breathRate} 次/分</span>
                <span className={`text-xs ${breathStatusText[vitalSigns.breathStatus]?.color ?? 'text-slate-400'}`}>
                  {breathStatusText[vitalSigns.breathStatus]?.text ?? vitalSigns.breathStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {recentAlerts.length > 0 && (
        <div className="bg-slate-900 rounded-xl p-[var(--m-card-padding)]">
          <h2 className="text-sm font-semibold text-slate-400 mb-3">最近告警</h2>
          <ul className="space-y-2">
            {recentAlerts.map((alert) => (
              <li key={alert.id} className="flex items-center justify-between text-sm">
                <span className="text-white">{alertTypeToPlain(alert.type)}</span>
                <span className="text-slate-500 text-xs">{alert.timestamp.slice(5, 16)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
