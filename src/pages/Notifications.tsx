import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  AlertTriangle,
  Heart,
  ClipboardList,
  Radio,
  Settings,
  Star,
  Search,
  CheckCheck,
  Trash2,
  ArrowLeft,
  StarOff,
  Video,
  User,
  MapPin,
  Clock,
  Activity,
  Cpu,
  FileText,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Panel, StatCard } from '@/components/common';
import { LineChart, PieChart } from '@/components/charts';
import { mockNotifications, type NotificationMessage } from '@/data/mock';

interface NotificationsProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

type MsgType = 'all' | 'alert' | 'health' | 'task' | 'device' | 'system';
type ReadFilter = 'all' | 'unread' | 'read' | 'starred';
type TimeFilter = 'today' | '3d' | '7d' | '30d';

const typeConfig: Record<string, { label: string; icon: React.ReactNode; color: string; borderColor: string }> = {
  alert: { label: '告警消息', icon: <AlertTriangle className="w-4 h-4" />, color: 'text-red-400 bg-red-500/20', borderColor: 'border-l-red-500' },
  health: { label: '健康提醒', icon: <Heart className="w-4 h-4" />, color: 'text-orange-400 bg-orange-500/20', borderColor: 'border-l-orange-500' },
  task: { label: '任务消息', icon: <ClipboardList className="w-4 h-4" />, color: 'text-blue-400 bg-blue-500/20', borderColor: 'border-l-blue-500' },
  device: { label: '设备消息', icon: <Radio className="w-4 h-4" />, color: 'text-purple-400 bg-purple-500/20', borderColor: 'border-l-purple-500' },
  system: { label: '系统消息', icon: <Settings className="w-4 h-4" />, color: 'text-gray-400 bg-gray-500/20', borderColor: 'border-l-gray-500' },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  urgent: { label: '紧急', color: 'bg-red-500/20 text-red-400' },
  high: { label: '高', color: 'bg-orange-500/20 text-orange-400' },
  medium: { label: '中', color: 'bg-yellow-500/20 text-yellow-400' },
  low: { label: '低', color: 'bg-gray-500/20 text-gray-400' },
};

