import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  SlidersHorizontal,
  Bell,
  Users,
  Database,
  Wrench,
  Monitor,
  ArrowLeft,
  Save,
  RotateCcw,
  Upload,
  Volume2,
  Shield,
  HardDrive,
  Server,
  Cpu,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { Panel } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';

interface SettingsProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

type SettingsTab = 'system' | 'notification' | 'permission' | 'data' | 'maintenance' | 'display';

interface ToggleProps {
  enabled: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}

function Toggle({ enabled, onChange, label, description }: ToggleProps) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <div className="text-sm text-white">{label}</div>
        {description && <div className="text-xs text-gray-500 mt-0.5">{description}</div>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-cyan-500' : 'bg-slate-600'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

interface SelectProps {
  value: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
}

function Select({ value, options, onChange }: SelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50"
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

interface InputFieldProps {
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  suffix?: string;
  placeholder?: string;
}

function InputField({ value, onChange, type = 'text', suffix, placeholder }: InputFieldProps) {
  return (
    <div className="flex items-center gap-2">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-32 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50"
      />
      {suffix && <span className="text-xs text-gray-500">{suffix}</span>}
    </div>
  );
}

const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { id: 'system', label: '系统设置', icon: <SlidersHorizontal className="w-4 h-4" /> },
  { id: 'notification', label: '通知设置', icon: <Bell className="w-4 h-4" /> },
  { id: 'permission', label: '权限管理', icon: <Users className="w-4 h-4" /> },
  { id: 'data', label: '数据管理', icon: <Database className="w-4 h-4" /> },
  { id: 'maintenance', label: '系统维护', icon: <Wrench className="w-4 h-4" /> },
  { id: 'display', label: '界面设置', icon: <Monitor className="w-4 h-4" /> },
];

export function SettingsPage({ onNavigate }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('system');
  const { theme, toggleTheme } = useTheme();
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  const [config, setConfig] = useState({
    systemName: '慧脉智护中心',
    language: 'zh',
    themeMode: theme,
    heartRateHigh: 100,
    heartRateDanger: 130,
    heartRateLow: 50,
    breathHigh: 24,
    breathLow: 10,
    staticAlertMinutes: 30,
    leaveBedDelay: 5,
    fallConfidence: 60,
    nightStart: '22:00',
    nightEnd: '06:00',
    radarFrequency: 'medium',
    braceletLowBattery: 20,
    deviceOfflineTimeout: 5,
    dataSyncFrequency: 'realtime',
    popupNotification: true,
    soundAlert: true,
    soundVolume: 70,
    soundType: 'alarm1',
    smsNotification: false,
    smsRecipients: '',
    webhookNotification: false,
    webhookUrl: '',
    alertLevelFilter: 'high',
    dndEnabled: false,
    dndStart: '22:00',
    dndEnd: '07:00',
    suppressMinutes: 10,
    escalationEnabled: true,
    escalationMinutes: 15,
    vitalRetentionDays: 365,
    alertRetentionDays: 180,
    videoRetentionDays: 90,
    autoCleanup: true,
    cleanupTime: '03:00',
    exportFormat: 'excel',
    autoExport: false,
    autoExportFrequency: 'daily',
    autoExportEmail: '',
    defaultPage: 'dashboard',
    autoCarousel: false,
    carouselInterval: 30,
    fullscreenMode: false,
    dataRefreshInterval: '10',
    videoGridMode: '4',
    videoQuality: 'hd',
    videoStoragePath: 'local',
  });

  const updateConfig = (key: string, value: string | number | boolean) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    if (key === 'themeMode') {
      if ((value === 'dark' && theme === 'light') || (value === 'light' && theme === 'dark')) {
        toggleTheme();
      }
    }
  };

  const renderSystemSettings = () => (
    <div className="space-y-6">
      <Panel title="基本设置" icon={<Settings className="w-4 h-4" />}>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white">系统名称</div>
              <div className="text-xs text-gray-500">自定义平台显示名称</div>
            </div>
            <input
              value={config.systemName}
              onChange={(e) => updateConfig('systemName', e.target.value)}
              className="w-64 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white">Logo上传</div>
              <div className="text-xs text-gray-500">自定义平台Logo</div>
            </div>
            <button onClick={() => alert('Logo上传功能开发中')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm">
              <Upload className="w-4 h-4" />
              上传Logo
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white">语言切换</div>
              <div className="text-xs text-gray-500">系统界面语言</div>
            </div>
            <Select value={config.language} options={[{ label: '中文', value: 'zh' }, { label: 'English', value: 'en' }]} onChange={(v) => updateConfig('language', v)} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white">主题模式</div>
              <div className="text-xs text-gray-500">切换亮色/暗色模式</div>
            </div>
            <Select value={config.themeMode} options={[{ label: '暗色模式', value: 'dark' }, { label: '亮色模式', value: 'light' }]} onChange={(v) => updateConfig('themeMode', v)} />
          </div>
        </div>
      </Panel>

      <Panel title="告警阈值配置" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
        <div className="p-4 space-y-4">
          <div className="text-xs text-gray-500 mb-2">心率告警阈值</div>
          <div className="grid grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <span className="text-sm text-gray-400">偏高 &gt;</span>
              <InputField value={config.heartRateHigh} onChange={(v) => updateConfig('heartRateHigh', Number(v))} type="number" suffix="bpm" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <span className="text-sm text-gray-400">偏低 &lt;</span>
              <InputField value={config.heartRateLow} onChange={(v) => updateConfig('heartRateLow', Number(v))} type="number" suffix="bpm" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/5">
              <span className="text-sm text-red-400">危险 &gt;</span>
              <InputField value={config.heartRateDanger} onChange={(v) => updateConfig('heartRateDanger', Number(v))} type="number" suffix="bpm" />
            </div>
          </div>

          <div className="text-xs text-gray-500 mb-2 mt-4">呼吸告警阈值</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <span className="text-sm text-gray-400">偏快 &gt;</span>
              <InputField value={config.breathHigh} onChange={(v) => updateConfig('breathHigh', Number(v))} type="number" suffix="次/分" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <span className="text-sm text-gray-400">偏慢 &lt;</span>
              <InputField value={config.breathLow} onChange={(v) => updateConfig('breathLow', Number(v))} type="number" suffix="次/分" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <div><div className="text-sm text-white">静止告警时长</div><div className="text-xs text-gray-500">静止超过此时长触发告警</div></div>
              <InputField value={config.staticAlertMinutes} onChange={(v) => updateConfig('staticAlertMinutes', Number(v))} type="number" suffix="分钟" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <div><div className="text-sm text-white">离床预警延迟</div><div className="text-xs text-gray-500">离床后多久触发预警</div></div>
              <InputField value={config.leaveBedDelay} onChange={(v) => updateConfig('leaveBedDelay', Number(v))} type="number" suffix="分钟" />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 mt-4">
            <div><div className="text-sm text-white">跌倒置信度阈值</div><div className="text-xs text-gray-500">低于此值标记为疑似误报</div></div>
            <InputField value={config.fallConfidence} onChange={(v) => updateConfig('fallConfidence', Number(v))} type="number" suffix="%" />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 mt-4">
            <div><div className="text-sm text-white">夜间监测时段</div><div className="text-xs text-gray-500">自定义夜间监测起止时间</div></div>
            <div className="flex items-center gap-2">
              <input type="time" value={config.nightStart} onChange={(e) => updateConfig('nightStart', e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
              <span className="text-gray-500">至</span>
              <input type="time" value={config.nightEnd} onChange={(e) => updateConfig('nightEnd', e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="设备配置" icon={<Cpu className="w-4 h-4" />} glowColor="cyan">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">雷达采样频率</div><div className="text-xs text-gray-500">影响检测精度和功耗</div></div>
            <Select value={config.radarFrequency} options={[{ label: '低频', value: 'low' }, { label: '中频', value: 'medium' }, { label: '高频', value: 'high' }]} onChange={(v) => updateConfig('radarFrequency', v)} />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">手环低电量预警</div><div className="text-xs text-gray-500">电量低于此值时告警</div></div>
            <InputField value={config.braceletLowBattery} onChange={(v) => updateConfig('braceletLowBattery', Number(v))} type="number" suffix="%" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">设备离线超时</div><div className="text-xs text-gray-500">多久无数据判定为离线</div></div>
            <InputField value={config.deviceOfflineTimeout} onChange={(v) => updateConfig('deviceOfflineTimeout', Number(v))} type="number" suffix="分钟" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">数据同步频率</div><div className="text-xs text-gray-500">设备数据上报间隔</div></div>
            <Select value={config.dataSyncFrequency} options={[{ label: '实时', value: 'realtime' }, { label: '5秒', value: '5' }, { label: '10秒', value: '10' }, { label: '30秒', value: '30' }]} onChange={(v) => updateConfig('dataSyncFrequency', v)} />
          </div>
        </div>
      </Panel>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <Panel title="告警通知方式" icon={<Bell className="w-4 h-4" />} glowColor="orange">
        <div className="p-4 space-y-2">
          <Toggle enabled={config.popupNotification} onChange={(v) => updateConfig('popupNotification', v)} label="平台弹窗通知" description="告警时在平台弹出通知窗口" />
          <div className="border-t border-slate-700/30" />
          <Toggle enabled={config.soundAlert} onChange={(v) => updateConfig('soundAlert', v)} label="声音提醒" description="告警时播放提示音" />
          {config.soundAlert && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">音量</span>
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-gray-500" />
                  <input type="range" min={0} max={100} value={config.soundVolume} onChange={(e) => updateConfig('soundVolume', Number(e.target.value))} className="w-32 accent-cyan-500" />
                  <span className="text-xs text-gray-400 w-8">{config.soundVolume}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">告警音</span>
                <Select value={config.soundType} options={[{ label: '警报音1', value: 'alarm1' }, { label: '警报音2', value: 'alarm2' }, { label: '提示音', value: 'tip' }]} onChange={(v) => updateConfig('soundType', v)} />
              </div>
            </div>
          )}
          <div className="border-t border-slate-700/30" />
          <Toggle enabled={config.smsNotification} onChange={(v) => updateConfig('smsNotification', v)} label="短信通知" description="告警时发送短信通知" />
          {config.smsNotification && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-400">接收人</span>
                <input value={config.smsRecipients} onChange={(e) => updateConfig('smsRecipients', e.target.value)} placeholder="手机号，多个用逗号分隔" className="w-64 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
              </div>
            </div>
          )}
          <div className="border-t border-slate-700/30" />
          <Toggle enabled={config.webhookNotification} onChange={(v) => updateConfig('webhookNotification', v)} label="微信/钉钉推送" description="通过Webhook推送告警消息" />
          {config.webhookNotification && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-400">Webhook地址</span>
                <input value={config.webhookUrl} onChange={(e) => updateConfig('webhookUrl', e.target.value)} placeholder="https://..." className="w-64 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
              </div>
            </div>
          )}
        </div>
      </Panel>

      <Panel title="通知规则" icon={<SlidersHorizontal className="w-4 h-4" />}>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">按告警等级过滤</div><div className="text-xs text-gray-500">仅通知达到指定等级的告警</div></div>
            <Select value={config.alertLevelFilter} options={[{ label: '全部通知', value: 'all' }, { label: '中风险以上', value: 'medium' }, { label: '高风险以上', value: 'high' }, { label: '极高风险', value: 'critical' }]} onChange={(v) => updateConfig('alertLevelFilter', v)} />
          </div>
          <Toggle enabled={config.dndEnabled} onChange={(v) => updateConfig('dndEnabled', v)} label="免打扰时段" description="设置不发送短信/推送的时段" />
          {config.dndEnabled && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30 flex items-center gap-2 py-2">
              <input type="time" value={config.dndStart} onChange={(e) => updateConfig('dndStart', e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
              <span className="text-gray-500">至</span>
              <input type="time" value={config.dndEnd} onChange={(e) => updateConfig('dndEnd', e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
            </div>
          )}
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">重复告警抑制</div><div className="text-xs text-gray-500">同一老人同一类型告警N分钟内不重复通知</div></div>
            <InputField value={config.suppressMinutes} onChange={(v) => updateConfig('suppressMinutes', Number(v))} type="number" suffix="分钟" />
          </div>
          <Toggle enabled={config.escalationEnabled} onChange={(v) => updateConfig('escalationEnabled', v)} label="升级通知" description="告警超时未处理时自动升级通知上级" />
          {config.escalationEnabled && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30 flex items-center justify-between py-2">
              <span className="text-sm text-gray-400">超时时间</span>
              <InputField value={config.escalationMinutes} onChange={(v) => updateConfig('escalationMinutes', Number(v))} type="number" suffix="分钟" />
            </div>
          )}
        </div>
      </Panel>
    </div>
  );

  const renderPermissionSettings = () => (
    <div className="space-y-6">
      <Panel title="用户管理" icon={<Users className="w-4 h-4" />} glowColor="cyan">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">共 5 个用户账号</span>
            <button onClick={() => alert('新增用户功能开发中')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm">
              <Users className="w-4 h-4" />
              新增用户
            </button>
          </div>
          <div className="space-y-2">
            {[
              { name: '张院长', role: '院长', status: 'active', lastLogin: '2024-01-15 08:30' },
              { name: '李护理', role: '护理', status: 'active', lastLogin: '2024-01-15 14:25' },
              { name: '王护理', role: '护理', status: 'active', lastLogin: '2024-01-15 09:00' },
              { name: '张运维', role: '运维', status: 'active', lastLogin: '2024-01-14 16:00' },
              { name: '管理员', role: '管理员', status: 'active', lastLogin: '2024-01-15 10:00' },
            ].map(user => (
              <div key={user.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
                    <span className="text-xs text-cyan-400">{user.name[0]}</span>
                  </div>
                  <div>
                    <div className="text-sm text-white">{user.name}</div>
                    <div className="text-xs text-gray-500">最后登录: {user.lastLogin}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-xs">{user.role}</span>
                  <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-xs">正常</span>
                  <button onClick={() => alert('用户编辑功能开发中')} className="text-xs text-gray-400 hover:text-cyan-400 transition-colors">编辑</button>
                  <button onClick={() => alert('密码重置链接已发送')} className="text-xs text-gray-400 hover:text-red-400 transition-colors">重置密码</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="角色权限" icon={<Shield className="w-4 h-4" />}>
        <div className="p-4 space-y-3">
          {[
            { role: '院长', menus: '全部菜单', operations: '告警处置/设备操作/数据导出/用户管理', scope: '全院' },
            { role: '护理', menus: '首页/房间/老人/体征/行为/告警/视频/任务/疾病/档案', operations: '告警处置/任务处理/健康档案', scope: '指定楼层' },
            { role: '运维', menus: '首页/房间/告警/设备', operations: '设备操作', scope: '全院' },
            { role: '管理员', menus: '全部菜单', operations: '全部操作', scope: '全院' },
            { role: '家属', menus: '老人详情/健康档案', operations: '仅查看', scope: '指定老人' },
          ].map(item => (
            <div key={item.role} className="p-3 rounded-lg bg-slate-800/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white">{item.role}</span>
                <button onClick={() => alert('权限配置功能开发中')} className="text-xs text-cyan-400 hover:underline">配置权限</button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-gray-500">菜单:</span> <span className="text-gray-400">{item.menus}</span></div>
                <div><span className="text-gray-500">操作:</span> <span className="text-gray-400">{item.operations}</span></div>
                <div><span className="text-gray-500">范围:</span> <span className="text-gray-400">{item.scope}</span></div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );

  const renderDataSettings = () => (
    <div className="space-y-6">
      <Panel title="数据存储" icon={<HardDrive className="w-4 h-4" />} glowColor="cyan">
        <div className="p-4 space-y-4">
          <div className="p-4 rounded-xl bg-slate-800/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-white">存储空间</span>
              <span className="text-sm text-cyan-400 font-mono-num">128.5 GB / 500 GB</span>
            </div>
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" style={{ width: '25.7%' }} />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>已用 25.7%</span>
              <span>预计可用 186 天</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <div><div className="text-sm text-white">体征数据</div><div className="text-xs text-gray-500">保留天数</div></div>
              <InputField value={config.vitalRetentionDays} onChange={(v) => updateConfig('vitalRetentionDays', Number(v))} type="number" suffix="天" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <div><div className="text-sm text-white">告警记录</div><div className="text-xs text-gray-500">保留天数</div></div>
              <InputField value={config.alertRetentionDays} onChange={(v) => updateConfig('alertRetentionDays', Number(v))} type="number" suffix="天" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
              <div><div className="text-sm text-white">视频录像</div><div className="text-xs text-gray-500">保留天数</div></div>
              <InputField value={config.videoRetentionDays} onChange={(v) => updateConfig('videoRetentionDays', Number(v))} type="number" suffix="天" />
            </div>
          </div>
          <Toggle enabled={config.autoCleanup} onChange={(v) => updateConfig('autoCleanup', v)} label="自动清理过期数据" description="到保留天数的数据将被自动删除" />
          {config.autoCleanup && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30 flex items-center justify-between py-2">
              <span className="text-sm text-gray-400">清理时间</span>
              <input type="time" value={config.cleanupTime} onChange={(e) => updateConfig('cleanupTime', e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
            </div>
          )}
        </div>
      </Panel>

      <Panel title="数据导出" icon={<Database className="w-4 h-4" />}>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">导出格式</div><div className="text-xs text-gray-500">选择数据导出文件格式</div></div>
            <Select value={config.exportFormat} options={[{ label: 'Excel', value: 'excel' }, { label: 'PDF', value: 'pdf' }, { label: 'CSV', value: 'csv' }]} onChange={(v) => updateConfig('exportFormat', v)} />
          </div>
          <Toggle enabled={config.autoExport} onChange={(v) => updateConfig('autoExport', v)} label="定时导出" description="设置自动导出并发送至邮箱" />
          {config.autoExport && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">导出频率</span>
                <Select value={config.autoExportFrequency} options={[{ label: '每日', value: 'daily' }, { label: '每周', value: 'weekly' }]} onChange={(v) => updateConfig('autoExportFrequency', v)} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">接收邮箱</span>
                <input value={config.autoExportEmail} onChange={(e) => updateConfig('autoExportEmail', e.target.value)} placeholder="email@example.com" className="w-64 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
              </div>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );

  const renderMaintenanceSettings = () => (
    <div className="space-y-6">
      <Panel title="系统信息" icon={<Server className="w-4 h-4" />} glowColor="cyan">
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-slate-800/30">
              <div className="text-xs text-gray-500 mb-1">版本号</div>
              <div className="text-sm text-white">v2.1.0</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/30">
              <div className="text-xs text-gray-500 mb-1">运行时间</div>
              <div className="text-sm text-white font-mono-num">15天 8小时 32分钟</div>
            </div>
          </div>

          <div className="text-xs text-gray-500 mb-2">资源使用率</div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'CPU', value: 23, color: 'bg-cyan-500' },
              { label: '内存', value: 56, color: 'bg-blue-500' },
              { label: '磁盘', value: 25.7, color: 'bg-green-500' },
            ].map(item => (
              <div key={item.label} className="p-3 rounded-lg bg-slate-800/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">{item.label}</span>
                  <span className="text-xs text-white font-mono-num">{item.value}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-gray-500 mb-2">服务状态</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: '雷达服务', status: 'online' },
              { name: '手环服务', status: 'online' },
              { name: '视频服务', status: 'online' },
              { name: '数据库', status: 'online' },
            ].map(svc => (
              <div key={svc.name} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/30">
                <span className="text-sm text-gray-400">{svc.name}</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-xs text-green-400">正常</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="最近操作日志" icon={<Clock className="w-4 h-4" />}>
        <div className="p-4 space-y-2">
          {[
            { time: '14:30', user: '李护理', action: '处理告警 A001', type: 'alert' },
            { time: '14:25', user: '系统', action: '心率异常告警触发', type: 'system' },
            { time: '14:15', user: '系统', action: '跌倒告警触发', type: 'system' },
            { time: '12:30', user: '王护理', action: '完成午间巡房任务', type: 'task' },
            { time: '10:00', user: '管理员', action: '修改告警阈值配置', type: 'config' },
            { time: '08:30', user: '张院长', action: '登录系统', type: 'login' },
          ].map((log, i) => (
            <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/20 text-xs">
              <span className="text-gray-500 font-mono-num w-12">{log.time}</span>
              <span className="text-cyan-400 w-14">{log.user}</span>
              <span className="text-gray-400 flex-1">{log.action}</span>
              <span className={`px-1.5 py-0.5 rounded text-xs ${
                log.type === 'alert' ? 'bg-red-500/10 text-red-400' :
                log.type === 'system' ? 'bg-yellow-500/10 text-yellow-400' :
                log.type === 'config' ? 'bg-blue-500/10 text-blue-400' :
                log.type === 'login' ? 'bg-green-500/10 text-green-400' :
                'bg-cyan-500/10 text-cyan-400'
              }`}>{log.type}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="系统操作" icon={<Wrench className="w-4 h-4" />} glowColor="orange">
        <div className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => alert('数据备份已启动')} className="flex items-center justify-center gap-2 p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 transition-colors">
              <Database className="w-5 h-5" />
              <div className="text-left"><div className="text-sm font-medium">数据备份</div><div className="text-xs opacity-70">手动/自动备份</div></div>
            </button>
            <button onClick={() => alert('数据恢复功能开发中')} className="flex items-center justify-center gap-2 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-colors">
              <RotateCcw className="w-5 h-5" />
              <div className="text-left"><div className="text-sm font-medium">数据恢复</div><div className="text-xs opacity-70">从备份恢复</div></div>
            </button>
            <button onClick={() => { if (window.confirm('确定重启服务？')) alert('服务重启指令已发送'); }} className="flex items-center justify-center gap-2 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 transition-colors">
              <Server className="w-5 h-5" />
              <div className="text-left"><div className="text-sm font-medium">重启服务</div><div className="text-xs opacity-70">重启各服务模块</div></div>
            </button>
            <button onClick={() => { if (window.confirm('确定清除缓存？')) alert('缓存已清除'); }} className="flex items-center justify-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors">
              <XCircle className="w-5 h-5" />
              <div className="text-left"><div className="text-sm font-medium">清除缓存</div><div className="text-xs opacity-70">清除前端缓存</div></div>
            </button>
          </div>
        </div>
      </Panel>
    </div>
  );

  const renderDisplaySettings = () => (
    <div className="space-y-6">
      <Panel title="大屏显示配置" icon={<Monitor className="w-4 h-4" />} glowColor="cyan">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">默认首页</div><div className="text-xs text-gray-500">登录后默认展示的页面</div></div>
            <Select value={config.defaultPage} options={[
              { label: '首页总览', value: 'dashboard' },
              { label: '房间态势', value: 'rooms' },
              { label: '老人监护', value: 'elderly' },
              { label: '告警处置', value: 'alerts' },
            ]} onChange={(v) => updateConfig('defaultPage', v)} />
          </div>
          <Toggle enabled={config.autoCarousel} onChange={(v) => updateConfig('autoCarousel', v)} label="自动轮播" description="自动切换展示页面" />
          {config.autoCarousel && (
            <div className="ml-4 pl-4 border-l-2 border-slate-700/30 flex items-center justify-between py-2">
              <span className="text-sm text-gray-400">轮播间隔</span>
              <InputField value={config.carouselInterval} onChange={(v) => updateConfig('carouselInterval', Number(v))} type="number" suffix="秒" />
            </div>
          )}
          <Toggle enabled={config.fullscreenMode} onChange={(v) => updateConfig('fullscreenMode', v)} label="全屏模式" description="启动时自动全屏" />
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">数据刷新频率</div><div className="text-xs text-gray-500">页面数据自动刷新间隔</div></div>
            <Select value={config.dataRefreshInterval} options={[
              { label: '5秒', value: '5' },
              { label: '10秒', value: '10' },
              { label: '30秒', value: '30' },
              { label: '手动刷新', value: 'manual' },
            ]} onChange={(v) => updateConfig('dataRefreshInterval', v)} />
          </div>
        </div>
      </Panel>

      <Panel title="视频监控配置" icon={<Monitor className="w-4 h-4" />}>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">默认分屏模式</div><div className="text-xs text-gray-500">进入视频页面时的默认分屏</div></div>
            <Select value={config.videoGridMode} options={[
              { label: '1宫格', value: '1' },
              { label: '4宫格', value: '4' },
              { label: '9宫格', value: '9' },
            ]} onChange={(v) => updateConfig('videoGridMode', v)} />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">视频画质</div><div className="text-xs text-gray-500">影响带宽和清晰度</div></div>
            <Select value={config.videoQuality} options={[
              { label: '高清', value: 'hd' },
              { label: '标清', value: 'sd' },
              { label: '流畅', value: 'low' },
            ]} onChange={(v) => updateConfig('videoQuality', v)} />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
            <div><div className="text-sm text-white">录像存储路径</div><div className="text-xs text-gray-500">视频录像保存位置</div></div>
            <Select value={config.videoStoragePath} options={[
              { label: '本地存储', value: 'local' },
              { label: '云端存储', value: 'cloud' },
            ]} onChange={(v) => updateConfig('videoStoragePath', v)} />
          </div>
        </div>
      </Panel>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'system': return renderSystemSettings();
      case 'notification': return renderNotificationSettings();
      case 'permission': return renderPermissionSettings();
      case 'data': return renderDataSettings();
      case 'maintenance': return renderMaintenanceSettings();
      case 'display': return renderDisplaySettings();
    }
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate?.('dashboard')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">返回</span>
          </button>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-cyan-400" />
            系统设置
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { if (window.confirm('确定恢复默认设置？所有自定义配置将丢失。')) { setConfig({ systemName: '慧脉智护中心', language: 'zh', themeMode: theme, heartRateHigh: 100, heartRateDanger: 130, heartRateLow: 50, breathHigh: 24, breathLow: 10, staticAlertMinutes: 30, leaveBedDelay: 5, fallConfidence: 60, nightStart: '22:00', nightEnd: '06:00', radarFrequency: 'medium', braceletLowBattery: 20, deviceOfflineTimeout: 5, dataSyncFrequency: 'realtime', popupNotification: true, soundAlert: true, soundVolume: 70, soundType: 'alarm1', smsNotification: false, smsRecipients: '', webhookNotification: false, webhookUrl: '', alertLevelFilter: 'high', dndEnabled: false, dndStart: '22:00', dndEnd: '07:00', suppressMinutes: 10, escalationEnabled: true, escalationMinutes: 15, vitalRetentionDays: 365, alertRetentionDays: 180, videoRetentionDays: 90, autoCleanup: true, cleanupTime: '03:00', exportFormat: 'excel', autoExport: false, autoExportFrequency: 'daily', autoExportEmail: '', defaultPage: 'dashboard', autoCarousel: false, carouselInterval: 30, fullscreenMode: false, dataRefreshInterval: '10', videoGridMode: '4', videoQuality: 'hd', videoStoragePath: 'local', }); } }} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700/50 text-gray-400 hover:text-white transition-colors text-sm">
            <RotateCcw className="w-4 h-4" />
            恢复默认
          </button>
          <button onClick={() => alert('设置已保存')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm">
            <Save className="w-4 h-4" />
            保存设置
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-2">
          <div className="space-y-1">
            {tabs.map(tab => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2 px-3 py-3 rounded-lg text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-slate-800/50'
                }`}
                whileHover={{ x: 2 }}
              >
                {tab.icon}
                {tab.label}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="col-span-10">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
