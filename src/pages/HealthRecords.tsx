import { motion } from 'framer-motion';
import {
  FileText,
  Search,
  Filter,
  Heart,
  Wind,
  Activity,
  Calendar,
  User,
  AlertTriangle,
  TrendingUp,
  Download,
  ChevronRight,
} from 'lucide-react';
import { Panel, RiskIndicator, AlertBadge } from '@/components/common';
import { LineChart, BarChart } from '@/components/charts';
import { mockElderly, mockHealthRecordsFull, mockVitalSigns } from '@/data/mock';
import { useState } from 'react';
import type { HealthRecord } from '@/types';

interface HealthRecordsProps {
  elderlyId?: string;
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function HealthRecords({ elderlyId, onNavigate }: HealthRecordsProps) {
  const [selectedElderlyId, setSelectedElderlyId] = useState(elderlyId || '');
  const [filterType, setFilterType] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);

  const filteredRecords = mockHealthRecordsFull.filter(record => {
    if (selectedElderlyId && record.elderlyId !== selectedElderlyId) return false;
    if (filterType !== 'all' && record.type !== filterType) return false;
    return true;
  });

  const selectedElderly = mockElderly.find(e => e.id === selectedElderlyId);

  const vitalsTrendData = selectedElderlyId
    ? mockHealthRecordsFull
        .filter(r => r.elderlyId === selectedElderlyId)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(r => ({ label: r.date.slice(5), value: r.vitalSigns.avgHeartRate, timestamp: r.date }))
    : [];

  const breathTrendData = selectedElderlyId
    ? mockHealthRecordsFull
        .filter(r => r.elderlyId === selectedElderlyId)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(r => ({ label: r.date.slice(5), value: r.vitalSigns.avgBreathRate, timestamp: r.date }))
    : [];

