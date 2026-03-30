import { motion } from 'framer-motion';
import { 
  Users, 
  Search, 
  Filter, 
  Heart, 
  Activity, 
  Phone,
  Moon
} from 'lucide-react';
import { Panel, RiskIndicator, AlertBadge } from '@/components/common';
import { mockElderly, mockVitalSigns, mockAlerts } from '@/data/mock';
import { useState } from 'react';
import type { Elderly, RiskLevel, VitalSigns } from '@/types';

interface ElderlyProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function ElderlyCenter({ onNavigate }: ElderlyProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<RiskLevel | 'all'>('all');
  const [filterCareLevel, setFilterCareLevel] = useState<number | 'all'>('all');
  const [selectedElderly, setSelectedElderly] = useState<Elderly | null>(null);

  const filteredElderly = mockElderly.filter(elderly => {
    if (searchQuery && !elderly.name.includes(searchQuery) && !elderly.roomNumber.includes(searchQuery)) return false;
    if (filterRisk !== 'all' && elderly.riskLevel !== filterRisk) return false;
    if (filterCareLevel !== 'all' && elderly.careLevel !== filterCareLevel) return false;
    return true;
  });

  const groupedElderly = {
    critical: filteredElderly.filter(e => e.riskLevel === 'critical'),
    high: filteredElderly.filter(e => e.riskLevel === 'high'),
    medium: filteredElderly.filter(e => e.riskLevel === 'medium'),
    low: filteredElderly.filter(e => e.riskLevel === 'low' || e.riskLevel === 'normal'),
  };

  const getVitalSigns = (elderlyId: string) => {
    return mockVitalSigns[elderlyId] || null;
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="grid grid-cols-12 gap-4 h-full">
        {/* Left Sidebar - Filters */}
        <div className="col-span-2 space-y-4">
          <Panel title="筛选条件" icon={<Filter className="w-4 h-4" />}>
            {/* Search */}
            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="搜索姓名/房间"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            {/* Risk Level Filter */}
            <div className="mb-4">
              <div className="text-xs text-gray-500 mb-2">风险等级</div>
              <div className="space-y-1">
                {[
                  { id: 'all', label: '全部' },
                  { id: 'critical', label: '极高风险', color: 'text-red-400' },
                  { id: 'high', label: '高风险', color: 'text-orange-400' },
                  { id: 'medium', label: '中风险', color: 'text-yellow-400' },
                  { id: 'low', label: '低风险', color: 'text-blue-400' },
                  { id: 'normal', label: '正常', color: 'text-green-400' },
                ].map(risk => (
                  <button
                    key={risk.id}
                    onClick={() => setFilterRisk(risk.id as RiskLevel | 'all')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                      filterRisk === risk.id
                        ? 'bg-slate-700/50 text-white'
                        : 'text-gray-400 hover:bg-slate-800/50'
                    }`}
                  >
                    <span className={risk.color}>{risk.label}</span>
                    <span className="text-gray-600">
                      {risk.id === 'all' 
                        ? mockElderly.length 
                        : mockElderly.filter(e => e.riskLevel === risk.id).length
                      }人
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Care Level Filter */}
            <div>
              <div className="text-xs text-gray-500 mb-2">护理等级</div>
              <div className="space-y-1">
                {[
                  { id: 'all', label: '全部' },
                  { id: 5, label: '特级护理' },
                  { id: 4, label: '一级护理' },
                  { id: 3, label: '二级护理' },
                  { id: 2, label: '三级护理' },
                  { id: 1, label: '自理' },
                ].map(level => (
                  <button
                    key={level.id}
                    onClick={() => setFilterCareLevel(level.id as number | 'all')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                      filterCareLevel === level.id
                        ? 'bg-slate-700/50 text-white'
                        : 'text-gray-400 hover:bg-slate-800/50'
                    }`}
                  >
                    <span>{level.label}</span>
                    <span className="text-gray-600">
                      {level.id === 'all'
                        ? mockElderly.length
                        : mockElderly.filter(e => e.careLevel === level.id).length
                      }人
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          {/* Quick Stats */}
          <Panel title="快速统计" icon={<Users className="w-4 h-4" />}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">夜间重点监测</span>
                <span className="text-sm font-mono-num text-cyan-400">
                  {mockElderly.filter(e => e.isNightMonitor).length}人
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">独居监测</span>
                <span className="text-sm font-mono-num text-yellow-400">
                  {mockElderly.filter(e => e.isAlone).length}人
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">当前异常</span>
                <span className="text-sm font-mono-num text-red-400">
                  {mockElderly.filter(e => e.currentStatus === 'abnormal').length}人
                </span>
              </div>
            </div>
          </Panel>
        </div>

        {/* Center - Elderly Cards */}
        <div className="col-span-7">
          <Panel 
            title={`老人监护中心 (${filteredElderly.length}人)`}
            icon={<Users className="w-4 h-4" />}
            className="h-full"
          >
            <div className="space-y-4 p-4">
              {/* Critical Risk Group */}
              {groupedElderly.critical.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-sm font-medium text-red-400">极高风险 ({groupedElderly.critical.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {groupedElderly.critical.map(elderly => (
                      <ElderlyCard 
                        key={elderly.id} 
                        elderly={elderly} 
                        vitalSigns={getVitalSigns(elderly.id)}
                        onClick={() => {
                          setSelectedElderly(elderly);
                          onNavigate?.('elderly-detail', { elderlyId: elderly.id });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* High Risk Group */}
              {groupedElderly.high.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    <span className="text-sm font-medium text-orange-400">高风险 ({groupedElderly.high.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {groupedElderly.high.map(elderly => (
                      <ElderlyCard 
                        key={elderly.id} 
                        elderly={elderly}
                        vitalSigns={getVitalSigns(elderly.id)}
                        onClick={() => {
                          setSelectedElderly(elderly);
                          onNavigate?.('elderly-detail', { elderlyId: elderly.id });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Medium Risk Group */}
              {groupedElderly.medium.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span className="text-sm font-medium text-yellow-400">中风险 ({groupedElderly.medium.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {groupedElderly.medium.map(elderly => (
                      <ElderlyCard 
                        key={elderly.id} 
                        elderly={elderly}
                        vitalSigns={getVitalSigns(elderly.id)}
                        onClick={() => {
                          setSelectedElderly(elderly);
                          onNavigate?.('elderly-detail', { elderlyId: elderly.id });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Low/Normal Risk Group */}
              {groupedElderly.low.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm font-medium text-green-400">正常/低风险 ({groupedElderly.low.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {groupedElderly.low.map(elderly => (
                      <ElderlyCard 
                        key={elderly.id} 
                        elderly={elderly}
                        vitalSigns={getVitalSigns(elderly.id)}
                        onClick={() => {
                          setSelectedElderly(elderly);
                          onNavigate?.('elderly-detail', { elderlyId: elderly.id });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </div>

        {/* Right - Detail Preview */}
        <div className="col-span-3">
          <Panel 
            title="老人详情预览" 
            icon={<Heart className="w-4 h-4" />}
            className="h-full"
          >
            {selectedElderly ? (
              <div className="space-y-4">
                {/* Basic Info */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center">
                    <span className="text-xl text-cyan-400">{selectedElderly.name[0]}</span>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-white">{selectedElderly.name}</div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{selectedElderly.age}岁</span>
                      <span>·</span>
                      <span>{selectedElderly.gender === 'male' ? '男' : '女'}</span>
                      <span>·</span>
                      <span>{selectedElderly.roomNumber}室</span>
                    </div>
                  </div>
                </div>

                {/* Risk Level */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
                  <span className="text-sm text-gray-400">风险等级</span>
                  <RiskIndicator level={selectedElderly.riskLevel} showLabel />
                </div>

                {/* Vital Signs */}
                {getVitalSigns(selectedElderly.id) && (
                  <div className="p-3 rounded-lg bg-slate-800/30">
                    <div className="text-sm font-medium text-gray-400 mb-2">实时体征</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center p-2 rounded bg-slate-900/50">
                        <div className={`text-lg font-mono-num ${
                          getVitalSigns(selectedElderly.id)?.heartRateStatus === 'high' ? 'text-red-400' : 'text-white'
                        }`}>
                          {getVitalSigns(selectedElderly.id)?.heartRate}
                        </div>
                        <div className="text-xs text-gray-500">心率 bpm</div>
                      </div>
                      <div className="text-center p-2 rounded bg-slate-900/50">
                        <div className={`text-lg font-mono-num ${
                          getVitalSigns(selectedElderly.id)?.breathStatus === 'abnormal' ? 'text-yellow-400' : 'text-white'
                        }`}>
                          {getVitalSigns(selectedElderly.id)?.breathRate}
                        </div>
                        <div className="text-xs text-gray-500">呼吸 次/分</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Medical History */}
                <div>
                  <div className="text-sm font-medium text-gray-400 mb-2">病史</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedElderly.medicalHistory.map((disease, i) => (
                      <span key={i} className="px-2 py-1 rounded-full bg-orange-500/10 text-orange-400 text-xs">
                        {disease}
                      </span>
                    ))}
                    {selectedElderly.medicalHistory.length === 0 && (
                      <span className="text-xs text-gray-500">无已知病史</span>
                    )}
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="p-3 rounded-lg bg-slate-800/30">
                  <div className="text-sm font-medium text-gray-400 mb-2">紧急联系人</div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-white">{selectedElderly.emergencyContact.name}</div>
                      <div className="text-xs text-gray-500">{selectedElderly.emergencyContact.relation}</div>
                    </div>
                    <button onClick={() => alert('正在拨打紧急联系人电话...')} className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors">
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Recent Alerts */}
                <div>
                  <div className="text-sm font-medium text-gray-400 mb-2">近期告警</div>
                  <div className="space-y-2">
                    {mockAlerts
                      .filter(a => a.elderlyId === selectedElderly.id)
                      .slice(0, 3)
                      .map(alert => (
                        <div key={alert.id} className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                          <div className="flex items-center justify-between">
                            <AlertBadge type={alert.type} level={alert.level} />
                            <span className="text-xs text-gray-500">{alert.timestamp.split(' ')[1]}</span>
                          </div>
                        </div>
                      ))}
                    {mockAlerts.filter(a => a.elderlyId === selectedElderly.id).length === 0 && (
                      <div className="text-center py-2 text-gray-500 text-xs">近期无告警</div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => onNavigate?.('elderly-detail', { elderlyId: selectedElderly.id })}
                    className="flex-1 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 text-sm hover:bg-cyan-500/30 transition-colors"
                  >
                    查看详情
                  </button>
                  <button
                    onClick={() => onNavigate?.('disease', { elderlyId: selectedElderly.id })}
                    className="flex-1 py-2 rounded-lg bg-orange-500/20 text-orange-400 text-sm hover:bg-orange-500/30 transition-colors"
                  >
                    风险评估
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <Users className="w-12 h-12 mb-4 opacity-30" />
                <p>选择老人查看详情</p>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

// Elderly Card Component
interface ElderlyCardProps {
  elderly: Elderly;
  vitalSigns: VitalSigns | null;
  onClick: () => void;
}

function ElderlyCard({ elderly, vitalSigns, onClick }: ElderlyCardProps) {
  const recentAlerts = mockAlerts.filter(a => a.elderlyId === elderly.id).slice(0, 2);

  return (
    <motion.div
      onClick={onClick}
      className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:bg-slate-700/50 hover:border-cyan-500/30 transition-all"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
            <span className="text-sm text-cyan-400">{elderly.name[0]}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-white">{elderly.name}</span>
              {elderly.isNightMonitor && <Moon className="w-3 h-3 text-cyan-400" />}
            </div>
            <div className="text-xs text-gray-500">{elderly.age}岁 · {elderly.roomNumber}室</div>
          </div>
        </div>
        <RiskIndicator level={elderly.riskLevel} size="sm" />
      </div>

      {/* Vital Signs Preview */}
      {vitalSigns && (
        <div className="mt-3 flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Heart className={`w-3 h-3 ${vitalSigns.heartRateStatus === 'high' ? 'text-red-400' : 'text-green-400'}`} />
            <span className={`text-xs font-mono-num ${vitalSigns.heartRateStatus === 'high' ? 'text-red-400' : 'text-gray-400'}`}>
              {vitalSigns.heartRate}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Activity className={`w-3 h-3 ${vitalSigns.breathStatus === 'abnormal' ? 'text-yellow-400' : 'text-green-400'}`} />
            <span className={`text-xs font-mono-num ${vitalSigns.breathStatus === 'abnormal' ? 'text-yellow-400' : 'text-gray-400'}`}>
              {vitalSigns.breathRate}
            </span>
          </div>
        </div>
      )}

      {/* Recent Alerts */}
      {recentAlerts.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {recentAlerts.map(alert => (
            <AlertBadge key={alert.id} type={alert.type} level={alert.level} />
          ))}
        </div>
      )}

      {/* Medical History Tags */}
      <div className="mt-2 flex flex-wrap gap-1">
        {elderly.medicalHistory.slice(0, 2).map((disease, i) => (
          <span key={i} className="px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 text-xs">
            {disease}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
