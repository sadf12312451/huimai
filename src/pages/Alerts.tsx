import { motion } from 'framer-motion';
import { 
  AlertTriangle, 
  Filter, 
  Search, 
  Clock, 
  MapPin, 
  User, 
  CheckCircle2, 
  Play,
  Phone,
  Video,
  X
} from 'lucide-react';
import { Panel, AlertBadge } from '@/components/common';
import { mockAlerts } from '@/data/mock';
import { useState } from 'react';
import type { Alert, AlertStatus, AlertType, RiskLevel } from '@/types';

interface AlertsProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function AlertsCenter({ onNavigate }: AlertsProps) {
  const [filterStatus, setFilterStatus] = useState<AlertStatus | 'all'>('all');
  const [filterLevel, setFilterLevel] = useState<RiskLevel | 'all'>('all');
  const [filterType, setFilterType] = useState<AlertType | 'all'>('all');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState(mockAlerts);

  const filteredAlerts = alerts.filter(alert => {
    if (filterStatus !== 'all' && alert.status !== filterStatus) return false;
    if (filterLevel !== 'all' && alert.level !== filterLevel) return false;
    if (filterType !== 'all' && alert.type !== filterType) return false;
    if (searchQuery && !alert.elderlyName.includes(searchQuery) && !alert.roomNumber.includes(searchQuery)) return false;
    return true;
  });

  const pendingCount = mockAlerts.filter(a => a.status === 'pending').length;
  const processingCount = mockAlerts.filter(a => a.status === 'processing').length;
  const resolvedCount = mockAlerts.filter(a => a.status === 'resolved').length;

