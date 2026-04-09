import { motion } from 'framer-motion';
import { 
  Watch, 
  Radio, 
  Video, 
  Battery, 
  Wifi, 
  RefreshCw,
  TrendingUp,
  XCircle
} from 'lucide-react';
import { Panel } from '@/components/common';
import { BarChart, LineChart } from '@/components/charts';
import { mockRooms, mockDeviceStats } from '@/data/mock';
import { useState } from 'react';

interface DevicesProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function DevicesCenter({ onNavigate }: DevicesProps) {
  const [selectedType, setSelectedType] = useState<'all' | 'radar' | 'bracelet' | 'camera'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'online' | 'offline' | 'low_battery'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Collect all devices
  const allDevices = [
    ...mockRooms.filter(r => r.devices.radar).map(r => ({
      ...r.devices.radar!,
      roomNumber: r.roomNumber,
    })),
    ...mockRooms.filter(r => r.devices.camera).map(r => ({
      ...r.devices.camera!,
      roomNumber: r.roomNumber,
    })),
    ...mockRooms.flatMap(r => r.devices.bracelets.map(b => ({
      ...b,
      roomNumber: r.roomNumber,
    }))),
  ];

  const filteredDevices = allDevices.filter(device => {
    if (selectedType !== 'all' && device.type !== selectedType) return false;
    if (selectedStatus !== 'all' && device.status !== selectedStatus) return false;
    return true;
  });

  // Device stats
  const deviceTypeStats = [
    { name: '雷达', value: allDevices.filter(d => d.type === 'radar').length, color: '#06b6d4' },
    { name: '手环', value: allDevices.filter(d => d.type === 'bracelet').length, color: '#3b82f6' },
    { name: '摄像头', value: allDevices.filter(d => d.type === 'camera').length, color: '#8b5cf6' },
  ];

  const deviceStatusStats = [
    { name: '在线', value: allDevices.filter(d => d.status === 'online').length, color: '#22c55e' },
    { name: '离线', value: allDevices.filter(d => d.status === 'offline').length, color: '#ef4444' },
    { name: '低电量', value: allDevices.filter(d => d.status === 'low_battery').length, color: '#eab308' },
  ];