  const abnormalTrendData = selectedElderlyId
    ? mockHealthRecordsFull
        .filter(r => r.elderlyId === selectedElderlyId)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(r => ({ name: r.date.slice(5), value: r.vitalSigns.abnormalEvents }))
    : [];

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = { daily: '日报', weekly: '周报', monthly: '月报' };
    return map[type] || type;
  };

  const getTypeColor = (type: string) => {
    const map: Record<string, string> = {
      daily: 'bg-cyan-500/20 text-cyan-400',
      weekly: 'bg-blue-500/20 text-blue-400',
      monthly: 'bg-purple-500/20 text-purple-400',
    };
    return map[type] || 'bg-gray-500/20 text-gray-400';
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="grid grid-cols-12 gap-4 h-full">
        <div className="col-span-2 space-y-4">
          <Panel title="老人列表" icon={<User className="w-4 h-4" />}>
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="搜索姓名"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <div className="space-y-1 max-h-96 overflow-y-auto">
              {mockElderly
                .filter(e => !searchQuery || e.name.includes(searchQuery))
                .map(elderly => (
                <button
                  key={elderly.id}
                  onClick={() => setSelectedElderlyId(elderly.id)}
                  className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm transition-colors ${
                    selectedElderlyId === elderly.id
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'text-gray-400 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs text-cyan-400">{elderly.name[0]}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm">{elderly.name}</div>
                    <div className="text-xs text-gray-600">{elderly.roomNumber}室</div>
                  </div>
                  <RiskIndicator level={elderly.riskLevel} size="sm" />
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="档案类型" icon={<Filter className="w-4 h-4" />}>
            <div className="space-y-1">
              {[
                { id: 'all', label: '全部', count: filteredRecords.length },
                { id: 'daily', label: '日报', count: mockHealthRecordsFull.filter(r => r.type === 'daily').length },
                { id: 'weekly', label: '周报', count: mockHealthRecordsFull.filter(r => r.type === 'weekly').length },
                { id: 'monthly', label: '月报', count: mockHealthRecordsFull.filter(r => r.type === 'monthly').length },
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setFilterType(type.id as typeof filterType)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${
                    filterType === type.id ? 'bg-slate-700/50 text-white' : 'text-gray-400 hover:bg-slate-800/50'
                  }`}
                >
                  <span>{type.label}</span>
                  <span className="text-xs text-gray-600">{type.count}份</span>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <div className="col-span-5">
          <Panel
            title={`健康档案 (${filteredRecords.length}份)`}
            icon={<FileText className="w-4 h-4" />}
            className="h-full"
          >
            <div className="p-4 space-y-2">
              {filteredRecords.length > 0 ? filteredRecords.map((record, index) => {
                const elderly = mockElderly.find(e => e.id === record.elderlyId);
                return (
                  <motion.div
                    key={record.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => setSelectedRecord(record)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedRecord?.id === record.id
                        ? 'bg-cyan-500/10 border-cyan-500/50'
                        : 'bg-slate-800/50 border-slate-700/50 hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {elderly && (
                          <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
                            <span className="text-sm text-cyan-400">{elderly.name[0]}</span>
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-white">{elderly?.name || '未知'}</div>
                          <div className="text-xs text-gray-500">{record.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getTypeColor(record.type)}`}>
                          {getTypeLabel(record.type)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      </div>
                    </div>

                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-red-400" />
                        <span className="text-gray-400">心率</span>
                        <span className="text-white font-mono-num">{record.vitalSigns.avgHeartRate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="w-3 h-3 text-cyan-400" />
                        <span className="text-gray-400">呼吸</span>
                        <span className="text-white font-mono-num">{record.vitalSigns.avgBreathRate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-orange-400" />
                        <span className="text-gray-400">最高</span>
                        <span className="text-white font-mono-num">{record.vitalSigns.maxHeartRate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-yellow-400" />
                        <span className="text-gray-400">异常</span>
                        <span className={`${record.vitalSigns.abnormalEvents > 0 ? 'text-yellow-400' : 'text-green-400'} font-mono-num`}>{record.vitalSigns.abnormalEvents}</span>
                      </div>
                      <div className="text-gray-500">{record.createdBy}</div>
                    </div>

                    <div className="mt-2 text-xs text-gray-400 line-clamp-1">{record.summary}</div>
                  </motion.div>
                );
              }) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <FileText className="w-12 h-12 mb-4 opacity-30" />
                  <p>暂无符合条件的档案</p>
                  <p className="text-xs mt-1">请选择老人或调整筛选条件</p>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="col-span-5 space-y-4">
          {selectedRecord ? (
            <>
              <Panel title="档案详情" icon={<FileText className="w-4 h-4" />} glowColor="cyan">
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const e = mockElderly.find(el => el.id === selectedRecord.elderlyId);
                        return e ? (
                          <>
                            <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
                              <span className="text-sm text-cyan-400">{e.name[0]}</span>
                            </div>
                            <div>
                              <div className="text-lg font-bold text-white">{e.name}</div>
                              <div className="text-xs text-gray-500">{e.age}岁 · {e.roomNumber}室</div>
                            </div>
                          </>
                        ) : null;
                      })()}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getTypeColor(selectedRecord.type)}`}>
                        {getTypeLabel(selectedRecord.type)}
                      </span>
                      <span className="text-sm text-gray-500">{selectedRecord.date}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-3">
                    <div className="text-center p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                      <Heart className="w-4 h-4 text-red-400 mx-auto mb-1" />
                      <div className="text-xl font-bold text-white font-mono-num">{selectedRecord.vitalSigns.avgHeartRate}</div>
                      <div className="text-xs text-gray-500">平均心率</div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xl font-bold text-white font-mono-num">{selectedRecord.vitalSigns.maxHeartRate}</div>
                      <div className="text-xs text-gray-500">最高心率</div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xl font-bold text-white font-mono-num">{selectedRecord.vitalSigns.minHeartRate}</div>
                      <div className="text-xs text-gray-500">最低心率</div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                      <Wind className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                      <div className="text-xl font-bold text-white font-mono-num">{selectedRecord.vitalSigns.avgBreathRate}</div>
                      <div className="text-xs text-gray-500">平均呼吸</div>
                    </div>
                    <div className={`text-center p-3 rounded-lg ${selectedRecord.vitalSigns.abnormalEvents > 0 ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-green-500/10 border border-green-500/20'}`}>
                      <AlertTriangle className={`w-4 h-4 mx-auto mb-1 ${selectedRecord.vitalSigns.abnormalEvents > 0 ? 'text-yellow-400' : 'text-green-400'}`} />
                      <div className={`text-xl font-bold font-mono-num ${selectedRecord.vitalSigns.abnormalEvents > 0 ? 'text-yellow-400' : 'text-green-400'}`}>{selectedRecord.vitalSigns.abnormalEvents}</div>
                      <div className="text-xs text-gray-500">异常事件</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-800/30">
                    <div className="text-sm font-medium text-gray-400 mb-2">健康总结</div>
                    <p className="text-sm text-gray-300 leading-relaxed">{selectedRecord.summary}</p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>创建者: {selectedRecord.createdBy}</span>
                    <span>创建时间: {selectedRecord.date}</span>
                  </div>
                </div>
              </Panel>

              {selectedRecord.alerts.length > 0 && (
                <Panel title="关联告警" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
                  <div className="p-4 space-y-2">
                    {selectedRecord.alerts.map(alert => (
                      <div key={alert.id} className="p-3 rounded-lg bg-slate-800/50">
                        <div className="flex items-center justify-between mb-1">
                          <AlertBadge type={alert.type} level={alert.level} />
                          <span className="text-xs text-gray-500">{alert.timestamp}</span>
                        </div>
                        <div className="text-xs text-gray-400">{alert.message}</div>
                      </div>
                    ))}
                  </div>
                </Panel>
              )}
            </>
          ) : (
            <>
              {selectedElderly && (
                <>
                  <Panel title={`${selectedElderly.name} - 健康概况`} icon={<User className="w-4 h-4" />} glowColor="cyan">
                    <div className="p-4">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center">
                          <span className="text-xl text-cyan-400">{selectedElderly.name[0]}</span>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-white">{selectedElderly.name}</div>
                          <div className="text-sm text-gray-500">{selectedElderly.age}岁 · {selectedElderly.roomNumber}室</div>
                          <RiskIndicator level={selectedElderly.riskLevel} showLabel />
                        </div>
                      </div>
                      {mockVitalSigns[selectedElderly.id] && (
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center gap-3">
                            <Heart className="w-5 h-5 text-red-400" />
                            <div>
                              <div className="text-lg font-mono-num text-white">{mockVitalSigns[selectedElderly.id].heartRate}</div>
                              <div className="text-xs text-gray-500">当前心率 bpm</div>
                            </div>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center gap-3">
                            <Wind className="w-5 h-5 text-cyan-400" />
                            <div>
                              <div className="text-lg font-mono-num text-white">{mockVitalSigns[selectedElderly.id].breathRate}</div>
                              <div className="text-xs text-gray-500">当前呼吸 次/分</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </Panel>

                  {vitalsTrendData.length > 0 && (
                    <Panel title="心率趋势" icon={<Heart className="w-4 h-4" />} glowColor="red">
                      <LineChart data={vitalsTrendData} height={120} color="#ef4444" />
                    </Panel>
                  )}

                  {breathTrendData.length > 0 && (
                    <Panel title="呼吸趋势" icon={<Wind className="w-4 h-4" />} glowColor="cyan">
                      <LineChart data={breathTrendData} height={120} color="#06b6d4" />
                    </Panel>
                  )}

                  {abnormalTrendData.length > 0 && (
                    <Panel title="异常事件趋势" icon={<AlertTriangle className="w-4 h-4" />} glowColor="orange">
                      <BarChart data={abnormalTrendData} height={120} barSize={20} />
                    </Panel>
                  )}
                </>
              )}

              {!selectedElderly && (
                <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                  <FileText className="w-16 h-16 mb-4 opacity-30" />
                  <p className="text-lg">选择老人查看健康档案</p>
                  <p className="text-sm mt-1">从左侧列表选择一位老人</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
