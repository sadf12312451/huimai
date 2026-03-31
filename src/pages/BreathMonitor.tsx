import { motion } from 'framer-motion';
import {
  Wind,
  AlertTriangle,
  Users,
  Activity,
  ArrowLeft,
  TrendingUp,
  Thermometer,
} from 'lucide-react';
import { Panel, WaveChart, AlertBadge, RiskIndicator } from '@/components/common';
import { LineChart, BarChart, GaugeChart } from '@/components/charts';
import { mockElderly, mockVitalSigns, mockBreathTrend } from '@/data/mock';
import { useState } from 'react';

interface BreathMonitorProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function BreathMonitor({ onNavigate }: BreathMonitorProps) {
  const [selectedElderly, setSelectedElderly] = useState<string | null>(null);

  const allVitals = Object.entries(mockVitalSigns);
  const normalCount = allVitals.filter(([, v]) => v.breathStatus === 'normal').length;
  const abnormalCount = allVitals.filter(([, v]) => v.breathStatus === 'abnormal').length;
  const pauseCount = allVitals.filter(([, v]) => v.breathStatus === 'pause').length;
  const avgBreathRate = Math.round(allVitals.reduce((sum, [, v]) => sum + v.breathRate, 0) / allVitals.length);

  const breathDistribution = [
    { name: '<12 偏低', value: allVitals.filter(([, v]) => v.breathRate < 12).length, color: '#3b82f6' },
    { name: '12-20 正常', value: normalCount, color: '#22c55e' },
    { name: '>20 偏高', value: allVitals.filter(([, v]) => v.breathRate > 20).length, color: '#ef4444' },
  ];

  const hourlyTrend = Array.from({ length: 24 }, (_, i) => ({
    label: `${String(i).padStart(2, '0')}:00`,
    value: Math.floor(14 + Math.random() * 8),
    timestamp: `${String(i).padStart(2, '0')}:00`,
  }));

  const abnormalElderly = mockElderly.filter(e => {
    const v = mockVitalSigns[e.id];
    return v && v.breathStatus !== 'normal';
  });

  const selectedVitals = selectedElderly ? mockVitalSigns[selectedElderly] : null;
  const selectedElderlyInfo = selectedElderly ? mockElderly.find(e => e.id === selectedElderly) : null;

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigate?.('vitals')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">返回生命体征</span>
        </button>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Wind className="w-6 h-6 text-cyan-400" />
          呼吸监测中心
        </h2>
      </div>

      <div className="grid grid-cols-6 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <div className="flex items-center gap-2 mb-2"><Wind className="w-5 h-5 text-cyan-400" /><span className="text-sm text-gray-400">全院平均呼吸</span></div>
          <div className="text-3xl font-bold text-cyan-400 font-mono-num">{avgBreathRate}</div>
          <div className="text-xs text-gray-500">次/分</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
          <div className="flex items-center gap-2 mb-2"><Activity className="w-5 h-5 text-green-400" /><span className="text-sm text-gray-400">呼吸正常</span></div>
          <div className="text-3xl font-bold text-green-400 font-mono-num">{normalCount}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
          <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-5 h-5 text-yellow-400" /><span className="text-sm text-gray-400">呼吸异常</span></div>
          <div className="text-3xl font-bold text-yellow-400 font-mono-num">{abnormalCount}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <div className="flex items-center gap-2 mb-2"><Thermometer className="w-5 h-5 text-red-400" /><span className="text-sm text-gray-400">呼吸暂停</span></div>
          <div className="text-3xl font-bold text-red-400 font-mono-num">{pauseCount}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2"><Users className="w-5 h-5 text-cyan-400" /><span className="text-sm text-gray-400">监测人数</span></div>
          <div className="text-3xl font-bold text-white font-mono-num">{allVitals.length}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-5 h-5 text-green-400" /><span className="text-sm text-gray-400">异常率</span></div>
          <div className="text-3xl font-bold text-white font-mono-num">{allVitals.length > 0 ? Math.round((abnormalCount + pauseCount) / allVitals.length * 100) : 0}</div>
          <div className="text-xs text-gray-500">%</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-4 space-y-4">
          <Panel title="呼吸频率分布" icon={<Wind className="w-4 h-4" />}>
            <BarChart data={breathDistribution} height={160} barSize={40} />
            <div className="px-4 pb-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">正常范围</span>
                <span className="text-green-400">12-20 次/分</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">预警阈值</span>
                <span className="text-yellow-400">&lt;10 或 &gt;24 次/分</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">危险阈值</span>
                <span className="text-red-400">&lt;8 或 &gt;30 次/分</span>
              </div>
            </div>
          </Panel>

          <Panel title="24小时呼吸趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="cyan">
            <LineChart data={hourlyTrend} height={160} color="#06b6d4" />
          </Panel>

          <Panel title="呼吸参考标准" icon={<Thermometer className="w-4 h-4" />}>
            <div className="p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between p-2 rounded-lg bg-green-500/10">
                <span className="text-green-400">正常</span>
                <span className="text-white">12-20 次/分</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-yellow-500/10">
                <span className="text-yellow-400">偏慢</span>
                <span className="text-white">10-12 次/分</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-500/10">
                <span className="text-blue-400">过慢</span>
                <span className="text-white">&lt;10 次/分</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-orange-500/10">
                <span className="text-orange-400">偏快</span>
                <span className="text-white">20-24 次/分</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-500/10">
                <span className="text-red-400">过快</span>
                <span className="text-white">&gt;24 次/分</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-500/20">
                <span className="text-red-400">呼吸暂停</span>
                <span className="text-white">停止 &gt;10秒</span>
              </div>
            </div>
          </Panel>
        </div>

