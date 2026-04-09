import { motion } from 'framer-motion';
import { 
  Video, 
  Grid3X3, 
  Grid2X2, 
  Maximize2, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  Volume2,
  Calendar,
  Clock,
  AlertTriangle,
  Bookmark,
  Download
} from 'lucide-react';
import { Panel, AlertBadge } from '@/components/common';
import { mockAlerts, mockRooms } from '@/data/mock';
import { useState } from 'react';

interface VideoProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function VideoCenter({ onNavigate }: VideoProps) {
  const [layout, setLayout] = useState<1 | 4 | 9>(4);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2024-01-15');
  const [isMuted, setIsMuted] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(35);

  // Mock camera data
  const cameras = mockRooms
    .filter(r => r.devices.camera)
    .map(r => ({
      id: r.devices.camera!.id,
      name: `摄像头-${r.roomNumber}`,
      roomId: r.id,
      roomNumber: r.roomNumber,
      status: r.devices.camera!.status,
      hasAlert: r.hasFall || r.hasAbnormalVital,
    }));

  const activeAlerts = mockAlerts.filter(a => a.status === 'pending');

  return (
    <div className="h-full overflow-auto p-4">
      <div className="grid grid-cols-12 gap-4 h-full">
        {/* Left Sidebar - Camera List */}
        <div className="col-span-2 space-y-4">
          <Panel title="摄像头列表" icon={<Video className="w-4 h-4" />}>
            <div className="space-y-2">
              {cameras.map(camera => (
                <motion.div
                  key={camera.id}
                  onClick={() => setSelectedCamera(camera.id)}
                  className={`
                    p-3 rounded-lg cursor-pointer transition-all
                    ${selectedCamera === camera.id
                      ? 'bg-cyan-500/20 border border-cyan-500/30'
                      : 'bg-slate-800/50 hover:bg-slate-700/50'
                    }
                  `}
                  whileHover={{ x: 2 }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white">{camera.roomNumber}室</span>
                    <span className={`w-2 h-2 rounded-full ${camera.status === 'online' ? 'bg-green-400' : 'bg-red-400'}`} />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{camera.name}</div>
                  {camera.hasAlert && (
                    <div className="mt-2">
                      <AlertBadge type="fall" level="critical" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </Panel>

          {/* Active Alerts */}
          <Panel title="当前告警" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
            <div className="space-y-2">
              {activeAlerts.slice(0, 3).map(alert => (
                <div 
                  key={alert.id}
                  onClick={() => {
                    const room = mockRooms.find(r => r.id === alert.roomId);
                    if (room?.devices.camera) {
                      setSelectedCamera(room.devices.camera.id);
                    }
                  }}
                  className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 cursor-pointer hover:bg-red-500/20 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white">{alert.roomNumber}室</span>
                    <AlertBadge type={alert.type} level={alert.level} />
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{alert.timestamp.split(' ')[1]}</div>
                </div>
              ))}
              {activeAlerts.length === 0 && (
                <div className="text-center py-4 text-gray-500 text-sm">暂无活跃告警</div>
              )}
            </div>
          </Panel>
        </div>

        {/* Center - Video Grid */}
        <div className="col-span-8">
          <Panel 
            title="视频监控中心"
            icon={<Video className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLayout(1)}
                  className={`p-2 rounded-lg transition-colors ${layout === 1 ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'}`}
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayout(4)}
                  className={`p-2 rounded-lg transition-colors ${layout === 4 ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'}`}
                >
                  <Grid2X2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayout(9)}
                  className={`p-2 rounded-lg transition-colors ${layout === 9 ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
              </div>
            }
            className="h-full"
          >
            {/* Video Grid */}
            <div className={`
              grid gap-2 p-4
              ${layout === 1 ? 'grid-cols-1' : layout === 4 ? 'grid-cols-2' : 'grid-cols-3'}
            `}>
              {cameras.slice(0, layout).map((camera) => (
                <motion.div
                  key={camera.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => setSelectedCamera(camera.id)}
                  className={`
                    relative aspect-video bg-slate-900 rounded-lg overflow-hidden cursor-pointer
                    ${selectedCamera === camera.id ? 'ring-2 ring-cyan-500' : ''}
                  `}
                >
                  {/* Video placeholder */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Video className="w-8 h-8 text-gray-600" />
                  </div>
                  
                  {/* Overlay info */}
                  <div className="absolute top-2 left-2 flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-black/50 text-xs text-white">
                      {camera.roomNumber}室
                    </span>
                    {camera.hasAlert && (
                      <span className="px-2 py-1 rounded bg-red-500/80 text-xs text-white animate-pulse">
                        告警中
                      </span>
                    )}
                  </div>
                  
                  {/* Status indicator */}
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${camera.status === 'online' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                    <span className="text-xs text-gray-400">{camera.status === 'online' ? 'LIVE' : 'OFFLINE'}</span>
                  </div>
                  
                  {/* Bottom info bar */}
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-300">{camera.name}</span>
                      <span className="text-gray-400">{new Date().toLocaleTimeString('zh-CN')}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Playback Controls */}
            <div className="px-4 pb-4">
              <div className="flex items-center gap-4 p-3 rounded-lg bg-slate-800/50">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                
                <button className="p-2 rounded-lg hover:bg-slate-700/50 text-gray-400" onClick={() => setPlaybackProgress(Math.max(0, playbackProgress - 5))}>
                  <SkipBack className="w-4 h-4" />
                </button>
                
                <button className="p-2 rounded-lg hover:bg-slate-700/50 text-gray-400" onClick={() => setPlaybackProgress(Math.min(100, playbackProgress + 5))}>
                  <SkipForward className="w-4 h-4" />
                </button>
                
                {/* Progress bar */}
                <div className="flex-1 h-1 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-cyan-400 rounded-full"
                    style={{ width: `${playbackProgress}%` }}
                  />
                </div>
                
                <span className="text-xs text-gray-400 font-mono-num">14:32:15 / 24:00:00</span>
                
                <button className="p-2 rounded-lg hover:bg-slate-700/50 text-gray-400" onClick={() => setIsMuted(!isMuted)}>
                  {isMuted ? <Volume2 className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </Panel>
        </div>

        {/* Right Sidebar - Timeline & Controls */}
        <div className="col-span-2 space-y-4">
          {/* Date Selection */}
          <Panel title="日期选择" icon={<Calendar className="w-4 h-4" />}>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white focus:outline-none focus:border-cyan-500/50"
            />
          </Panel>

          {/* Event Timeline */}
          <Panel title="事件时间轴" icon={<Clock className="w-4 h-4" />}>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {mockAlerts.map((alert) => (
                <div 
                  key={alert.id}
                  className="p-2 rounded-lg bg-slate-800/30 cursor-pointer hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-cyan-400 font-mono-num">{alert.timestamp.split(' ')[1]}</span>
                    <AlertBadge type={alert.type} level={alert.level} />
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{alert.roomNumber}室</div>
                </div>
              ))}
            </div>
          </Panel>

          {/* Quick Actions */}
          <Panel title="快捷操作" icon={<Bookmark className="w-4 h-4" />}>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-2 p-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors" onClick={() => alert('已标记当前帧为关键帧')}>
                <Bookmark className="w-4 h-4" />
                <span className="text-sm">标记关键帧</span>
              </button>
              <button className="w-full flex items-center gap-2 p-2 rounded-lg bg-slate-800/50 text-gray-400 hover:bg-slate-700/50 transition-colors" onClick={() => alert('录像下载已开始')}>
                <Download className="w-4 h-4" />
                <span className="text-sm">下载录像</span>
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
