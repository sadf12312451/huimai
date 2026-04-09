import { motion } from 'framer-motion';
import { 
  Activity, 
  TrendingDown, 
  Clock, 
  Video,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  BarChart3,
  Footprints,
  Bed,
  PersonStanding
} from 'lucide-react';
import { Panel, RiskIndicator } from '@/components/common';
import { BarChart, LineChart } from '@/components/charts';
import { mockFallEvents, mockElderly } from '@/data/mock';
import { useState } from 'react';

interface BehaviorProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function BehaviorCenter({ onNavigate }: BehaviorProps) {
  const [selectedEvent, setSelectedEvent] = useState<typeof mockFallEvents[0] | null>(null);
  const [fallEvents, setFallEvents] = useState(mockFallEvents);

  // Stats
  const todayFalls = fallEvents.filter(e => e.timestamp.startsWith('2024-01-15')).length;
  const falseAlarms = fallEvents.filter(e => e.isFalseAlarm).length;
  const pendingFalls = fallEvents.filter(e => e.status === 'pending').length;
  const avgConfidence = fallEvents.length > 0
    ? (fallEvents.reduce((sum, e) => sum + e.confidence, 0) / fallEvents.length * 100).toFixed(0)
    : '0';

  // Behavior type stats
  const behaviorStats = [
    { name: '跌倒', value: fallEvents.length, color: '#ef4444' },
    { name: '长时间静止', value: 12, color: '#f97316' },
    { name: '离床', value: 28, color: '#eab308' },
    { name: '徘徊', value: 5, color: '#3b82f6' },
    { name: '正常活动', value: 156, color: '#22c55e' },
  ];

  // 24h fall trend
  const fallTrend = [
    { label: '00:00', value: 0, timestamp: '00:00' },
    { label: '04:00', value: 1, timestamp: '04:00' },
    { label: '08:00', value: 0, timestamp: '08:00' },
    { label: '12:00', value: 1, timestamp: '12:00' },
    { label: '16:00', value: 2, timestamp: '16:00' },
    { label: '20:00', value: 0, timestamp: '20:00' },
  ];

