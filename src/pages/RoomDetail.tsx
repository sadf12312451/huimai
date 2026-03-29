import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  Users,
  Radio,
  Video,
  Watch,
  AlertTriangle,
  Heart,
  Wind,
  Activity,
  Battery,
  Wifi,
  Signal,
  Clock,
  Phone,
  Bed,
  DoorOpen,
} from 'lucide-react';
import { Panel, RiskIndicator, AlertBadge, StatCard, WaveChart } from '@/components/common';
import { LineChart } from '@/components/charts';
import { mockRooms, mockElderly, mockAlerts, mockVitalSigns, mockHeartRateTrend, mockBreathTrend } from '@/data/mock';
import type { Room } from '@/types';

interface RoomDetailProps {
  roomId?: string;
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function RoomDetail({ roomId, onNavigate }: RoomDetailProps) {
  const room = mockRooms.find(r => r.id === roomId) || mockRooms[0];
  const elderlyList = room.elderlyIds.map(id => mockElderly.find(e => e.id === id)).filter(Boolean);
  const roomAlerts = mockAlerts.filter(a => a.roomId === room.id);

  const getStatusLabel = (status: Room['status']) => {
    const map: Record<string, string> = {
      normal: '正常',
      low: '低风险',
      medium: '预警',
      high: '高危',
      critical: '极高危',
      offline: '离线',
      empty: '空房',
    };
    return map[status] || status;
  };

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = { single: '单人间', double: '双人间', multi: '多人间' };
    return map[type] || type;
  };

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigate?.('rooms')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">返回房间列表</span>
        </button>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">{room.roomNumber}室</h2>
          <RiskIndicator level={room.status === 'empty' || room.status === 'offline' ? 'normal' : room.status} showLabel />
          <span className="text-sm text-gray-500">{getTypeLabel(room.type)}</span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3 space-y-4">
          <Panel title="房间信息" icon={<DoorOpen className="w-4 h-4" />}>
            <div className="p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">楼栋</span>
                <span className="text-white">1号楼</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">楼层</span>
                <span className="text-white">{room.floorId === 'F1' ? '1层' : '2层'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">房间类型</span>
                <span className="text-white">{getTypeLabel(room.type)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">床位容量</span>
                <span className="text-white">{room.capacity}床</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">已入住</span>
                <span className="text-cyan-400 font-mono-num">{room.occupiedCount}人</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">雷达检测</span>
                <span className="text-cyan-400 font-mono-num">{room.detectedCount}人</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">房间状态</span>
                <span className="text-white">{getStatusLabel(room.status)}</span>
              </div>
              {room.lastAlertTime && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">最近告警</span>
                  <span className="text-red-400 text-xs">{room.lastAlertTime}</span>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="设备状态" icon={<Radio className="w-4 h-4" />} glowColor="cyan">
            <div className="p-4 space-y-3">
              {room.devices.radar && (
                <div className="p-3 rounded-lg bg-slate-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Radio className={`w-4 h-4 ${room.devices.radar.status === 'online' ? 'text-cyan-400' : 'text-red-400'}`} />
                      <span className="text-sm text-white">毫米波雷达</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${room.devices.radar.status === 'online' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {room.devices.radar.status === 'online' ? '在线' : '离线'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {room.devices.radar.signalStrength && (
                      <div className="flex items-center gap-1">
                        <Signal className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-400">信号 {room.devices.radar.signalStrength}%</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-500" />
                      <span className="text-gray-400">{room.devices.radar.firmwareVersion}</span>
                    </div>
                  </div>
                </div>
              )}

              {room.devices.camera && (
                <div className="p-3 rounded-lg bg-slate-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Video className={`w-4 h-4 ${room.devices.camera.status === 'online' ? 'text-purple-400' : 'text-red-400'}`} />
                      <span className="text-sm text-white">摄像头</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${room.devices.camera.status === 'online' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {room.devices.camera.status === 'online' ? '在线' : '离线'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">固件 {room.devices.camera.firmwareVersion}</div>
                </div>
              )}

              {room.devices.bracelets.map((bracelet, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Watch className={`w-4 h-4 ${bracelet.status === 'online' ? 'text-blue-400' : bracelet.status === 'low_battery' ? 'text-yellow-400' : 'text-red-400'}`} />
                      <span className="text-sm text-white">{bracelet.name}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      bracelet.status === 'online' ? 'bg-green-500/20 text-green-400' :
                      bracelet.status === 'low_battery' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {bracelet.status === 'online' ? '在线' : bracelet.status === 'low_battery' ? '低电量' : '离线'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {bracelet.batteryLevel !== undefined && (
                      <div className="flex items-center gap-1">
                        <Battery className={`w-3 h-3 ${bracelet.batteryLevel < 20 ? 'text-red-400' : 'text-green-400'}`} />
                        <span className={bracelet.batteryLevel < 20 ? 'text-red-400' : 'text-gray-400'}>{bracelet.batteryLevel}%</span>
                      </div>
                    )}
                    {bracelet.signalStrength && (
                      <div className="flex items-center gap-1">
                        <Wifi className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-400">{bracelet.signalStrength}%</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="col-span-6 space-y-4">
          <Panel title="入住老人" icon={<Users className="w-4 h-4" />} glowColor="cyan">
            <div className="p-4 space-y-3">
              {elderlyList.length > 0 ? elderlyList.map(elderly => {
                const vitals = mockVitalSigns[elderly!.id];
                return (
                  <motion.div
                    key={elderly!.id}
                    onClick={() => onNavigate?.('elderly-detail', { elderlyId: elderly!.id })}
                    className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:border-cyan-500/30 transition-colors"
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center">
                          <span className="text-lg text-cyan-400">{elderly!.name[0]}</span>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-white">{elderly!.name}</div>
                          <div className="text-sm text-gray-500">{elderly!.age}岁 · {elderly!.gender === 'male' ? '男' : '女'} · 护理{elderly!.careLevel}级</div>
                        </div>
                      </div>
                      <RiskIndicator level={elderly!.riskLevel} showLabel />
                    </div>

                    {vitals && (
                      <div className="mt-3 grid grid-cols-4 gap-3">
                        <div className="text-center p-2 rounded-lg bg-slate-900/50">
                          <div className="flex items-center justify-center gap-1">
                            <Heart className={`w-3 h-3 ${vitals.heartRateStatus === 'high' ? 'text-red-400' : 'text-green-400'}`} />
                            <span className={`text-lg font-mono-num ${vitals.heartRateStatus === 'high' ? 'text-red-400' : 'text-white'}`}>{vitals.heartRate}</span>
                          </div>
                          <div className="text-xs text-gray-500">心率 bpm</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-slate-900/50">
                          <div className="flex items-center justify-center gap-1">
                            <Wind className={`w-3 h-3 ${vitals.breathStatus !== 'normal' ? 'text-yellow-400' : 'text-green-400'}`} />
                            <span className={`text-lg font-mono-num ${vitals.breathStatus !== 'normal' ? 'text-yellow-400' : 'text-white'}`}>{vitals.breathRate}</span>
                          </div>
                          <div className="text-xs text-gray-500">呼吸 次/分</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-slate-900/50">
                          <div className="flex items-center justify-center gap-1">
                            <Activity className={`w-3 h-3 ${vitals.heartbeatRhythm !== 'normal' ? 'text-orange-400' : 'text-green-400'}`} />
                            <span className={`text-sm ${vitals.heartbeatRhythm !== 'normal' ? 'text-orange-400' : 'text-green-400'}`}>
                              {vitals.heartbeatRhythm === 'normal' ? '正常' : '异常'}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">心跳节律</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-slate-900/50">
                          <div className="text-lg font-mono-num text-white">{vitals.bodyMovement}</div>
                          <div className="text-xs text-gray-500">体动指数</div>
                        </div>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1">
                      {elderly!.medicalHistory.map((d, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 text-xs">{d}</span>
                      ))}
                    </div>
                  </motion.div>
                );
              }) : (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                  <Bed className="w-10 h-10 mb-2 opacity-30" />
                  <p>暂无入住老人</p>
                </div>
              )}
            </div>
          </Panel>

          <div className="grid grid-cols-2 gap-4">
            <Panel title="心率趋势" icon={<Heart className="w-4 h-4" />} glowColor="red">
              <LineChart data={mockHeartRateTrend} height={150} color="#ef4444" />
            </Panel>
            <Panel title="呼吸趋势" icon={<Wind className="w-4 h-4" />} glowColor="cyan">
              <LineChart data={mockBreathTrend} height={150} color="#06b6d4" />
            </Panel>
          </div>
        </div>

        <div className="col-span-3 space-y-4">
          <Panel title="告警记录" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
            <div className="p-4 space-y-2">
              {roomAlerts.length > 0 ? roomAlerts.map(alert => (
                <div key={alert.id} className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center justify-between mb-1">
                    <AlertBadge type={alert.type} level={alert.level} />
                    <span className="text-xs text-gray-500">{alert.timestamp.split(' ')[1]}</span>
                  </div>
                  <div className="text-sm text-gray-300">{alert.message}</div>
                  <div className="mt-1 flex items-center justify-between">
                    <AlertBadge status={alert.status} />
                    {alert.handledBy && <span className="text-xs text-gray-500">处理人: {alert.handledBy}</span>}
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-6 text-gray-500">
                  <AlertTriangle className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-sm">暂无告警记录</p>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="实时波形" icon={<Activity className="w-4 h-4" />} glowColor="cyan">
            <div className="p-4 space-y-4">
              <div>
                <div className="text-xs text-gray-500 mb-2">心率波形</div>
                <div className="flex items-center justify-center">
                  <WaveChart width={280} height={80} color="#ef4444" />
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-2">呼吸波形</div>
                <div className="flex items-center justify-center">
                  <WaveChart width={280} height={80} color="#06b6d4" amplitude={15} frequency={0.01} />
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="快捷操作" icon={<Building2 className="w-4 h-4" />}>
            <div className="p-4 space-y-2">
              <button
                onClick={() => onNavigate?.('video', { roomId: room.id })}
                className="w-full flex items-center gap-2 p-3 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-colors text-sm"
              >
                <Video className="w-4 h-4" />
                查看视频监控
              </button>
              <button
                onClick={() => onNavigate?.('alerts')}
                className="w-full flex items-center gap-2 p-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                查看全部告警
              </button>
              {elderlyList.map(elderly => (
                <button
                  key={elderly!.id}
                  onClick={() => onNavigate?.('elderly-detail', { elderlyId: elderly!.id })}
                  className="w-full flex items-center gap-2 p-3 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm"
                >
                  <Users className="w-4 h-4" />
                  {elderly!.name} 详情
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
