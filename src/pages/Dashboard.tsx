import { motion } from 'framer-motion';
import { 
  Users, 
  Activity, 
  Radio, 
  Watch, 
  AlertTriangle, 
  TrendingDown, 
  ShieldAlert, 
  CheckCircle2,
  Moon,
  DoorOpen,
  Building2,
  Heart,
  Wind,
  Activity as ActivityIcon,
  Stethoscope,
  Video,
  Cpu
} from 'lucide-react';
import { StatCard, Panel, AlertMarquee, RadarScan, RiskIndicator } from '@/components/common';
import { LineChart, PieChart, BarChart, RadarChart } from '@/components/charts';
import { 
  mockDashboardMetrics, 
  mockRiskDistribution, 
  mockDeviceStats,
  mockHeartRateTrend,
  mockBreathTrend,
  mockFallTrend,
  mockDiseaseRisks,
  mockAlerts,
  mockElderly,
  mockRooms
} from '@/data/mock';
import type { Alert } from '@/types';

interface DashboardProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  // Risk distribution data for pie chart
  const riskDistributionData = [
    { name: '正常', value: mockRiskDistribution.normal },
    { name: '低风险', value: mockRiskDistribution.low },
    { name: '中风险', value: mockRiskDistribution.medium },
    { name: '高风险', value: mockRiskDistribution.high },
    { name: '极高风险', value: mockRiskDistribution.critical },
  ];

  // Disease risk radar data
  const diseaseRadarData = mockDiseaseRisks.map(risk => ({
    subject: risk.name,
    value: (risk.highRiskCount / (risk.highRiskCount + risk.mediumRiskCount + risk.lowRiskCount)) * 100,
  }));

  // High risk elderly list
  const highRiskElderly = mockElderly
    .filter(e => e.riskLevel === 'high' || e.riskLevel === 'critical')
    .slice(0, 5);

  // Room status summary
  const roomStatusData = [
    { name: '正常', value: mockRooms.filter(r => r.status === 'normal').length, color: '#22c55e' },
    { name: '轻微异常', value: mockRooms.filter(r => r.status === 'low').length, color: '#3b82f6' },
    { name: '预警', value: mockRooms.filter(r => r.status === 'medium').length, color: '#eab308' },
    { name: '高危', value: mockRooms.filter(r => r.status === 'high' || r.status === 'critical').length, color: '#ef4444' },
    { name: '离线/空房', value: mockRooms.filter(r => r.status === 'offline' || r.status === 'empty').length, color: '#6b7280' },
  ];

  const handleAlertClick = (alert: Alert) => {
    onNavigate?.('alerts');
  };

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      {/* Top Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-10 gap-3"
      >
        <StatCard
          title="在院老人总数"
          value={mockDashboardMetrics.totalElderly}
          unit="人"
          icon={<Users className="w-5 h-5" />}
          status="normal"
          onClick={() => onNavigate?.('elderly-center')}
        />
        <StatCard
          title="在线监测人数"
          value={mockDashboardMetrics.onlineMonitoring}
          unit="人"
          icon={<Activity className="w-5 h-5" />}
          trend="up"
          trendValue="94.9%"
          status="normal"
          onClick={() => onNavigate?.('vitals-realtime')}
        />
        <StatCard
          title="雷达在线"
          value={`${mockDashboardMetrics.onlineRadar}/${mockDashboardMetrics.totalRadar}`}
          icon={<Radio className="w-5 h-5" />}
          status={mockDashboardMetrics.onlineRadar < mockDashboardMetrics.totalRadar ? 'warning' : 'normal'}
          onClick={() => onNavigate?.('devices')}
        />
        <StatCard
          title="手环在线"
          value={`${mockDashboardMetrics.onlineBracelet}/${mockDashboardMetrics.totalBracelet}`}
          icon={<Watch className="w-5 h-5" />}
          status={mockDashboardMetrics.onlineBracelet < mockDashboardMetrics.totalBracelet ? 'warning' : 'normal'}
          onClick={() => onNavigate?.('devices')}
        />
        <StatCard
          title="当前报警"
          value={mockDashboardMetrics.currentAlerts}
          unit="条"
          icon={<AlertTriangle className="w-5 h-5" />}
          status={mockDashboardMetrics.currentAlerts > 5 ? 'danger' : 'warning'}
          onClick={() => onNavigate?.('alerts')}
        />
        <StatCard
          title="今日跌倒报警"
          value={mockDashboardMetrics.todayFallAlerts}
          unit="次"
          icon={<TrendingDown className="w-5 h-5" />}
          status={mockDashboardMetrics.todayFallAlerts > 0 ? 'danger' : 'normal'}
          onClick={() => onNavigate?.('behavior')}
        />
        <StatCard
          title="今日高风险预警"
          value={mockDashboardMetrics.todayHighRiskAlerts}
          unit="次"
          icon={<ShieldAlert className="w-5 h-5" />}
          status={mockDashboardMetrics.todayHighRiskAlerts > 0 ? 'danger' : 'normal'}
          onClick={() => onNavigate?.('alerts')}
        />
        <StatCard
          title="今日已处置"
          value={mockDashboardMetrics.todayResolvedEvents}
          unit="次"
          icon={<CheckCircle2 className="w-5 h-5" />}
          trend="up"
          trendValue="+3"
          status="normal"
          onClick={() => onNavigate?.('tasks')}
        />
        <StatCard
          title="夜间重点监测"
          value={mockDashboardMetrics.nightMonitorCount}
          unit="人"
          icon={<Moon className="w-5 h-5" />}
          status="warning"
          onClick={() => onNavigate?.('elderly-center')}
        />
        <StatCard
          title="房间状态"
          value={`${mockDashboardMetrics.occupiedRooms}/${mockDashboardMetrics.occupiedRooms + mockDashboardMetrics.emptyRooms}`}
          icon={<DoorOpen className="w-5 h-5" />}
          status="normal"
          onClick={() => onNavigate?.('rooms')}
        />
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Left Column - 3 cols */}
        <div className="col-span-3 space-y-4">
          {/* Room Status */}
          <Panel 
            title="房间状态分布" 
            icon={<Building2 className="w-4 h-4" />}
            glowColor="cyan"
          >
            <BarChart data={roomStatusData} height={150} barSize={16} />
            <div className="grid grid-cols-2 gap-2 mt-3">
              {mockRooms.slice(0, 4).map(room => (
                <div 
                  key={room.id}
                  onClick={() => onNavigate?.('room-detail', { roomId: room.id })}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 cursor-pointer hover:bg-slate-700/50 transition-colors"
                >
                  <span className="text-xs text-gray-400">{room.roomNumber}</span>
                  <RiskIndicator level={room.status === 'empty' || room.status === 'offline' ? 'normal' : room.status} size="sm" />
                </div>
              ))}
            </div>
          </Panel>

          {/* Risk Distribution */}
          <Panel 
            title="老人风险分级" 
            icon={<ShieldAlert className="w-4 h-4" />}
            glowColor="orange"
          >
            <PieChart data={riskDistributionData} height={180} innerRadius={40} outerRadius={70} />
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">独居监测对象</span>
                <span className="text-cyan-400 font-mono-num">{mockRiskDistribution.aloneMonitor}人</span>
              </div>
            </div>
          </Panel>

          {/* Device Status */}
          <Panel 
            title="设备运行状态" 
            icon={<Cpu className="w-4 h-4" />}
            glowColor="green"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-cyan-400 font-mono-num">{mockDeviceStats.radarOnlineRate}%</div>
                <div className="text-xs text-gray-500">雷达在线率</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400 font-mono-num">{mockDeviceStats.braceletOnlineRate}%</div>
                <div className="text-xs text-gray-500">手环在线率</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">低电量设备</span>
                <span className="text-yellow-400 font-mono-num">{mockDeviceStats.lowBatteryCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">离线房间</span>
                <span className="text-red-400 font-mono-num">{mockDeviceStats.offlineRooms}</span>
              </div>
            </div>
          </Panel>
        </div>

        {/* Center Column - 6 cols */}
        <div className="col-span-6 space-y-4">
          {/* Radar Scan Visualization */}
          <Panel 
            title="实时监测雷达" 
            icon={<Radio className="w-4 h-4" />}
            className="h-80"
            glowColor="cyan"
          >
            <div className="flex items-center justify-center h-full">
              <div className="relative">
                <RadarScan size={280} />
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-center">
                  <div className="text-sm text-cyan-400">毫米波雷达监测中</div>
                  <div className="text-xs text-gray-500">检测范围: 8米 | 精度: 毫米级</div>
                </div>
              </div>
              <div className="absolute right-4 top-16 space-y-2">
                {mockRooms.slice(0, 3).map((room) => (
                  <div key={room.id} className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-gray-400">{room.roomNumber}</span>
                    <span className="text-cyan-400 font-mono-num">{room.detectedCount}人</span>
                  </div>
                ))}
              </div>
            </div>
          </Panel>

          {/* Vital Signs Overview */}
          <div className="grid grid-cols-3 gap-4">
            {/* Heart Rate */}
            <Panel 
              title="心率总览" 
              icon={<Heart className="w-4 h-4" />}
              glowColor="red"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-2xl font-bold text-white font-mono-num">78</div>
                  <div className="text-xs text-gray-500">全院平均 bpm</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-mono-num text-red-400">5</div>
                  <div className="text-xs text-gray-500">异常人数</div>
                </div>
              </div>
              <LineChart data={mockHeartRateTrend} height={80} color="#ef4444" />
            </Panel>

            {/* Heartbeat */}
            <Panel 
              title="心跳节律" 
              icon={<ActivityIcon className="w-4 h-4" />}
              glowColor="orange"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-2xl font-bold text-white font-mono-num">142</div>
                  <div className="text-xs text-gray-500">节律正常</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-mono-num text-orange-400">6</div>
                  <div className="text-xs text-gray-500">异常预警</div>
                </div>
              </div>
              <div className="h-20 flex items-center justify-center">
                <div className="flex items-end gap-1 h-16">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-orange-400/60 rounded-t"
                      style={{ 
                        height: `${Math.random() * 80 + 20}%`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </Panel>

            {/* Breath */}
            <Panel 
              title="呼吸监测" 
              icon={<Wind className="w-4 h-4" />}
              glowColor="cyan"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-2xl font-bold text-white font-mono-num">17</div>
                  <div className="text-xs text-gray-500">平均次/分</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-mono-num text-yellow-400">3</div>
                  <div className="text-xs text-gray-500">呼吸异常</div>
                </div>
              </div>
              <LineChart data={mockBreathTrend} height={80} color="#06b6d4" />
            </Panel>
          </div>

          {/* Fall Detection */}
          <Panel 
            title="实时跌倒监测" 
            icon={<TrendingDown className="w-4 h-4" />}
            glowColor="red"
          >
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <div className="text-3xl font-bold text-red-400 font-mono-num">1</div>
                <div className="text-xs text-gray-500">当前跌倒报警</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-slate-800/50">
                <div className="text-3xl font-bold text-white font-mono-num">3</div>
                <div className="text-xs text-gray-500">今日累计</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-gray-500 mb-1">24小时跌倒趋势</div>
                <LineChart data={mockFallTrend} height={60} color="#ef4444" />
              </div>
            </div>
          </Panel>
        </div>

        {/* Right Column - 3 cols */}
        <div className="col-span-3 space-y-4">
          {/* Disease Risk Analysis */}
          <Panel 
            title="疾病风险分析" 
            icon={<Stethoscope className="w-4 h-4" />}
            glowColor="orange"
          >
            <RadarChart data={diseaseRadarData} height={160} />
            <div className="mt-3 space-y-2">
              {mockDiseaseRisks.slice(0, 3).map(risk => (
                <div key={risk.type} className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">{risk.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-red-400 font-mono-num">{risk.highRiskCount}</span>
                    <span className="text-gray-600">高风险</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-xs text-yellow-400/80">
                * 本页面为风险预警辅助判断，不替代临床诊断
              </p>
            </div>
          </Panel>

          {/* High Risk Elderly */}
          <Panel 
            title="重点老人实时状态" 
            icon={<Users className="w-4 h-4" />}
            glowColor="red"
          >
            <div className="space-y-2">
              {highRiskElderly.map(elderly => (
                <motion.div
                  key={elderly.id}
                  onClick={() => onNavigate?.('elderly-detail', { elderlyId: elderly.id })}
                  className="p-2 rounded-lg bg-slate-800/50 cursor-pointer hover:bg-slate-700/50 transition-colors"
                  whileHover={{ x: 2 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <RiskIndicator level={elderly.riskLevel} size="sm" />
                      <span className="text-sm text-white">{elderly.name}</span>
                    </div>
                    <span className="text-xs text-gray-500">{elderly.roomNumber}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs">
                    <span className="text-gray-500">{elderly.age}岁</span>
                    <span className="text-cyan-400">{elderly.medicalHistory[0]}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </Panel>

          {/* Video Preview */}
          <Panel 
            title="实时视频联动" 
            icon={<Video className="w-4 h-4" />}
            glowColor="cyan"
          >
            <div className="grid grid-cols-2 gap-2">
              {['105', '102', '101', '202'].map((roomNum, i) => (
                <div 
                  key={roomNum}
                  onClick={() => onNavigate?.('video')}
                  className="relative aspect-video bg-slate-800 rounded-lg overflow-hidden cursor-pointer group"
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Video className="w-6 h-6 text-gray-600 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/50 text-xs text-white">
                    {roomNum}
                  </div>
                  {i === 0 && (
                    <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  )}
                  <div className="absolute inset-0 border-2 border-transparent group-hover:border-cyan-500/50 transition-colors" />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Bottom Alert Marquee */}
      <AlertMarquee 
        alerts={mockAlerts.filter(a => a.status !== 'resolved')} 
        onAlertClick={handleAlertClick}
      />
    </div>
  );
}
