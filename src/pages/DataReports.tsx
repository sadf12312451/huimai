import { motion } from 'framer-motion';
import {
  BarChart3,
  AlertTriangle,
  TrendingUp,
  Users,
  Radio,
  Watch,
  Video,
  TrendingDown,
  Download,
  Calendar,
  Activity,
  Heart,
  Wind,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { Panel, StatCard } from '@/components/common';
import { LineChart, BarChart, PieChart } from '@/components/charts';
import { mockReportData, mockDashboardMetrics, mockDeviceStats } from '@/data/mock';
import { useState } from 'react';

interface DataReportsProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function DataReports({ onNavigate }: DataReportsProps) {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [activeTab, setActiveTab] = useState<'alerts' | 'devices' | 'elderly' | 'falls'>('alerts');

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          数据报表中心
        </h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-800/50">
            {[
              { id: '7d', label: '近7天' },
              { id: '30d', label: '近30天' },
              { id: '90d', label: '近90天' },
            ].map(range => (
              <button
                key={range.id}
                onClick={() => setDateRange(range.id as typeof dateRange)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  dateRange === range.id ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-4">
        <StatCard
          title="告警总数"
          value={65}
          unit="条"
          icon={<AlertTriangle className="w-5 h-5" />}
          status="warning"
          trend="up"
          trendValue="+12%"
        />
        <StatCard
          title="处置率"
          value="87.5"
          unit="%"
          icon={<CheckCircle2 className="w-5 h-5" />}
          status="normal"
          trend="up"
          trendValue="+3.2%"
        />
        <StatCard
          title="平均响应"
          value={45}
          unit="秒"
          icon={<Clock className="w-5 h-5" />}
          status="normal"
          trend="down"
          trendValue="-5秒"
        />
        <StatCard
          title="误报率"
          value="15.2"
          unit="%"
          icon={<XCircle className="w-5 h-5" />}
          status="warning"
          trend="down"
          trendValue="-2.1%"
        />
        <StatCard
          title="设备在线率"
          value={mockDeviceStats.radarOnlineRate}
          unit="%"
          icon={<Radio className="w-5 h-5" />}
          status="normal"
        />
        <StatCard
          title="监测老人"
          value={mockDashboardMetrics.totalElderly}
          unit="人"
          icon={<Users className="w-5 h-5" />}
          status="normal"
        />
      </div>

      <div className="flex items-center gap-2 p-1 rounded-lg bg-slate-800/50 w-fit">
        {[
          { id: 'alerts', label: '告警统计', icon: <AlertTriangle className="w-4 h-4" /> },
          { id: 'devices', label: '设备统计', icon: <Radio className="w-4 h-4" /> },
          { id: 'elderly', label: '老人统计', icon: <Users className="w-4 h-4" /> },
          { id: 'falls', label: '跌倒统计', icon: <TrendingDown className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              activeTab === tab.id ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'alerts' && (
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-4 space-y-4">
            <Panel title="告警类型分布" icon={<AlertTriangle className="w-4 h-4" />}>
              <BarChart data={mockReportData.alertStats.byType} height={200} barSize={30} />
            </Panel>
            <Panel title="告警状态分布" icon={<CheckCircle2 className="w-4 h-4" />}>
              <PieChart data={mockReportData.alertStats.byStatus} height={200} innerRadius={45} outerRadius={75} />
            </Panel>
          </div>
          <div className="col-span-4">
            <Panel title="告警等级分布" icon={<Activity className="w-4 h-4" />} glowColor="orange">
              <PieChart data={mockReportData.alertStats.byLevel} height={200} innerRadius={45} outerRadius={75} />
              <div className="px-4 pb-4 space-y-2">
                {mockReportData.alertStats.byLevel.map(item => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">{item.name}</span>
                    <span className="text-white font-mono-num">{item.value}条</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <div className="col-span-4">
            <Panel title="每日告警趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="red">
              <LineChart data={mockReportData.alertStats.dailyTrend} height={200} color="#ef4444" />
              <div className="px-4 pb-4 grid grid-cols-3 gap-2">
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">5</div>
                  <div className="text-xs text-gray-500">最低</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">8</div>
                  <div className="text-xs text-gray-500">平均</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-slate-800/50">
                  <div className="text-sm font-mono-num text-white">10</div>
                  <div className="text-xs text-gray-500">最高</div>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {activeTab === 'devices' && (
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-6 space-y-4">
            <Panel title="设备在线率趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="green">
              <LineChart data={mockReportData.deviceStats.onlineRateTrend} height={200} color="#22c55e" />
              <div className="px-4 pb-4 grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-bold text-cyan-400 font-mono-num">{mockDeviceStats.radarOnlineRate}%</div>
                  <div className="text-xs text-gray-500">雷达在线率</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-bold text-blue-400 font-mono-num">{mockDeviceStats.braceletOnlineRate}%</div>
                  <div className="text-xs text-gray-500">手环在线率</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-slate-800/50">
                  <div className="text-lg font-bold text-purple-400 font-mono-num">{mockDeviceStats.cameraOnlineRate}%</div>
                  <div className="text-xs text-gray-500">摄像头在线率</div>
                </div>
              </div>
            </Panel>
          </div>
          <div className="col-span-6 space-y-4">
            <Panel title="设备问题统计" icon={<Radio className="w-4 h-4" />}>
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div className="flex items-center gap-3">
                    <Watch className="w-5 h-5 text-yellow-400" />
                    <div>
                      <div className="text-sm text-white">低电量设备</div>
                      <div className="text-xs text-gray-500">电量低于20%</div>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-yellow-400 font-mono-num">{mockDeviceStats.lowBatteryCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-3">
                    <Radio className="w-5 h-5 text-red-400" />
                    <div>
                      <div className="text-sm text-white">离线房间</div>
                      <div className="text-xs text-gray-500">雷达设备离线</div>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-red-400 font-mono-num">{mockDeviceStats.offlineRooms}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-orange-400" />
                    <div>
                      <div className="text-sm text-white">数据延迟</div>
                      <div className="text-xs text-gray-500">延迟超过30秒</div>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-orange-400 font-mono-num">{mockDeviceStats.dataDelayCount}</span>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {activeTab === 'elderly' && (
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-4">
            <Panel title="年龄分布" icon={<Users className="w-4 h-4" />}>
              <BarChart data={mockReportData.elderlyStats.ageDistribution} height={200} barSize={30} />
              <div className="px-4 pb-4 space-y-1">
                {mockReportData.elderlyStats.ageDistribution.map(item => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">{item.name}</span>
                    <span className="text-white font-mono-num">{item.value}人</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <div className="col-span-4">
            <Panel title="高风险老人趋势" icon={<TrendingUp className="w-4 h-4" />} glowColor="red">
              <LineChart data={mockReportData.elderlyStats.riskTrend} height={200} color="#ef4444" />
              <div className="px-4 pb-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">当前高风险人数</span>
                  <span className="text-red-400 font-mono-num">15人</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">较上周变化</span>
                  <span className="text-red-400">+2人 ↑</span>
                </div>
              </div>
            </Panel>
          </div>
          <div className="col-span-4">
            <Panel title="健康指标概览" icon={<Heart className="w-4 h-4" />}>
              <div className="p-4 space-y-3">
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-400" />
                      <span className="text-sm text-gray-300">心率异常</span>
                    </div>
                    <span className="text-lg font-bold text-red-400 font-mono-num">5人</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wind className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm text-gray-300">呼吸异常</span>
                    </div>
                    <span className="text-lg font-bold text-yellow-400 font-mono-num">3人</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-orange-400" />
                      <span className="text-sm text-gray-300">节律异常</span>
                    </div>
                    <span className="text-lg font-bold text-orange-400 font-mono-num">2人</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-gray-300">体征正常</span>
                    </div>
                    <span className="text-lg font-bold text-green-400 font-mono-num">146人</span>
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {activeTab === 'falls' && (
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-4 space-y-4">
            <Panel title="跌倒时段分布" icon={<Clock className="w-4 h-4" />} glowColor="red">
              <BarChart data={mockReportData.fallStats.hourlyDistribution} height={180} barSize={30} />
              <div className="px-4 pb-4 text-xs text-gray-400">
                高发时段: 12-16时，建议加强午后巡房
              </div>
            </Panel>
            <Panel title="跌倒周趋势" icon={<TrendingDown className="w-4 h-4" />}>
              <BarChart data={mockReportData.fallStats.weeklyTrend} height={140} barSize={30} />
            </Panel>
          </div>
          <div className="col-span-4">
            <Panel title="跌倒关键指标" icon={<TrendingDown className="w-4 h-4" />} glowColor="red">
              <div className="p-4 space-y-3">
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
                  <div className="text-4xl font-bold text-red-400 font-mono-num">12</div>
                  <div className="text-sm text-gray-400 mt-1">本月跌倒事件</div>
                  <div className="text-xs text-red-400 mt-1">较上月 +3次 ↑</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                    <div className="text-2xl font-bold text-white font-mono-num">{mockReportData.responseStats.avgResponseTime}s</div>
                    <div className="text-xs text-gray-500">平均响应时间</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                    <div className="text-2xl font-bold text-green-400 font-mono-num">{mockReportData.responseStats.resolutionRate}%</div>
                    <div className="text-xs text-gray-500">处置率</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                    <div className="text-2xl font-bold text-yellow-400 font-mono-num">{mockReportData.responseStats.falseAlarmRate}%</div>
                    <div className="text-xs text-gray-500">误报率</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                    <div className="text-2xl font-bold text-cyan-400 font-mono-num">92%</div>
                    <div className="text-xs text-gray-500">检测准确率</div>
                  </div>
                </div>
              </div>
            </Panel>
          </div>
          <div className="col-span-4">
            <Panel title="跌倒风险因素" icon={<AlertTriangle className="w-4 h-4" />} glowColor="orange">
              <div className="p-4 space-y-2">
                {[
                  { factor: '骨质疏松', count: 12, percent: 75, color: 'bg-red-500' },
                  { factor: '帕金森/行动不便', count: 8, percent: 50, color: 'bg-orange-500' },
                  { factor: '高龄(85+)', count: 15, percent: 90, color: 'bg-yellow-500' },
                  { factor: '夜间起夜', count: 6, percent: 38, color: 'bg-blue-500' },
                  { factor: '地面湿滑', count: 3, percent: 19, color: 'bg-cyan-500' },
                ].map(item => (
                  <div key={item.factor} className="p-3 rounded-lg bg-slate-800/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white">{item.factor}</span>
                      <span className="text-xs text-gray-400">{item.count}人</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="改进建议" icon={<CheckCircle2 className="w-4 h-4" />} className="mt-4">
              <div className="p-4 space-y-2 text-sm">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                  增加午后12-16时巡房频次
                </div>
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                  为骨质疏松老人配备防跌倒辅助器具
                </div>
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                  加强夜间照明和起夜监护
                </div>
              </div>
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