  const handleProcessAlert = () => {
    alert('告警已确认处理');
    setSelectedAlert(null);
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="grid grid-cols-12 gap-4 h-full">
        {/* Left Sidebar - Filters & Stats */}
        <div className="col-span-2 space-y-4">
          {/* Status Summary */}
          <Panel title="告警统计" icon={<AlertTriangle className="w-4 h-4" />}>
            <div className="space-y-3">
              <div 
                onClick={() => setFilterStatus('pending')}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  filterStatus === 'pending' ? 'bg-red-500/20 border border-red-500/30' : 'bg-slate-800/50 hover:bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-sm text-gray-300">待处理</span>
                </div>
                <span className="text-lg font-bold text-red-400 font-mono-num">{pendingCount}</span>
              </div>
              <div 
                onClick={() => setFilterStatus('processing')}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  filterStatus === 'processing' ? 'bg-yellow-500/20 border border-yellow-500/30' : 'bg-slate-800/50 hover:bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                  <span className="text-sm text-gray-300">处理中</span>
                </div>
                <span className="text-lg font-bold text-yellow-400 font-mono-num">{processingCount}</span>
              </div>
              <div 
                onClick={() => setFilterStatus('resolved')}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  filterStatus === 'resolved' ? 'bg-green-500/20 border border-green-500/30' : 'bg-slate-800/50 hover:bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm text-gray-300">已解决</span>
                </div>
                <span className="text-lg font-bold text-green-400 font-mono-num">{resolvedCount}</span>
              </div>
            </div>
          </Panel>

          {/* Filters */}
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
                  { id: 'critical', label: '极高' },
                  { id: 'high', label: '高' },
                  { id: 'medium', label: '中' },
                  { id: 'low', label: '低' },
                ].map(level => (
                  <button
                    key={level.id}
                    onClick={() => setFilterLevel(level.id as RiskLevel | 'all')}
                    className={`w-full p-2 rounded-lg text-xs text-left transition-colors ${
                      filterLevel === level.id
                        ? 'bg-slate-700/50 text-white'
                        : 'text-gray-400 hover:bg-slate-800/50'
                    }`}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Alert Type Filter */}
            <div>
              <div className="text-xs text-gray-500 mb-2">告警类型</div>
              <div className="space-y-1">
                {[
                  { id: 'all', label: '全部' },
                  { id: 'fall', label: '跌倒' },
                  { id: 'heart_rate_high', label: '心率过高' },
                  { id: 'heart_rate_low', label: '心率过低' },
                  { id: 'breath_abnormal', label: '呼吸异常' },
                  { id: 'static_long', label: '长时间静止' },
                  { id: 'device_offline', label: '设备离线' },
                ].map(type => (
                  <button
                    key={type.id}
                    onClick={() => setFilterType(type.id as AlertType | 'all')}
                    className={`w-full p-2 rounded-lg text-xs text-left transition-colors ${
                      filterType === type.id
                        ? 'bg-slate-700/50 text-white'
                        : 'text-gray-400 hover:bg-slate-800/50'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        {/* Center - Alert List */}
        <div className="col-span-5">
          <Panel 
            title={`告警列表 (${filteredAlerts.length})`}
            icon={<AlertTriangle className="w-4 h-4" />}
            className="h-full"
          >
            <div className="space-y-2 p-4">
              {filteredAlerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedAlert(alert)}
                  className={`
                    p-4 rounded-xl border cursor-pointer transition-all
                    ${selectedAlert?.id === alert.id 
                      ? 'bg-cyan-500/10 border-cyan-500/50' 
                      : 'bg-slate-800/50 border-slate-700/50 hover:border-cyan-500/30'
                    }
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <AlertBadge type={alert.type} level={alert.level} />
                      <AlertBadge status={alert.status} />
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {alert.timestamp}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center gap-1 text-sm">
                      <MapPin className="w-4 h-4 text-cyan-400" />
                      <span className="text-white">{alert.roomNumber}室</span>
                    </div>
                    {alert.elderlyName && (
                      <div className="flex items-center gap-1 text-sm">
                        <User className="w-4 h-4 text-cyan-400" />
                        <span className="text-white">{alert.elderlyName}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 text-sm text-gray-400">{alert.message}</div>

                  {alert.status !== 'pending' && alert.handledBy && (
                    <div className="mt-2 text-xs text-gray-500">
                      处理人: {alert.handledBy} · {alert.handledTime}
                    </div>
                  )}
                </motion.div>
              ))}

              {filteredAlerts.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <CheckCircle2 className="w-12 h-12 mb-4 text-green-400" />
                  <p>暂无符合条件的告警</p>
                </div>
              )}
            </div>
          </Panel>
        </div>

        {/* Right - Alert Detail & Processing */}
        <div className="col-span-5">
          <Panel 
            title="告警详情与处置" 
            icon={<CheckCircle2 className="w-4 h-4" />}
            className="h-full"
          >
            {selectedAlert ? (
              <div className="p-4 space-y-4">
                {/* Alert Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertBadge type={selectedAlert.type} level={selectedAlert.level} />
                      <span className="text-xs text-gray-500">ID: {selectedAlert.id}</span>
                    </div>
                    <div className="mt-2 text-lg text-white">{selectedAlert.message}</div>
                  </div>
                  <button 
                    onClick={() => setSelectedAlert(null)}
                    className="p-1 rounded-lg hover:bg-slate-700/50 text-gray-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Alert Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-slate-800/50">
                    <div className="text-xs text-gray-500 mb-1">发生时间</div>
                    <div className="text-sm text-white">{selectedAlert.timestamp}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800/50">
                    <div className="text-xs text-gray-500 mb-1">房间号</div>
                    <div className="text-sm text-white">{selectedAlert.roomNumber}室</div>
                  </div>
                  {selectedAlert.elderlyName && (
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500 mb-1">涉及老人</div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white">{selectedAlert.elderlyName}</span>
                        <button 
                          onClick={() => onNavigate?.('elderly-detail', { elderlyId: selectedAlert.elderlyId })}
                          className="text-xs text-cyan-400 hover:underline"
                        >
                          查看档案
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="p-3 rounded-lg bg-slate-800/50">
                    <div className="text-xs text-gray-500 mb-1">置信度</div>
                    <div className="text-sm text-white">{((selectedAlert.confidence || 0) * 100).toFixed(0)}%</div>
                  </div>
                </div>

                {/* Video Preview */}
                {selectedAlert.type === 'fall' && (
                  <div className="p-3 rounded-lg bg-slate-800/50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-xs text-gray-500">视频回放</div>
                      <button 
                        onClick={() => onNavigate?.('video', { roomId: selectedAlert.roomId })}
                        className="flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                      >
                        <Video className="w-3 h-3" />
                        查看完整视频
                      </button>
                    </div>
                    <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Play className="w-10 h-10 text-cyan-400 mx-auto mb-2" />
                        <span className="text-xs text-gray-500">点击播放事件回放</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Processing Actions */}
                {selectedAlert.status === 'pending' && (
                  <div className="space-y-3">
                    <div className="text-sm font-medium text-gray-400">处置操作</div>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={handleProcessAlert}
                        className="flex items-center justify-center gap-2 p-3 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        确认并处理
                      </button>
                      <button onClick={() => onNavigate?.('video', { roomId: selectedAlert.roomId })} className="flex items-center justify-center gap-2 p-3 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors">
                        <Video className="w-4 h-4" />
                        查看视频
                      </button>
                      <button onClick={() => alert('已通知值班护士，请稍候')} className="flex items-center justify-center gap-2 p-3 rounded-lg bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 transition-colors">
                        <Phone className="w-4 h-4" />
                        呼叫护理
                      </button>
                      <button onClick={() => alert('告警已升级，已通知上级管理人员')} className="flex items-center justify-center gap-2 p-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">
                        <AlertTriangle className="w-4 h-4" />
                        升级告警
                      </button>
                    </div>
                  </div>
                )}

                {selectedAlert.status === 'processing' && (
                  <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm text-yellow-400">处理中</span>
                    </div>
                    <div className="text-sm text-gray-400">
                      处理人: {selectedAlert.handledBy}
                    </div>
                    <div className="text-sm text-gray-400">
                      开始时间: {selectedAlert.handledTime}
                    </div>
                    {selectedAlert.handleNote && (
                      <div className="mt-2 p-2 rounded bg-slate-900/50 text-sm text-gray-300">
                        {selectedAlert.handleNote}
                      </div>
                    )}
                  </div>
                )}

                {selectedAlert.status === 'resolved' && (
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-green-400">已解决</span>
                    </div>
                    <div className="text-sm text-gray-400">
                      处理人: {selectedAlert.handledBy}
                    </div>
                    <div className="text-sm text-gray-400">
                      解决时间: {selectedAlert.handledTime}
                    </div>
                    {selectedAlert.handleNote && (
                      <div className="mt-2 p-2 rounded bg-slate-900/50 text-sm text-gray-300">
                        {selectedAlert.handleNote}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <AlertTriangle className="w-12 h-12 mb-4 opacity-30" />
                <p>选择告警查看详情</p>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
