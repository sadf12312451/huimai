import { motion } from 'framer-motion';
import {
  Heart,
  TrendingUp,
  AlertTriangle,
  Users,
  Activity,
  ArrowLeft,
} from 'lucide-react';
import { Panel, WaveChart, RiskIndicator, AlertBadge } from '@/components/common';
import { LineChart, BarChart, GaugeChart } from '@/components/charts';
import { mockElderly, mockVitalSigns, mockHeartRateTrend } from '@/data/mock';
import { useState } from 'react';

interface HeartRateMonitorProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function HeartRateMonitor({ onNavigate }: HeartRateMonitorProps) {
  const [selectedElderly, setSelectedElderly] = useState<string | null>(null);

  const allVitals = Object.entries(mockVitalSigns);
  const normalCount = allVitals.filter(([, v]) => v.heartRateStatus === 'normal').length;
  const highCount = allVitals.filter(([, v]) => v.heartRateStatus === 'high').length;
  const lowCount = allVitals.filter(([, v]) => v.heartRateStatus === 'low').length;
  const avgHeartRate = Math.round(allVitals.reduce((sum, [, v]) => sum + v.heartRate, 0) / allVitals.length);

  const heartRateDistribution = [
    { name: '<60 偏低', value: lowCount, color: '#3b82f6' },
    { name: '60-100 正常', value: normalCount, color: '#22c55e' },
    { name: '>100 偏高', value: highCount, color: '#ef4444' },
  ];

  const hourlyTrend = Array.from({ length: 24 }, (_, i) => ({
    label: `${String(i).padStart(2, '0')}:00`,
    value: Math.floor(65 + Math.random() * 30),
    timestamp: `${String(i).padStart(2, '0')}:00`,
  }));