  // Online rate trend
  const onlineRateTrend = [
    { label: '周一', value: 92, timestamp: '周一' },
    { label: '周二', value: 94, timestamp: '周二' },
    { label: '周三', value: 91, timestamp: '周三' },
    { label: '周四', value: 95, timestamp: '周四' },
    { label: '周五', value: 93, timestamp: '周五' },
    { label: '周六', value: 96, timestamp: '周六' },
    { label: '周日', value: 94, timestamp: '周日' },
  ];

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'radar': return <Radio className="w-5 h-5" />;
      case 'bracelet': return <Watch className="w-5 h-5" />;
      case 'camera': return <Video className="w-5 h-5" />;
      default: return <Watch className="w-5 h-5" />;
    }
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-6 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Radio className="w-5 h-5 text-cyan-400" />
              <span className="text-sm text-gray-400">雷达在线率</span>
            </div>
            <div className="text-3xl font-bold text-cyan-400 font-mono-num">{mockDeviceStats.radarOnlineRate}%</div>
            <div className="text-xs text-gray-500">
              {allDevices.filter(d => d.type === 'radar' && d.status === 'online').length}/
              {allDevices.filter(d => d.type === 'radar').length} 在线
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Watch className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-gray-400">手环在线率</span>
            </div>
            <div className="text-3xl font-bold text-blue-400 font-mono-num">{mockDeviceStats.braceletOnlineRate}%</div>
            <div className="text-xs text-gray-500">
              {allDevices.filter(d => d.type === 'bracelet' && d.status === 'online').length}/
              {allDevices.filter(d => d.type === 'bracelet').length} 在线
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Video className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-gray-400">摄像头在线率</span>
            </div>
            <div className="text-3xl font-bold text-purple-400 font-mono-num">{mockDeviceStats.cameraOnlineRate}%</div>
            <div className="text-xs text-gray-500">
              {allDevices.filter(d => d.type === 'camera' && d.status === 'online').length}/
              {allDevices.filter(d => d.type === 'camera').length} 在线
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Battery className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-gray-400">低电量设备</span>
            </div>
            <div className="text-3xl font-bold text-yellow-400 font-mono-num">{mockDeviceStats.lowBatteryCount}</div>
            <div className="text-xs text-gray-500">需充电</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-red-500/10 border border-red-500/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="text-sm text-gray-400">离线房间</span>
            </div>
            <div className="text-3xl font-bold text-red-400 font-mono-num">{mockDeviceStats.offlineRooms}</div>
            <div className="text-xs text-gray-500">需检修</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-sm text-gray-400">数据延迟</span>
            </div>
            <div className="text-3xl font-bold text-white font-mono-num">{mockDeviceStats.dataDelayCount}</div>
            <div className="text-xs text-gray-500">设备</div>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-12 gap-4">
          {/* Left - Charts */}
          <div className="col-span-4 space-y-4">
            <Panel title="设备类型分布" icon={<Watch className="w-4 h-4" />}>
              <BarChart data={deviceTypeStats} height={150} barSize={40} />
            </Panel>

            <Panel title="设备状态分布" icon={<RefreshCw className="w-4 h-4" />}>
              <BarChart data={deviceStatusStats} height={150} barSize={40} />
            </Panel>

            <Panel title="在线率趋势 (7天)" icon={<TrendingUp className="w-4 h-4" />}>
              <LineChart data={onlineRateTrend} height={120} color="#22c55e" />
            </Panel>
          </div>

          {/* Center - Device List */}
          <div className="col-span-8">
            <Panel 
              title={`设备列表 (${filteredDevices.length})`}
              icon={<Watch className="w-4 h-4" />}
              action={
                <div className="flex items-center gap-2">
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value as typeof selectedType)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none"
                  >
                    <option value="all">全部类型</option>
                    <option value="radar">雷达</option>
                    <option value="bracelet">手环</option>
                    <option value="camera">摄像头</option>
                  </select>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as typeof selectedStatus)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none"
                  >
                    <option value="all">全部状态</option>
                    <option value="online">在线</option>
                    <option value="offline">离线</option>
                    <option value="low_battery">低电量</option>
                  </select>
                  <button
                    onClick={() => {
                      setIsRefreshing(true);
                      setTimeout(() => setIsRefreshing(false), 1000);
                    }}
                    className={`p-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              }
              className="h-full"
            >
              <div className="grid grid-cols-3 gap-3 p-4">
                {filteredDevices.map((device, index) => (
                  <motion.div
                    key={device.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-cyan-500/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          device.type === 'radar' ? 'bg-cyan-500/20 text-cyan-400' :
                          device.type === 'bracelet' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-purple-500/20 text-purple-400'
                        }`}>
                          {getDeviceIcon(device.type)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">{device.name}</div>
                          <div className="text-xs text-gray-500">{device.roomNumber}室</div>
                        </div>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${
                        device.status === 'online' ? 'bg-green-400' :
                        device.status === 'offline' ? 'bg-red-400' :
                        'bg-yellow-400'
                      }`} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Wifi className="w-3 h-3 text-gray-500" />
                        <span className={device.status === 'online' ? 'text-green-400' : 'text-red-400'}>
                          {device.status === 'online' ? '在线' : device.status === 'offline' ? '离线' : '低电量'}
                        </span>
                      </div>
                      {device.batteryLevel !== undefined && (
                        <div className="flex items-center gap-1">
                          <Battery className="w-3 h-3 text-gray-500" />
                          <span className={device.batteryLevel < 20 ? 'text-red-400' : 'text-green-400'}>
                            {device.batteryLevel}%
                          </span>
                        </div>
                      )}
                      {device.signalStrength !== undefined && (
                        <div className="flex items-center gap-1">
                          <Wifi className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-400">{device.signalStrength}%</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <span className="text-gray-500">固件</span>
                        <span className="text-gray-400">{device.firmwareVersion}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button className="flex-1 py-1.5 rounded-lg bg-slate-700/50 text-xs text-gray-400 hover:text-white hover:bg-slate-600/50 transition-colors" onClick={(e) => { e.stopPropagation(); alert('设备重启指令已发送'); }}>
                        重启
                      </button>
                      <button className="flex-1 py-1.5 rounded-lg bg-slate-700/50 text-xs text-gray-400 hover:text-white hover:bg-slate-600/50 transition-colors" onClick={(e) => { e.stopPropagation(); alert('设备配置页面开发中'); }}>
                        配置
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
