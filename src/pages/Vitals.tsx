import { motion } from 'framer-motion';
import { 
  Heart, 
  Wind, 
  Activity, 
  Users, 
  TrendingUp, 
  AlertTriangle
} from 'lucide-react';
import { Panel, WaveChart } from '@/components/common';
import { LineChart, BarChart } from '@/components/charts';
import { mockElderly, mockVitalSigns, mockHeartRateTrend, mockBreathTrend } from '@/data/mock';
import { useState } from 'react';

interface VitalsProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function VitalsCenter({ onNavigate }: VitalsProps) {
  const [viewMode, setViewMode] = useState<'overview' | 'single' | 'compare'>('overview');

  // Calculate stats
  const allVitals = Object.values(mockVitalSigns);
  const avgHeartRate = Math.round(allVitals.reduce((sum, v) => sum + v.heartRate, 0) / allVitals.length) || 78;
  const avgBreathRate = Math.round(allVitals.reduce((sum, v) => sum + v.breathRate, 0) / allVitals.length) || 17;
  const abnormalHeartRate = allVitals.filter(v => v.heartRateStatus !== 'normal').length;
  const abnormalBreath = allVitals.filter(v => v.breathStatus !== 'normal').length;
  const abnormalHeartbeat = allVitals.filter(v => v.heartbeatRhythm !== 'normal').length;

  // Top abnormal elderly
  const abnormalElderly = mockElderly
    .filter(e => {
      const vitals = mockVitalSigns[e.id];
      return vitals && (vitals.heartRateStatus !== 'normal' || vitals.breathStatus !== 'normal');
    })
    .slice(0, 5);

  // Heart rate distribution
  const heartRateDistribution = [
    { name: '正常 (60-100)', value: mockElderly.filter(e => {
      const v = mockVitalSigns[e.id];
      return v && v.heartRate >= 60 && v.heartRate <= 100;
    }).length, color: '#22c55e' },
    { name: '偏低 (<60)', value: mockElderly.filter(e => {
      const v = mockVitalSigns[e.id];
      return v && v.heartRate < 60;
    }).length, color: '#3b82f6' },
    { name: '偏高 (>100)', value: mockElderly.filter(e => {
      const v = mockVitalSigns[e.id];
      return v && v.heartRate > 100;
    }).length, color: '#ef4444' },
  ];