  const abnormalElderly = mockElderly.filter(e => {
    const v = mockVitalSigns[e.id];
    return v && v.heartRateStatus !== 'normal';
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
          <Heart className="w-6 h-6 text-red-400" />
          心率监测中心
        </h2>
      </div>

      <div className="grid grid-cols-6 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <div className="flex items-center gap-2 mb-2"><Heart className="w-5 h-5 text-red-400" /><span className="text-sm text-gray-400">全院平均心率</span></div>
          <div className="text-3xl font-bold text-red-400 font-mono-num">{avgHeartRate}</div>
          <div className="text-xs text-gray-500">bpm</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
          <div className="flex items-center gap-2 mb-2"><Activity className="w-5 h-5 text-green-400" /><span className="text-sm text-gray-400">心率正常</span></div>
          <div className="text-3xl font-bold text-green-400 font-mono-num">{normalCount}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-5 h-5 text-red-400" /><span className="text-sm text-gray-400">心率偏高</span></div>
          <div className="text-3xl font-bold text-red-400 font-mono-num">{highCount}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-center gap-2 mb-2"><Activity className="w-5 h-5 text-blue-400" /><span className="text-sm text-gray-400">心率偏低</span></div>
          <div className="text-3xl font-bold text-blue-400 font-mono-num">{lowCount}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2"><Users className="w-5 h-5 text-cyan-400" /><span className="text-sm text-gray-400">监测人数</span></div>
          <div className="text-3xl font-bold text-white font-mono-num">{allVitals.length}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-5 h-5 text-orange-400" /><span className="text-sm text-gray-400">节律异常</span></div>
          <div className="text-3xl font-bold text-orange-400 font-mono-num">{allVitals.filter(([, v]) => v.heartbeatRhythm !== 'normal').length}</div>
          <div className="text-xs text-gray-500">人</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-4 space-y-4">
          <Panel title="心率分布" icon={<Heart className="w-4 h-4" />}>
            <BarChart data={heartRateDistribution} height={160} barSize={40} />
            <div className="px-4 pb-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">正常范围</span>
                <span className="text-green-400">60-100 bpm</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">预警阈值</span>
                <span className="text-yellow-400">&lt;50 或 &gt;110 bpm</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">危险阈值</span>
                <span className="text-red-400">&lt;40 或 &gt;130 bpm</span>
              </div>
            </div>
          </Panel>

          <Panel title="24小时心率趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="red">
            <LineChart data={hourlyTrend} height={160} color="#ef4444" />
          </Panel>

          <Panel title="心率参考标准" icon={<Activity className="w-4 h-4" />}>
            <div className="p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between p-2 rounded-lg bg-green-500/10">
                <span className="text-green-400">正常</span>
                <span className="text-white">60-100 bpm</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-yellow-500/10">
                <span className="text-yellow-400">偏低</span>
                <span className="text-white">50-60 bpm</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-500/10">
                <span className="text-blue-400">过低</span>
                <span className="text-white">&lt;50 bpm</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-orange-500/10">
                <span className="text-orange-400">偏高</span>
                <span className="text-white">100-110 bpm</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-500/10">
                <span className="text-red-400">过高</span>
                <span className="text-white">&gt;110 bpm</span>
              </div>
            </div>
          </Panel>
        </div>

        <div className="col-span-5 space-y-4">
          <Panel title="实时心率波形" icon={<Heart className="w-4 h-4" />} glowColor="red" className="h-52">
            <div className="flex items-center justify-center h-full py-4">
              <WaveChart width={600} height={120} color="#ef4444" />
            </div>
          </Panel>

          <Panel title="近期心率趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="red">
            <LineChart data={mockHeartRateTrend} height={180} color="#ef4444" />
            <div className="px-4 pb-4 grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-lg font-mono-num text-white">65</div>
                <div className="text-xs text-gray-500">最低 bpm</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-lg font-mono-num text-white">78</div>
                <div className="text-xs text-gray-500">平均 bpm</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-lg font-mono-num text-white">95</div>
                <div className="text-xs text-gray-500">最高 bpm</div>
              </div>
            </div>
          </Panel>

          {selectedElderlyInfo && selectedVitals && (
            <Panel title={`${selectedElderlyInfo.name} - 心率详情`} icon={<Heart className="w-4 h-4" />} glowColor="red">
              <div className="p-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <GaugeChart value={selectedVitals.heartRate} min={40} max={160} size={100} strokeWidth={8} color="auto" unit="bpm" />
                    <div className="text-xs text-gray-500 mt-1">当前心率</div>
                  </div>
                  <div className="space-y-3">
                    <div className="p-2 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500">心跳节律</div>
                      <div className={`text-sm ${selectedVitals.heartbeatRhythm === 'normal' ? 'text-green-400' : 'text-orange-400'}`}>
                        {selectedVitals.heartbeatRhythm === 'normal' ? '正常' : '异常'}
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
          <Panel title="心率异常老人" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
            <div className="p-4 space-y-2">
              {abnormalElderly.length > 0 ? abnormalElderly.map(elderly => {
                const v = mockVitalSigns[elderly.id];
                return (
                  <motion.div
                    key={elderly.id}
                    onClick={() => { setSelectedElderly(elderly.id); onNavigate?.('elderly-detail', { elderlyId: elderly.id }); }}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${selectedElderly === elderly.id ? 'bg-red-500/10 border border-red-500/30' : 'bg-slate-800/50 hover:bg-slate-700/50'}`}
                    whileHover={{ x: 2 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white">{elderly.name}</span>
                      <span className="text-xs text-gray-500">{elderly.roomNumber}室</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-red-400" />
                        <span className="text-lg font-mono-num text-red-400">{v?.heartRate}</span>
                        <span className="text-xs text-gray-500">bpm</span>
                      </div>
                      <AlertBadge type={v?.heartRateStatus === 'high' ? 'heart_rate_high' : 'heart_rate_low'} level={elderly.riskLevel} />
                    </div>
                    {v?.heartbeatRhythm !== 'normal' && (
                      <div className="mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400">节律异常</span>
                      </div>
                    )}
                  </motion.div>
                );
              }) : (
                <div className="text-center py-6 text-gray-500">
                  <Heart className="w-8 h-8 mx-auto mb-2 text-green-400" />
                  <p className="text-sm">所有老人心率正常</p>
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
                      <Heart className={`w-3 h-3 ${v.heartRateStatus !== 'normal' ? 'text-red-400' : 'text-gray-500'}`} />
                      <span className="text-sm text-white">{elderly.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-mono-num ${v.heartRateStatus !== 'normal' ? 'text-red-400' : 'text-gray-400'}`}>{v.heartRate}</span>
                      <span className="text-xs text-gray-600">bpm</span>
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
