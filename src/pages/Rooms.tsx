import { motion } from 'framer-motion';
import { 
  Building2, 
  Filter, 
  Search, 
  Users, 
  AlertTriangle, 
  Radio,
  Video,
  Watch,
  ChevronRight,
  MapPin
} from 'lucide-react';
import { Panel, RiskIndicator, AlertBadge } from '@/components/common';
import { mockBuildings, mockRooms, mockElderly, mockAlerts } from '@/data/mock';
import { useState } from 'react';
import type { Room, RiskLevel } from '@/types';

interface RoomsProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function Rooms({ onNavigate }: RoomsProps) {
  const [selectedBuilding, setSelectedBuilding] = useState('B1');
  const [selectedFloor, setSelectedFloor] = useState('F1');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [filterStatus, setFilterStatus] = useState<RiskLevel | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRooms = mockRooms.filter(room => {
    if (room.buildingId !== selectedBuilding) return false;
    if (room.floorId !== selectedFloor) return false;
    if (filterStatus !== 'all' && room.status !== filterStatus) return false;
    if (searchQuery && !room.roomNumber.includes(searchQuery)) return false;
    return true;
  });

  const currentBuilding = mockBuildings.find(b => b.id === selectedBuilding);
  const currentFloor = currentBuilding?.floors.find(f => f.id === selectedFloor);