  return (
    <div className="h-full overflow-auto p-4">
      {/* View Mode Tabs */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2 p-1 rounded-lg bg-slate-800/50">
          {[
            { id: 'overview', label: '全院总览' },
            { id: 'single', label: '单人监护' },
            { id: 'compare', label: '多人对比' },
          ].map(mode => (
            <button
              key={mode.id}
              onClick={() => setViewMode(mode.id as typeof viewMode)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                viewMode === mode.id
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'overview' && (
        <div className="space-y-4">
          {/* Stats Cards */}
          <div className="grid grid-cols-6 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
            >
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-red-400" />
                <span className="text-sm text-gray-400">平均心率</span>
              </div>
              <div className="text-3xl font-bold text-white font-mono-num">{avgHeartRate}</div>
              <div className="text-xs text-gray-500">bpm</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
            >
              <div className="flex items-center gap-2 mb-2">
                <Wind className="w-5 h-5 text-cyan-400" />
                <span className="text-sm text-gray-400">平均呼吸</span>
              </div>
              <div className="text-3xl font-bold text-white font-mono-num">{avgBreathRate}</div>
              <div className="text-xs text-gray-500">次/分</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-red-400" />
                <span className="text-sm text-gray-400">心率异常</span>
              </div>
              <div className="text-3xl font-bold text-red-400 font-mono-num">{abnormalHeartRate}</div>
              <div className="text-xs text-gray-500">人</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <span className="text-sm text-gray-400">呼吸异常</span>
              </div>
              <div className="text-3xl font-bold text-yellow-400 font-mono-num">{abnormalBreath}</div>
              <div className="text-xs text-gray-500">人</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-5 h-5 text-orange-400" />
                <span className="text-sm text-gray-400">心跳节律异常</span>
              </div>
              <div className="text-3xl font-bold text-orange-400 font-mono-num">{abnormalHeartbeat}</div>
              <div className="text-xs text-gray-500">人</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
            >
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-cyan-400" />
                <span className="text-sm text-gray-400">监测人数</span>
              </div>
              <div className="text-3xl font-bold text-white font-mono-num">{Object.keys(mockVitalSigns).length}</div>
              <div className="text-xs text-gray-500">人</div>
            </motion.div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-3 gap-4">
            {/* Heart Rate Trend */}
            <Panel title="心率趋势 (最近1小时)" icon={<Heart className="w-4 h-4" />} glowColor="red">
              <LineChart data={mockHeartRateTrend} height={200} color="#ef4444" />
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-mono-num text-white">65</div>
                  <div className="text-xs text-gray-500">最低</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-mono-num text-white">78</div>
                  <div className="text-xs text-gray-500">平均</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-mono-num text-white">95</div>
                  <div className="text-xs text-gray-500">最高</div>
                </div>
              </div>
            </Panel>

            {/* Breath Trend */}
            <Panel title="呼吸趋势 (最近1小时)" icon={<Wind className="w-4 h-4" />} glowColor="cyan">
              <LineChart data={mockBreathTrend} height={200} color="#06b6d4" />
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-mono-num text-white">14</div>
                  <div className="text-xs text-gray-500">最低</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-mono-num text-white">17</div>
                  <div className="text-xs text-gray-500">平均</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-mono-num text-white">22</div>
                  <div className="text-xs text-gray-500">最高</div>
                </div>
              </div>
            </Panel>

            {/* Heart Rate Distribution */}
            <Panel title="心率分布" icon={<Activity className="w-4 h-4" />}>
              <BarChart data={heartRateDistribution} height={180} barSize={40} />
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">正常范围</span>
                  <span className="text-green-400">60-100 bpm</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">预警阈值</span>
                  <span className="text-yellow-400">&lt;50 或 &gt;110 bpm</span>
                </div>
              </div>
            </Panel>
          </div>

          {/* Abnormal Elderly List */}
          <Panel title="异常体征老人列表" icon={<AlertTriangle className="w-4 h-4" />} glowColor="orange">
            <div className="grid grid-cols-5 gap-4">
              {abnormalElderly.map(elderly => {
                const vitals = mockVitalSigns[elderly.id];
                return (
                  <motion.div
                    key={elderly.id}
                    onClick={() => onNavigate?.('elderly-detail', { elderlyId: elderly.id })}
                    className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:border-cyan-500/30 transition-colors"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-white">{elderly.name}</span>
                      <span className="text-xs text-gray-500">{elderly.roomNumber}室</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Heart className={`w-4 h-4 ${vitals?.heartRateStatus === 'normal' ? 'text-green-400' : 'text-red-400'}`} />
                        <span className={`text-lg font-mono-num ${vitals?.heartRateStatus === 'normal' ? 'text-white' : 'text-red-400'}`}>
                          {vitals?.heartRate}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className={`w-4 h-4 ${vitals?.breathStatus === 'normal' ? 'text-green-400' : 'text-yellow-400'}`} />
                        <span className={`text-lg font-mono-num ${vitals?.breathStatus === 'normal' ? 'text-white' : 'text-yellow-400'}`}>
                          {vitals?.breathRate}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {vitals?.heartRateStatus !== 'normal' && (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs">
                          心率{vitals?.heartRateStatus === 'high' ? '偏高' : '偏低'}
                        </span>
                      )}
                      {vitals?.breathStatus !== 'normal' && (
                        <span className="px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-xs">
                          呼吸异常
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Panel>

          {/* Real-time Waveforms */}
          <div className="grid grid-cols-2 gap-4">
            <Panel title="实时心率波形 (示例)" icon={<Heart className="w-4 h-4" />} glowColor="red">
              <div className="flex items-center justify-center py-4">
                <WaveChart width={600} height={120} color="#ef4444" />
              </div>
            </Panel>
            <Panel title="实时呼吸波形 (示例)" icon={<Wind className="w-4 h-4" />} glowColor="cyan">
              <div className="flex items-center justify-center py-4">
                <WaveChart width={600} height={120} color="#06b6d4" amplitude={15} frequency={0.01} />
              </div>
            </Panel>
          </div>
        </div>
      )}

      {viewMode === 'single' && (
        <div className="flex items-center justify-center h-96 text-gray-500">
          <div className="text-center">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>请选择一位老人进行单人监护</p>
            <button 
              onClick={() => onNavigate?.('elderly-center')}
              className="mt-4 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
            >
              前往老人列表
            </button>
          </div>
        </div>
      )}

      {viewMode === 'compare' && (
        <div className="flex items-center justify-center h-96 text-gray-500">
          <div className="text-center">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>请选择多位老人进行对比监护</p>
            <button 
              onClick={() => onNavigate?.('elderly-center')}
              className="mt-4 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
            >
              前往老人列表
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
