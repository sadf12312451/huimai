import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Wind,
  Activity,
  Phone,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Moon,
  User,
  FileText,
  TrendingUp,
  TrendingDown,
  Stethoscope,
  Bed,
} from 'lucide-react';
import { Panel, RiskIndicator, AlertBadge, WaveChart } from '@/components/common';
import { LineChart, GaugeChart, RadarChart } from '@/components/charts';
import {
  mockElderly,
  mockVitalSigns,
  mockAlerts,
  mockRooms,
  mockHeartRateTrend,
  mockBreathTrend,
  mockHealthRecordsFull,
  mockDiseaseRisks,
} from '@/data/mock';

interface ElderlyDetailProps {
  elderlyId?: string;
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function ElderlyDetail({ elderlyId, onNavigate }: ElderlyDetailProps) {
  const elderly = mockElderly.find(e => e.id === elderlyId) || mockElderly[0];
  const vitals = mockVitalSigns[elderly.id];
  const room = mockRooms.find(r => r.id === elderly.roomId);
  const elderlyAlerts = mockAlerts.filter(a => a.elderlyId === elderly.id);
  const healthRecords = mockHealthRecordsFull.filter(r => r.elderlyId === elderly.id);

  const diseaseRadarData = mockDiseaseRisks.map(risk => ({
    subject: risk.name,
    value: elderly.medicalHistory.some(h =>
      (risk.type === 'heart_attack' && (h.includes('心') || h.includes('血压'))) ||
      (risk.type === 'stroke' && (h.includes('脑') || h.includes('血压'))) ||
      (risk.type === 'respiratory_failure' && (h.includes('呼吸') || h.includes('哮喘'))) ||
      (risk.type === 'fall_complication' && (h.includes('骨质疏松') || h.includes('帕金森')))
    ) ? Math.min(60 + risk.highRiskCount * 5, 90) : Math.min(risk.highRiskCount * 3, 30),
  }));

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      normal: '正常活动',
      sleeping: '睡眠中',
      active: '活动中',
      abnormal: '状态异常',
      offline: '离线',
    };
    return map[status] || status;
  };

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      normal: 'text-green-400',
      sleeping: 'text-blue-400',
      active: 'text-cyan-400',
      abnormal: 'text-red-400',
      offline: 'text-gray-400',
    };
    return map[status] || 'text-gray-400';
  };

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigate?.('elderly-center')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">返回老人列表</span>
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3 space-y-4">
          <Panel title="个人信息" icon={<User className="w-4 h-4" />} glowColor="cyan">
            <div className="p-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center">
                  <span className="text-2xl text-cyan-400">{elderly.name[0]}</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{elderly.name}</h3>
                  <div className="text-sm text-gray-500">{elderly.age}岁 · {elderly.gender === 'male' ? '男' : '女'}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <RiskIndicator level={elderly.riskLevel} showLabel />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">房间号</span>
                  <span className="text-white">{elderly.roomNumber}室</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">护理等级</span>
                  <span className="text-white">{elderly.careLevel}级护理</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">当前状态</span>
                  <span className={getStatusColor(elderly.currentStatus)}>{getStatusLabel(elderly.currentStatus)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">夜间监测</span>
                  <span className="flex items-center gap-1">
                    {elderly.isNightMonitor ? <Moon className="w-3 h-3 text-cyan-400" /> : null}
                    <span className={elderly.isNightMonitor ? 'text-cyan-400' : 'text-gray-400'}>
                      {elderly.isNightMonitor ? '是' : '否'}
                    </span>
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">独居</span>
                  <span className={elderly.isAlone ? 'text-yellow-400' : 'text-gray-400'}>
                    {elderly.isAlone ? '是' : '否'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">最后更新</span>
                  <span className="text-gray-400 text-xs">{elderly.lastUpdateTime}</span>
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="病史" icon={<Stethoscope className="w-4 h-4" />} glowColor="orange">
            <div className="p-4">
              <div className="flex flex-wrap gap-2">
                {elderly.medicalHistory.length > 0 ? elderly.medicalHistory.map((d, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-full bg-orange-500/10 text-orange-400 text-sm border border-orange-500/20">
                    {d}
                  </span>
                )) : (
                  <span className="text-sm text-gray-500">无已知病史</span>
                )}
              </div>
            </div>
          </Panel>

          <Panel title="紧急联系人" icon={<Phone className="w-4 h-4" />}>
            <div className="p-4">
              <div className="p-3 rounded-lg bg-slate-800/50">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">{elderly.emergencyContact.name}</div>
                    <div className="text-xs text-gray-500">{elderly.emergencyContact.relation}</div>
                    <div className="text-xs text-cyan-400 mt-1">{elderly.emergencyContact.phone}</div>
                  </div>
                  <button className="p-3 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors">
                    <Phone className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </Panel>
        </div>

        <div className="col-span-6 space-y-4">
          <Panel title="实时生命体征" icon={<Activity className="w-4 h-4" />} glowColor="cyan">
            <div className="p-4">
              {vitals ? (
                <div className="grid grid-cols-5 gap-4">
                  <div className="text-center p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                    <Heart className={`w-6 h-6 mx-auto mb-2 ${vitals.heartRateStatus === 'high' ? 'text-red-400' : vitals.heartRateStatus === 'low' ? 'text-blue-400' : 'text-green-400'}`} />
                    <div className={`text-3xl font-bold font-mono-num ${vitals.heartRateStatus === 'high' ? 'text-red-400' : vitals.heartRateStatus === 'low' ? 'text-blue-400' : 'text-white'}`}>
                      {vitals.heartRate}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">心率 bpm</div>
                    <div className={`text-xs mt-1 ${vitals.heartRateStatus === 'normal' ? 'text-green-400' : 'text-red-400'}`}>
                      {vitals.heartRateStatus === 'normal' ? '正常' : vitals.heartRateStatus === 'high' ? '偏高' : '偏低'}
                    </div>
                  </div>

                  <div className="text-center p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                    <Wind className={`w-6 h-6 mx-auto mb-2 ${vitals.breathStatus !== 'normal' ? 'text-yellow-400' : 'text-green-400'}`} />
                    <div className={`text-3xl font-bold font-mono-num ${vitals.breathStatus !== 'normal' ? 'text-yellow-400' : 'text-white'}`}>
                      {vitals.breathRate}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">呼吸 次/分</div>
                    <div className={`text-xs mt-1 ${vitals.breathStatus === 'normal' ? 'text-green-400' : 'text-yellow-400'}`}>
                      {vitals.breathStatus === 'normal' ? '正常' : vitals.breathStatus === 'abnormal' ? '异常' : '暂停'}
                    </div>
                  </div>

                  <div className="text-center p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                    <Activity className={`w-6 h-6 mx-auto mb-2 ${vitals.heartbeatRhythm !== 'normal' ? 'text-orange-400' : 'text-green-400'}`} />
                    <div className={`text-2xl font-bold ${vitals.heartbeatRhythm !== 'normal' ? 'text-orange-400' : 'text-green-400'}`}>
                      {vitals.heartbeatRhythm === 'normal' ? '正常' : '异常'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">心跳节律</div>
                  </div>

                  <div className="text-center p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <Activity className="w-6 h-6 mx-auto mb-2 text-cyan-400" />
                    <div className="text-3xl font-bold text-white font-mono-num">{vitals.bodyMovement}</div>
                    <div className="text-xs text-gray-500 mt-1">体动指数</div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <GaugeChart
                      value={vitals.heartRate}
                      min={40}
                      max={160}
                      size={100}
                      strokeWidth={8}
                      color="auto"
                      unit="bpm"
                    />
                    <span className="text-xs text-gray-500 mt-1">心率仪表</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">暂无实时体征数据</div>
              )}
            </div>
          </Panel>

          <div className="grid grid-cols-2 gap-4">
            <Panel title="心率趋势 (24h)" icon={<Heart className="w-4 h-4" />} glowColor="red">
              <LineChart data={mockHeartRateTrend} height={160} color="#ef4444" />
              <div className="px-4 pb-4 grid grid-cols-3 gap-2">
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">{vitals?.heartRate ? Math.max(vitals.heartRate - 15, 55) : 60}</div>
                  <div className="text-xs text-gray-500">最低</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">{vitals?.heartRate || 78}</div>
                  <div className="text-xs text-gray-500">平均</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">{vitals?.heartRate ? Math.min(vitals.heartRate + 20, 130) : 100}</div>
                  <div className="text-xs text-gray-500">最高</div>
                </div>
              </div>
            </Panel>

            <Panel title="呼吸趋势 (24h)" icon={<Wind className="w-4 h-4" />} glowColor="cyan">
              <LineChart data={mockBreathTrend} height={160} color="#06b6d4" />
              <div className="px-4 pb-4 grid grid-cols-3 gap-2">
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">{vitals?.breathRate ? Math.max(vitals.breathRate - 4, 12) : 14}</div>
                  <div className="text-xs text-gray-500">最低</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">{vitals?.breathRate || 17}</div>
                  <div className="text-xs text-gray-500">平均</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">{vitals?.breathRate ? Math.min(vitals.breathRate + 5, 28) : 22}</div>
                  <div className="text-xs text-gray-500">最高</div>
                </div>
              </div>
            </Panel>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Panel title="实时心率波形" icon={<Heart className="w-4 h-4" />} glowColor="red">
              <div className="flex items-center justify-center py-4">
                <WaveChart width={500} height={100} color="#ef4444" />
              </div>
            </Panel>
            <Panel title="实时呼吸波形" icon={<Wind className="w-4 h-4" />} glowColor="cyan">
              <div className="flex items-center justify-center py-4">
                <WaveChart width={500} height={100} color="#06b6d4" amplitude={15} frequency={0.01} />
              </div>
            </Panel>
          </div>
        </div>

        <div className="col-span-3 space-y-4">
          <Panel title="疾病风险评估" icon={<ShieldAlert className="w-4 h-4" />} glowColor="orange">
            <RadarChart data={diseaseRadarData} height={180} />
            <div className="px-4 pb-4 space-y-2">
              {mockDiseaseRisks.map(risk => {
                const isRelated = elderly.medicalHistory.some(h =>
                  (risk.type === 'heart_attack' && (h.includes('心') || h.includes('血压'))) ||
                  (risk.type === 'stroke' && (h.includes('脑') || h.includes('血压'))) ||
                  (risk.type === 'respiratory_failure' && (h.includes('呼吸') || h.includes('哮喘'))) ||
                  (risk.type === 'fall_complication' && (h.includes('骨质疏松') || h.includes('帕金森')))
                );
                return (
                  <div key={risk.type} className={`flex items-center justify-between p-2 rounded-lg ${isRelated ? 'bg-red-500/10' : 'bg-slate-800/30'}`}>
                    <span className={`text-xs ${isRelated ? 'text-red-400' : 'text-gray-400'}`}>{risk.name}</span>
                    {isRelated && <span className="text-xs text-red-400">相关</span>}
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="告警记录" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
            <div className="p-4 space-y-2">
              {elderlyAlerts.length > 0 ? elderlyAlerts.map(alert => (
                <div key={alert.id} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <AlertBadge type={alert.type} level={alert.level} />
                    <span className="text-xs text-gray-500">{alert.timestamp.split(' ')[1]}</span>
                  </div>
                  <div className="text-xs text-gray-400">{alert.message}</div>
                  <div className="mt-1">
                    <AlertBadge status={alert.status} />
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 text-gray-500 text-sm">暂无告警</div>
              )}
            </div>
          </Panel>

          <Panel title="健康档案" icon={<FileText className="w-4 h-4" />}>
            <div className="p-4 space-y-2">
              {healthRecords.length > 0 ? healthRecords.slice(0, 4).map(record => (
                <div
                  key={record.id}
                  onClick={() => onNavigate?.('health-records', { elderlyId: elderly.id })}
                  className="p-3 rounded-lg bg-slate-800/50 cursor-pointer hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-white">{record.date}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      record.type === 'daily' ? 'bg-cyan-500/20 text-cyan-400' :
                      record.type === 'weekly' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-purple-500/20 text-purple-400'
                    }`}>
                      {record.type === 'daily' ? '日报' : record.type === 'weekly' ? '周报' : '月报'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 line-clamp-2">{record.summary}</div>
                </div>
              )) : (
                <div className="text-center py-4 text-gray-500 text-sm">暂无档案</div>
              )}
              <button
                onClick={() => onNavigate?.('health-records', { elderlyId: elderly.id })}
                className="w-full py-2 rounded-lg bg-cyan-500/20 text-cyan-400 text-sm hover:bg-cyan-500/30 transition-colors"
              >
                查看全部档案
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