  const getRoomColor = (status: RiskLevel | 'offline' | 'empty') => {
    switch (status) {
      case 'normal': return 'border-green-500/50 bg-green-500/10';
      case 'low': return 'border-blue-500/50 bg-blue-500/10';
      case 'medium': return 'border-yellow-500/50 bg-yellow-500/10';
      case 'high': return 'border-orange-500/50 bg-orange-500/10';
      case 'critical': return 'border-red-500/50 bg-red-500/10';
      case 'offline': return 'border-gray-500/50 bg-gray-500/10';
      case 'empty': return 'border-gray-700/50 bg-gray-800/30';
      default: return 'border-gray-700/50 bg-gray-800/30';
    }
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="grid grid-cols-12 gap-4 h-full">
        {/* Left Sidebar - Building/Floor Tree */}
        <div className="col-span-2 space-y-4">
          <Panel title="楼栋楼层" icon={<Building2 className="w-4 h-4" />}>
            <div className="space-y-2">
              {mockBuildings.map(building => (
                <div key={building.id}>
                  <button
                    onClick={() => setSelectedBuilding(building.id)}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${
                      selectedBuilding === building.id
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        : 'text-gray-400 hover:bg-slate-800/50'
                    }`}
                  >
                    <span>{building.name}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  {selectedBuilding === building.id && (
                    <div className="ml-4 mt-1 space-y-1">
                      {building.floors.map(floor => (
                        <button
                          key={floor.id}
                          onClick={() => setSelectedFloor(floor.id)}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                            selectedFloor === floor.id
                              ? 'bg-cyan-500/10 text-cyan-400'
                              : 'text-gray-500 hover:bg-slate-800/30'
                          }`}
                        >
                          <span>{floor.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-600">{floor.roomCount}间</span>
                            {floor.alertCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 text-xs">
                                {floor.alertCount}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Panel>

          {/* Filter */}
          <Panel title="状态筛选" icon={<Filter className="w-4 h-4" />}>
            <div className="space-y-1">
              {[
                { id: 'all', label: '全部' },
                { id: 'normal', label: '正常', color: 'text-green-400' },
                { id: 'medium', label: '预警', color: 'text-yellow-400' },
                { id: 'high', label: '高危', color: 'text-orange-400' },
                { id: 'critical', label: '极高危', color: 'text-red-400' },
                { id: 'empty', label: '空房', color: 'text-gray-400' },
              ].map(status => (
                <button
                  key={status.id}
                  onClick={() => setFilterStatus(status.id as RiskLevel | 'all')}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${
                    filterStatus === status.id
                      ? 'bg-slate-700/50 text-white'
                      : 'text-gray-400 hover:bg-slate-800/50'
                  }`}
                >
                  <span className={status.color}>{status.label}</span>
                  <span className="text-gray-600 text-xs">
                    {mockRooms.filter(r => r.status === status.id).length}间
                  </span>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        {/* Center - Room Map */}
        <div className="col-span-7">
          <Panel 
            title={`${currentBuilding?.name} ${currentFloor?.name} - 房间态势图`}
            icon={<MapPin className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    placeholder="搜索房间号"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>
            }
            className="h-full"
          >
            <div className="grid grid-cols-4 gap-3 p-4">
              {filteredRooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => {
                    setSelectedRoom(room);
                    onNavigate?.('room-detail', { roomId: room.id });
                  }}
                  className={`
                    relative p-4 rounded-xl border-2 cursor-pointer
                    transition-all duration-200 hover:scale-105
                    ${getRoomColor(room.status)}
                  `}
                >
                  {/* Room number */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-bold text-white">{room.roomNumber}</span>
                    <RiskIndicator level={room.status === 'empty' || room.status === 'offline' ? 'normal' : room.status} size="sm" />
                  </div>

                  {/* Room info */}
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">入住</span>
                      <span className="text-white font-mono-num">{room.occupiedCount}/{room.capacity}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">检测</span>
                      <span className="text-cyan-400 font-mono-num">{room.detectedCount}人</span>
                    </div>
                  </div>

                  {/* Device indicators */}
                  <div className="mt-3 flex items-center gap-2">
                    {room.devices.radar && (
                      <Radio className={`w-3 h-3 ${room.devices.radar.status === 'online' ? 'text-green-400' : 'text-red-400'}`} />
                    )}
                    {room.devices.camera && (
                      <Video className={`w-3 h-3 ${room.devices.camera.status === 'online' ? 'text-green-400' : 'text-red-400'}`} />
                    )}
                    {room.devices.bracelets.map((b, i) => (
                      <Watch key={i} className={`w-3 h-3 ${b.status === 'online' ? 'text-green-400' : 'text-red-400'}`} />
                    ))}
                  </div>

                  {/* Alert badges */}
                  {room.hasFall && (
                    <div className="absolute -top-2 -right-2">
                      <AlertBadge type="fall" level="critical" />
                    </div>
                  )}
                  {room.hasAbnormalVital && (
                    <div className="absolute -top-2 -right-2">
                      <AlertBadge type="heart_rate_high" level="high" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 p-4 border-t border-slate-700/50">
              {[
                { label: '正常', color: 'bg-green-500', border: 'border-green-500/50' },
                { label: '预警', color: 'bg-yellow-500', border: 'border-yellow-500/50' },
                { label: '高危', color: 'bg-orange-500', border: 'border-orange-500/50' },
                { label: '极高危', color: 'bg-red-500', border: 'border-red-500/50' },
                { label: '空房', color: 'bg-gray-500', border: 'border-gray-500/50' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded ${item.color}`} />
                  <span className="text-xs text-gray-400">{item.label}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Right - Room Detail Preview */}
        <div className="col-span-3">
          <Panel 
            title="房间详情速览" 
            icon={<Users className="w-4 h-4" />}
            className="h-full"
          >
            {selectedRoom ? (
              <div className="space-y-4">
                {/* Room header */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                  <div>
                    <div className="text-lg font-bold text-white">{selectedRoom.roomNumber}室</div>
                    <div className="text-xs text-gray-500">
                      {selectedRoom.type === 'single' ? '单人间' : selectedRoom.type === 'double' ? '双人间' : '多人间'}
                    </div>
                  </div>
                  <RiskIndicator level={selectedRoom.status === 'empty' || selectedRoom.status === 'offline' ? 'normal' : selectedRoom.status} showLabel />
                </div>

                {/* Occupants */}
                <div>
                  <div className="text-sm font-medium text-gray-400 mb-2">入住老人</div>
                  <div className="space-y-2">
                    {selectedRoom.elderlyIds.map(elderlyId => {
                      const elderly = mockElderly.find(e => e.id === elderlyId);
                      if (!elderly) return null;
                      return (
                        <motion.div
                          key={elderly.id}
                          onClick={() => onNavigate?.('elderly-detail', { elderlyId: elderly.id })}
                          className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30 cursor-pointer hover:bg-slate-700/50 transition-colors"
                          whileHover={{ x: 2 }}
                        >
                          <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
                            <span className="text-sm text-cyan-400">{elderly.name[0]}</span>
                          </div>
                          <div className="flex-1">
                            <div className="text-sm text-white">{elderly.name}</div>
                            <div className="text-xs text-gray-500">{elderly.age}岁</div>
                          </div>
                          <RiskIndicator level={elderly.riskLevel} size="sm" />
                        </motion.div>
                      );
                    })}
                    {selectedRoom.elderlyIds.length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-sm">暂无入住老人</div>
                    )}
                  </div>
                </div>

                {/* Devices */}
                <div>
                  <div className="text-sm font-medium text-gray-400 mb-2">设备状态</div>
                  <div className="space-y-2">
                    {selectedRoom.devices.radar && (
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/30">
                        <div className="flex items-center gap-2">
                          <Radio className="w-4 h-4 text-cyan-400" />
                          <span className="text-sm text-gray-300">毫米波雷达</span>
                        </div>
                        <span className={`text-xs ${selectedRoom.devices.radar.status === 'online' ? 'text-green-400' : 'text-red-400'}`}>
                          {selectedRoom.devices.radar.status === 'online' ? '在线' : '离线'}
                        </span>
                      </div>
                    )}
                    {selectedRoom.devices.camera && (
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/30">
                        <div className="flex items-center gap-2">
                          <Video className="w-4 h-4 text-cyan-400" />
                          <span className="text-sm text-gray-300">摄像头</span>
                        </div>
                        <span className={`text-xs ${selectedRoom.devices.camera.status === 'online' ? 'text-green-400' : 'text-red-400'}`}>
                          {selectedRoom.devices.camera.status === 'online' ? '在线' : '离线'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent alerts */}
                <div>
                  <div className="text-sm font-medium text-gray-400 mb-2">近期告警</div>
                  <div className="space-y-2">
                    {mockAlerts
                      .filter(a => a.roomId === selectedRoom.id)
                      .slice(0, 3)
                      .map(alert => (
                        <div key={alert.id} className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                          <div className="flex items-center justify-between">
                            <AlertBadge type={alert.type} level={alert.level} />
                            <span className="text-xs text-gray-500">{alert.timestamp.split(' ')[1]}</span>
                          </div>
                          <div className="mt-1 text-xs text-gray-400">{alert.message}</div>
                        </div>
                      ))}
                    {mockAlerts.filter(a => a.roomId === selectedRoom.id).length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-sm">暂无告警</div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <Building2 className="w-12 h-12 mb-4 opacity-30" />
                <p>点击房间查看详情</p>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