export function Notifications({ onNavigate }: NotificationsProps) {
  const [activeType, setActiveType] = useState<MsgType>('all');
  const [readFilter, setReadFilter] = useState<ReadFilter>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('7d');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<NotificationMessage | null>(null);
  const [notifications, setNotifications] = useState(mockNotifications);

  const unreadCount = notifications.filter(n => !n.read).length;
  const alertUnread = notifications.filter(n => n.type === 'alert' && !n.read).length;
  const healthUnread = notifications.filter(n => n.type === 'health' && !n.read).length;
  const taskUnread = notifications.filter(n => n.type === 'task' && !n.read).length;
  const deviceUnread = notifications.filter(n => n.type === 'device' && !n.read).length;
  const systemUnread = notifications.filter(n => n.type === 'system' && !n.read).length;

  const filteredNotifications = notifications.filter(n => {
    if (activeType !== 'all' && n.type !== activeType) return false;
    if (readFilter === 'unread' && n.read) return false;
    if (readFilter === 'read' && !n.read) return false;
    if (readFilter === 'starred' && !n.starred) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    }
    if (timeFilter !== '7d') {
      const now = new Date('2024-01-15T23:59:59');
      const msgDate = new Date(n.timestamp);
      if (timeFilter === 'today') {
        if (!n.timestamp.startsWith('2024-01-15')) return false;
      } else if (timeFilter === '3d') {
        const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
        if (msgDate < threeDaysAgo) return false;
      } else if (timeFilter === '30d') {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        if (msgDate < thirtyDaysAgo) return false;
      }
    }
    return true;
  });

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const toggleStar = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, starred: !n.starred } : n));
  };

  const deleteMsg = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (selectedMsg?.id === id) setSelectedMsg(null);
  };

  const typeDistribution = [
    { name: '告警', value: notifications.filter(n => n.type === 'alert').length, color: '#ef4444' },
    { name: '健康', value: notifications.filter(n => n.type === 'health').length, color: '#f97316' },
    { name: '任务', value: notifications.filter(n => n.type === 'task').length, color: '#3b82f6' },
    { name: '设备', value: notifications.filter(n => n.type === 'device').length, color: '#8b5cf6' },
    { name: '系统', value: notifications.filter(n => n.type === 'system').length, color: '#6b7280' },
  ];

  const trendData = [
    { name: '1月9日', value: 8 },
    { name: '1月10日', value: 12 },
    { name: '1月11日', value: 6 },
    { name: '1月12日', value: 15 },
    { name: '1月13日', value: 9 },
    { name: '1月14日', value: 11 },
    { name: '1月15日', value: notifications.length },
  ];

  const handleRelatedNavigate = (msg: NotificationMessage) => {
    if (msg.relatedType === 'elderly') onNavigate?.('elderly-detail', { elderlyId: msg.relatedId! });
    else if (msg.relatedType === 'room') onNavigate?.('room-detail', { roomId: msg.relatedId || '' });
    else if (msg.relatedType === 'alert') onNavigate?.('alerts');
    else if (msg.relatedType === 'task') onNavigate?.('tasks');
    else if (msg.relatedType === 'device') onNavigate?.('devices');
  };

  const getQuickActions = (msg: NotificationMessage) => {
    switch (msg.type) {
      case 'alert':
        return [
          { label: '立即处理', icon: <AlertTriangle className="w-4 h-4" />, action: () => onNavigate?.('alerts'), color: 'bg-red-500/20 text-red-400 hover:bg-red-500/30' },
          { label: '查看视频', icon: <Video className="w-4 h-4" />, action: () => onNavigate?.('video'), color: 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30' },
          { label: '老人详情', icon: <User className="w-4 h-4" />, action: () => msg.relatedType === 'elderly' && onNavigate?.('elderly-detail', { elderlyId: msg.relatedId! }), color: 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30' },
        ];
      case 'health':
        return [
          { label: '查看报告', icon: <FileText className="w-4 h-4" />, action: () => onNavigate?.('health-records', msg.relatedType === 'elderly' ? { elderlyId: msg.relatedId! } : undefined), color: 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' },
          { label: '体征趋势', icon: <Activity className="w-4 h-4" />, action: () => onNavigate?.('vitals-heart'), color: 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30' },
        ];
      case 'task':
        return [
          { label: '开始处理', icon: <ClipboardList className="w-4 h-4" />, action: () => onNavigate?.('tasks'), color: 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' },
          { label: '任务详情', icon: <ExternalLink className="w-4 h-4" />, action: () => onNavigate?.('tasks'), color: 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30' },
        ];
      case 'device':
        return [
          { label: '查看设备', icon: <Radio className="w-4 h-4" />, action: () => onNavigate?.('devices'), color: 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30' },
          { label: '重启设备', icon: <Cpu className="w-4 h-4" />, action: () => {}, color: 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' },
        ];
      case 'system':
        return [
          { label: '确认已读', icon: <CheckCheck className="w-4 h-4" />, action: () => markAsRead(msg.id), color: 'bg-green-500/20 text-green-400 hover:bg-green-500/30' },
          { label: '系统设置', icon: <Settings className="w-4 h-4" />, action: () => onNavigate?.('settings'), color: 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30' },
        ];
      default: return [];
    }
  };

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => onNavigate?.('dashboard')} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors">
            <ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span>
          </button>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-cyan-400" />消息提醒中心
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors text-sm">
            <CheckCheck className="w-4 h-4" />全部已读
          </button>
          <button onClick={() => onNavigate?.('settings')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700/50 text-gray-400 hover:text-white transition-colors text-sm">
            <Settings className="w-4 h-4" />推送设置
          </button>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-4">
        <StatCard title="未读消息" value={unreadCount} unit="条" icon={<Bell className="w-5 h-5" />} status={unreadCount > 5 ? 'warning' : 'normal'} />
        <StatCard title="今日告警" value={alertUnread} unit="条" icon={<AlertTriangle className="w-5 h-5" />} status={alertUnread > 0 ? 'danger' : 'normal'} />
        <StatCard title="待处理任务" value={taskUnread} unit="条" icon={<ClipboardList className="w-5 h-5" />} status="normal" />
        <StatCard title="设备异常" value={deviceUnread} unit="条" icon={<Radio className="w-5 h-5" />} status={deviceUnread > 0 ? 'warning' : 'normal'} />
        <StatCard title="健康提醒" value={healthUnread} unit="条" icon={<Heart className="w-5 h-5" />} status="normal" />
        <StatCard title="系统消息" value={systemUnread} unit="条" icon={<Settings className="w-5 h-5" />} status="normal" />
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-2 space-y-4">
          <div className="space-y-1">
            {[
              { id: 'all' as MsgType, label: '全部消息', count: notifications.length, icon: <Bell className="w-4 h-4" /> },
              { id: 'alert' as MsgType, label: '告警消息', count: alertUnread, icon: <AlertTriangle className="w-4 h-4" /> },
              { id: 'health' as MsgType, label: '健康提醒', count: healthUnread, icon: <Heart className="w-4 h-4" /> },
              { id: 'task' as MsgType, label: '任务消息', count: taskUnread, icon: <ClipboardList className="w-4 h-4" /> },
              { id: 'device' as MsgType, label: '设备消息', count: deviceUnread, icon: <Radio className="w-4 h-4" /> },
              { id: 'system' as MsgType, label: '系统消息', count: systemUnread, icon: <Settings className="w-4 h-4" /> },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveType(tab.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${activeType === tab.id ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-white hover:bg-slate-800/50'}`}>
                <span className="flex items-center gap-2">{tab.icon}{tab.label}</span>
                {tab.count > 0 && <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeType === tab.id ? 'bg-cyan-500/30' : 'bg-slate-700/50'}`}>{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <div className="text-xs text-gray-500 px-3 mb-1">状态筛选</div>
            {[
              { id: 'all' as ReadFilter, label: '全部' },
              { id: 'unread' as ReadFilter, label: '未读' },
              { id: 'read' as ReadFilter, label: '已读' },
              { id: 'starred' as ReadFilter, label: '星标' },
            ].map(f => (
              <button key={f.id} onClick={() => setReadFilter(f.id)}
                className={`w-full px-3 py-1.5 rounded text-xs text-left transition-colors ${readFilter === f.id ? 'bg-slate-700/50 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <div className="text-xs text-gray-500 px-3 mb-1">时间范围</div>
            {[
              { id: 'today' as TimeFilter, label: '今天' },
              { id: '3d' as TimeFilter, label: '近3天' },
              { id: '7d' as TimeFilter, label: '近7天' },
              { id: '30d' as TimeFilter, label: '近30天' },
            ].map(f => (
              <button key={f.id} onClick={() => setTimeFilter(f.id)}
                className={`w-full px-3 py-1.5 rounded text-xs text-left transition-colors ${timeFilter === f.id ? 'bg-slate-700/50 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                {f.label}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-slate-800/30">
            <PieChart data={typeDistribution} height={120} innerRadius={25} outerRadius={50} />
          </div>
        </div>

        <div className="col-span-5">
          <Panel title={`消息列表 (${filteredNotifications.length})`} icon={<Bell className="w-4 h-4" />} className="h-full">
            <div className="p-4 space-y-2">
              <div className="relative mb-3">
                <Search className="w-4 h-4 absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <input type="text" placeholder="搜索消息内容..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50" />
              </div>

              {filteredNotifications.length > 0 ? filteredNotifications.map((msg, index) => {
                const tc = typeConfig[msg.type];
                return (
                  <motion.div key={msg.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.02 }}
                    onClick={() => { setSelectedMsg(msg); markAsRead(msg.id); }}
                    className={`p-3 rounded-lg border-l-4 ${tc.borderColor} cursor-pointer transition-all ${
                      selectedMsg?.id === msg.id ? 'bg-cyan-500/10 border-r border-t border-b border-cyan-500/30' :
                      !msg.read ? 'bg-slate-800/40' : 'bg-slate-800/20'
                    } hover:bg-slate-700/30`}>
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${tc.color}`}>{tc.icon}{tc.label}</span>
                        <span className={`px-1.5 py-0.5 rounded text-xs ${priorityConfig[msg.priority].color}`}>{priorityConfig[msg.priority].label}</span>
                        {!msg.read && <span className="w-2 h-2 rounded-full bg-cyan-400" />}
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={(e) => { e.stopPropagation(); toggleStar(msg.id); }} className="p-1 rounded hover:bg-slate-700/50">
                          {msg.starred ? <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" /> : <StarOff className="w-3.5 h-3.5 text-gray-600" />}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); deleteMsg(msg.id); }} className="p-1 rounded hover:bg-slate-700/50">
                          <Trash2 className="w-3.5 h-3.5 text-gray-600 hover:text-red-400" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-white mb-0.5">{msg.title}</div>
                    <div className="text-xs text-gray-400 line-clamp-1">{msg.summary}</div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{msg.timestamp.split(' ')[1]}</span>
                      <span>{msg.source}</span>
                      {msg.relatedName && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{msg.relatedName}</span>}
                    </div>
                  </motion.div>
                );
              }) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <Bell className="w-12 h-12 mb-4 opacity-30" /><p>暂无消息</p>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="col-span-5 space-y-4">
          {selectedMsg ? (
            <>
              <Panel title="消息详情" icon={<Bell className="w-4 h-4" />} glowColor={selectedMsg.type === 'alert' ? 'red' : selectedMsg.type === 'health' ? 'orange' : 'cyan'}>
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs ${typeConfig[selectedMsg.type].color}`}>{typeConfig[selectedMsg.type].icon}{typeConfig[selectedMsg.type].label}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${priorityConfig[selectedMsg.priority].color}`}>{priorityConfig[selectedMsg.priority].label}</span>
                      {selectedMsg.starred && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
                    </div>
                    <span className="text-xs text-gray-500">{selectedMsg.timestamp}</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedMsg.title}</h3>
                    <p className="text-sm text-gray-400 mt-2 leading-relaxed">{selectedMsg.content}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-800/30">
                      <div className="text-xs text-gray-500">来源</div>
                      <div className="text-sm text-white">{selectedMsg.source}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-800/30">
                      <div className="text-xs text-gray-500">时间</div>
                      <div className="text-sm text-white">{selectedMsg.timestamp}</div>
                    </div>
                  </div>

                  {selectedMsg.relatedName && (
                    <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
                      <div className="text-xs text-gray-500 mb-1">关联信息</div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-cyan-400">{selectedMsg.relatedName}</span>
                        <button onClick={() => handleRelatedNavigate(selectedMsg)} className="flex items-center gap-1 text-xs text-cyan-400 hover:underline">
                          查看详情 <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedMsg.timeline && selectedMsg.timeline.length > 0 && (
                    <div>
                      <div className="text-xs text-gray-500 mb-2">处理时间线</div>
                      <div className="space-y-2">
                        {selectedMsg.timeline.map((step, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className="flex flex-col items-center">
                              <div className={`w-3 h-3 rounded-full ${i === selectedMsg.timeline!.length - 1 ? 'bg-cyan-400' : 'bg-green-400'}`} />
                              {i < selectedMsg.timeline!.length - 1 && <div className="w-0.5 h-6 bg-slate-700" />}
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">{step.time}</div>
                              <div className="text-sm text-white">{step.event}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {getQuickActions(selectedMsg).map((action, i) => (
                      <button key={i} onClick={action.action} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${action.color}`}>
                        {action.icon}{action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </Panel>
            </>
          ) : (
            <>
              <Panel title="消息趋势" icon={<Activity className="w-4 h-4" />} glowColor="cyan">
                <LineChart data={trendData} height={160} color="#06b6d4" />
              </Panel>

              <Panel title="消息类型分布" icon={<Bell className="w-4 h-4" />}>
                <div className="p-4 flex items-center gap-6">
                  <PieChart data={typeDistribution} height={140} innerRadius={35} outerRadius={60} />
                  <div className="space-y-2 flex-1">
                    {typeDistribution.map(item => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">{item.name}</span>
                        <span className="text-white font-mono-num">{item.value}条</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>

              <Panel title="最近未读" icon={<Bell className="w-4 h-4" />} glowColor="orange">
                <div className="p-4 space-y-2">
                  {notifications.filter(n => !n.read).slice(0, 5).map(msg => (
                    <div key={msg.id} onClick={() => { setSelectedMsg(msg); markAsRead(msg.id); }}
                      className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30 cursor-pointer hover:bg-slate-700/30 transition-colors">
                      <span className={`flex items-center justify-center w-7 h-7 rounded-full ${typeConfig[msg.type].color}`}>{typeConfig[msg.type].icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white truncate">{msg.title}</div>
                        <div className="text-xs text-gray-500">{msg.timestamp.split(' ')[1]} · {msg.source}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </Panel>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