        <div className="col-span-5 space-y-4">
          <Panel title="实时呼吸波形" icon={<Wind className="w-4 h-4" />} glowColor="cyan" className="h-52">
            <div className="flex items-center justify-center h-full py-4">
              <WaveChart width={600} height={120} color="#06b6d4" amplitude={15} frequency={0.01} />
            </div>
          </Panel>

          <Panel title="近期呼吸趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="cyan">
            <LineChart data={mockBreathTrend} height={180} color="#06b6d4" />
            <div className="px-4 pb-4 grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-lg font-mono-num text-white">14</div>
                <div className="text-xs text-gray-500">最低 次/分</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-lg font-mono-num text-white">17</div>
                <div className="text-xs text-gray-500">平均 次/分</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-lg font-mono-num text-white">22</div>
                <div className="text-xs text-gray-500">最高 次/分</div>
              </div>
            </div>
          </Panel>

          {selectedElderlyInfo && selectedVitals && (
            <Panel title={`${selectedElderlyInfo.name} - 呼吸详情`} icon={<Wind className="w-4 h-4" />} glowColor="cyan">
              <div className="p-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <GaugeChart value={selectedVitals.breathRate} min={0} max={35} size={100} strokeWidth={8} color="auto" unit="次/分" />
                    <div className="text-xs text-gray-500 mt-1">当前呼吸频率</div>
                  </div>
                  <div className="space-y-3">
                    <div className="p-2 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500">呼吸状态</div>
                      <div className={`text-sm ${selectedVitals.breathStatus === 'normal' ? 'text-green-400' : selectedVitals.breathStatus === 'abnormal' ? 'text-yellow-400' : 'text-red-400'}`}>
                        {selectedVitals.breathStatus === 'normal' ? '正常' : selectedVitals.breathStatus === 'abnormal' ? '异常' : '暂停'}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500">体动指数</div>
                      <div className="text-sm text-white">{selectedVitals.bodyMovement}</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="p-2 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500">房间</div>
                      <div className="text-sm text-white">{selectedElderlyInfo.roomNumber}室</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500">风险等级</div>
                      <RiskIndicator level={selectedElderlyInfo.riskLevel} size="sm" showLabel />
                    </div>
                  </div>
                </div>
              </div>
            </Panel>
          )}
        </div>

        <div className="col-span-3 space-y-4">
          <Panel title="呼吸异常老人" icon={<AlertTriangle className="w-4 h-4" />} glowColor="cyan">
            <div className="p-4 space-y-2">
              {abnormalElderly.length > 0 ? abnormalElderly.map(elderly => {
                const v = mockVitalSigns[elderly.id];
                return (
                  <motion.div
                    key={elderly.id}
                    onClick={() => { setSelectedElderly(elderly.id); onNavigate?.('elderly-detail', { elderlyId: elderly.id }); }}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${selectedElderly === elderly.id ? 'bg-cyan-500/10 border border-cyan-500/30' : 'bg-slate-800/50 hover:bg-slate-700/50'}`}
                    whileHover={{ x: 2 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white">{elderly.name}</span>
                      <span className="text-xs text-gray-500">{elderly.roomNumber}室</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Wind className="w-3 h-3 text-yellow-400" />
                        <span className="text-lg font-mono-num text-yellow-400">{v?.breathRate}</span>
                        <span className="text-xs text-gray-500">次/分</span>
                      </div>
                      <AlertBadge type="breath_abnormal" level={elderly.riskLevel} />
                    </div>
                    {v?.breathStatus === 'pause' && (
                      <div className="mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 animate-pulse">呼吸暂停</span>
                      </div>
                    )}
                  </motion.div>
                );
              }) : (
                <div className="text-center py-6 text-gray-500">
                  <Wind className="w-8 h-8 mx-auto mb-2 text-green-400" />
                  <p className="text-sm">所有老人呼吸正常</p>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="全部监测老人" icon={<Users className="w-4 h-4" />}>
            <div className="p-4 space-y-1 max-h-64 overflow-y-auto">
              {mockElderly.map(elderly => {
                const v = mockVitalSigns[elderly.id];
                if (!v) return null;
                return (
                  <div
                    key={elderly.id}
                    onClick={() => setSelectedElderly(elderly.id)}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${selectedElderly === elderly.id ? 'bg-cyan-500/10' : 'hover:bg-slate-800/50'}`}
                  >
                    <div className="flex items-center gap-2">
                      <Wind className={`w-3 h-3 ${v.breathStatus !== 'normal' ? 'text-yellow-400' : 'text-gray-500'}`} />
                      <span className="text-sm text-white">{elderly.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-mono-num ${v.breathStatus !== 'normal' ? 'text-yellow-400' : 'text-gray-400'}`}>{v.breathRate}</span>
                      <span className="text-xs text-gray-600">次/分</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