  return (
    <div className="h-full overflow-auto p-4">
      <div className="space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-6 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-red-500/10 border border-red-500/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-red-400" />
              <span className="text-sm text-gray-400">今日跌倒</span>
            </div>
            <div className="text-3xl font-bold text-red-400 font-mono-num">{todayFalls}</div>
            <div className="text-xs text-gray-500">次</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              <span className="text-sm text-gray-400">待处理</span>
            </div>
            <div className="text-3xl font-bold text-orange-400 font-mono-num">{pendingFalls}</div>
            <div className="text-xs text-gray-500">条</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-gray-400">误报</span>
            </div>
            <div className="text-3xl font-bold text-yellow-400 font-mono-num">{falseAlarms}</div>
            <div className="text-xs text-gray-500">次</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span className="text-sm text-gray-400">平均置信度</span>
            </div>
            <div className="text-3xl font-bold text-cyan-400 font-mono-num">{avgConfidence}</div>
            <div className="text-xs text-gray-500">%</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-400">平均响应</span>
            </div>
            <div className="text-3xl font-bold text-white font-mono-num">45</div>
            <div className="text-xs text-gray-500">秒</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-xl bg-green-500/10 border border-green-500/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <span className="text-sm text-gray-400">已处理</span>
            </div>
            <div className="text-3xl font-bold text-green-400 font-mono-num">
              {fallEvents.filter(e => e.status === 'resolved').length}
            </div>
            <div className="text-xs text-gray-500">条</div>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-12 gap-4">
          {/* Left - Behavior Stats */}
          <div className="col-span-4 space-y-4">
            <Panel title="行为类型统计" icon={<BarChart3 className="w-4 h-4" />}>
              <BarChart data={behaviorStats} height={200} barSize={30} />
            </Panel>

            <Panel title="24小时跌倒趋势" icon={<TrendingDown className="w-4 h-4" />} glowColor="red">
              <LineChart data={fallTrend} height={150} color="#ef4444" />
            </Panel>

            <Panel title="行为识别说明" icon={<Activity className="w-4 h-4" />}>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                  <Footprints className="w-4 h-4 text-red-400" />
                  <span className="text-gray-300">跌倒检测</span>
                  <span className="text-xs text-gray-500 ml-auto">AI雷达识别</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                  <PersonStanding className="w-4 h-4 text-orange-400" />
                  <span className="text-gray-300">长时间静止</span>
                  <span className="text-xs text-gray-500 ml-auto">&gt;30分钟</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                  <Bed className="w-4 h-4 text-yellow-400" />
                  <span className="text-gray-300">离床检测</span>
                  <span className="text-xs text-gray-500 ml-auto">夜间模式</span>
                </div>
              </div>
            </Panel>
          </div>

          {/* Center - Fall Events List */}
          <div className="col-span-4">
            <Panel 
              title="跌倒事件列表" 
              icon={<TrendingDown className="w-4 h-4" />}
              className="h-full"
              glowColor="red"
            >
              <div className="space-y-2 p-4">
                {fallEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedEvent(event)}
                    className={`
                      p-4 rounded-xl border cursor-pointer transition-all
                      ${selectedEvent?.id === event.id
                        ? 'bg-red-500/10 border-red-500/50'
                        : 'bg-slate-800/50 border-slate-700/50 hover:border-red-500/30'
                      }
                    `}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          event.status === 'pending' ? 'bg-red-500/20' :
                          event.status === 'processing' ? 'bg-yellow-500/20' :
                          'bg-green-500/20'
                        }`}>
                          <TrendingDown className={`w-4 h-4 ${
                            event.status === 'pending' ? 'text-red-400' :
                            event.status === 'processing' ? 'text-yellow-400' :
                            'text-green-400'
                          }`} />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">{event.elderlyName}</div>
                          <div className="text-xs text-gray-500">{event.roomNumber}室</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">{event.timestamp}</div>
                        <div className="text-xs text-cyan-400">{(event.confidence * 100).toFixed(0)}% 置信度</div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      {event.isFalseAlarm ? (
                        <span className="px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-xs">
                          误报
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs">
                          真实跌倒
                        </span>
                      )}
                      {event.duration !== undefined && (
                        <span className="text-xs text-gray-500">
                          持续时间: {event.duration}分钟
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </Panel>
          </div>

          {/* Right - Event Detail */}
          <div className="col-span-4">
            <Panel 
              title="事件详情与视频" 
              icon={<Video className="w-4 h-4" />}
              className="h-full"
            >
              {selectedEvent ? (
                <div className="p-4 space-y-4">
                  {/* Event Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-bold text-white">{selectedEvent.elderlyName}</div>
                      <div className="text-sm text-gray-500">{selectedEvent.roomNumber}室 · {selectedEvent.timestamp}</div>
                    </div>
                    <RiskIndicator level={selectedEvent.status === 'pending' ? 'critical' : selectedEvent.status === 'processing' ? 'high' : 'normal'} showLabel />
                  </div>

                  {/* Video Player */}
                  <div className="aspect-video bg-slate-900 rounded-xl flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900" />
                    <div className="relative text-center">
                      <Video className="w-12 h-12 text-cyan-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">雷达-视频同步回放</p>
                      <button 
                        onClick={() => onNavigate?.('video', { roomId: selectedEvent.roomId })}
                        className="mt-3 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 text-sm hover:bg-cyan-500/30 transition-colors"
                      >
                        播放回放
                      </button>
                    </div>
                    {/* Radar overlay simulation */}
                    <div className="absolute top-2 left-2 p-2 rounded bg-black/50 text-xs text-cyan-400">
                      雷达检测中
                    </div>
                  </div>

                  {/* Detection Details */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500 mb-1">检测置信度</div>
                      <div className="text-xl font-mono-num text-cyan-400">
                        {(selectedEvent.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500 mb-1">检测方式</div>
                      <div className="text-sm text-white">毫米波雷达 + AI</div>
                    </div>
                  </div>

                  {/* Actions */}
                  {selectedEvent.status === 'pending' && (
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => {
                        if (!selectedEvent) return;
                        setFallEvents(prev => prev.map(e => e.id === selectedEvent.id ? {...e, status: 'processing' as const} : e));
                        setSelectedEvent(prev => prev ? {...prev, status: 'processing' as const} : null);
                      }} className="flex items-center justify-center gap-2 p-3 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors">
                        <CheckCircle2 className="w-4 h-4" />
                        确认真实
                      </button>
                      <button onClick={() => {
                        if (!selectedEvent) return;
                        setFallEvents(prev => prev.map(e => e.id === selectedEvent.id ? {...e, isFalseAlarm: true, status: 'resolved' as const} : e));
                        setSelectedEvent(prev => prev ? {...prev, isFalseAlarm: true, status: 'resolved' as const} : null);
                      }} className="flex items-center justify-center gap-2 p-3 rounded-lg bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 transition-colors">
                        <XCircle className="w-4 h-4" />
                        标记误报
                      </button>
                    </div>
                  )}

                  {/* Elderly Info */}
                  <div className="p-3 rounded-lg bg-slate-800/30">
                    <div className="text-sm font-medium text-gray-400 mb-2">老人信息</div>
                    {(() => {
                      const elderly = mockElderly.find(e => e.id === selectedEvent.elderlyId);
                      return elderly ? (
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-500">年龄</span>
                            <span className="text-white">{elderly.age}岁</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">病史</span>
                            <span className="text-white">{elderly.medicalHistory.join(', ') || '无'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">护理等级</span>
                            <span className="text-white">{elderly.careLevel}级</span>
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <TrendingDown className="w-12 h-12 mb-4 opacity-30" />
                  <p>选择事件查看详情</p>
                </div>
              )}
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
