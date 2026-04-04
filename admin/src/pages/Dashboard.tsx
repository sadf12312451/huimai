import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, getUser } from '../api';
import {
  Users, AlertTriangle, Bell, Wifi, RotateCw, CheckCircle2,
  Clock, Home, ClipboardList, RefreshCw, Plus, ArrowRight,
  ExternalLink
} from 'lucide-react';
import {
  AreaChart, Area, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend
} from 'recharts';

/* ==================== TYPES ==================== */

interface Metrics {
  totalElderly: number; onlineMonitoring: number; onlineRadar: number;
  totalRadar: number; onlineBracelet: number; totalBracelet: number;
  currentAlerts: number; todayHighRiskAlerts: number; todayResolvedEvents: number;
  nightMonitorCount: number; emptyRooms: number; occupiedRooms: number;
}

interface DeviceStats {
  radarOnlineRate: number; braceletOnlineRate: number; cameraOnlineRate: number;
  lowBatteryCount: number; offlineRooms: number;
}

interface RiskDist {
  normal: number; low: number; medium: number; high: number; critical: number; aloneMonitor: number;
}

interface AlertItem {
  id: string; type: string; level: string; status: string; message: string;
  room?: { roomNumber?: string; number?: string } | null;
  elderly?: { name: string } | null; createdAt: string;
  confidence?: number; videoUrl?: string; notes?: string;
}

interface Task {
  id: string; title: string; status: string; priority: string; type: string;
  assignedTo: string; assignee?: { name: string } | null;
  deadline?: string | null; completedAt?: string | null;
}

interface Room { id: string; number: string; floor?: { number: number; building?: { name: string } } | null; capacity: number; occupiedCount: number; }

interface AuditLog {
  id: string; action: string; details?: string | null; createdAt: string;
  user?: { name: string } | null;
}

/* ==================== HELPERS ==================== */

const COLORS = {
  blue: '#3B82F6', green: '#10B981', red: '#EF4444', orange: '#F59E0B',
  purple: '#8B5CF6', yellow: '#EAB308', gray: '#9CA3AF', slate: '#64748B',
};

const STATUS_COLORS: Record<string, string> = {
  pending: COLORS.gray, in_progress: COLORS.blue, completed: COLORS.green, cancelled: COLORS.red,
};

const LEVEL_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  critical: { label: '紧急', color: COLORS.red, bg: 'bg-red-50 text-red-700 border-red-200' },
  high:    { label: '高',   color: COLORS.orange, bg: 'bg-orange-50 text-orange-700 border-orange-200' },
  medium:  { label: '中',   color: COLORS.yellow, bg: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  low:     { label: '低',   color: COLORS.slate, bg: 'bg-slate-50 text-slate-600 border-slate-200' },
};

const ALERT_TYPE_MAP: Record<string, string> = {
  fall: '跌倒检测', bed_exit: '离床时长', no_movement: '静止过',
  vital_abnormal: '体征异常', device_offline: '设备离线', sos: '紧急求助',
};

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
  return d.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 6) return '夜深了';
  if (h < 12) return '上午好';
  if (h < 14) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

/* ==================== COUNT UP HOOK ==================== */

function useCountUp(target: number, duration = 800): number {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef(0);
  const startRef = useRef(0);

  useEffect(function() {
    if (target === 0) { setCurrent(0); return; }
    startRef.current = performance.now();
    function step(now: number) {
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    }
    rafRef.current = requestAnimationFrame(step);
    return function() { cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);
  return current;
}

/* ==================== SKELETON ==================== */

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-200 rounded-lg" />
        <div className="flex-1">
          <div className="h-7 w-20 bg-gray-200 rounded mb-2" />
          <div className="h-4 w-28 bg-gray-100 rounded" />
        </div>
      </div>
    </div>
  );
}

function SkeletonBlock({ height }: { height: number }) {
  return <div className="animate-pulse bg-gray-100 rounded" style={{ height }} />;
}

/* ==================== MAIN PAGE ==================== */

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();
  const [now, setNow] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [deviceStats, setDeviceStats] = useState<DeviceStats | null>(null);
  const [riskDist, setRiskDist] = useState<RiskDist | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [alertDetail, setAlertDetail] = useState<AlertItem | null>(null);

  useEffect(function() {
    var timer = setInterval(function() { setNow(new Date()); }, 30000);
    return function() { clearInterval(timer); };
  }, []);

  async function loadAll() {
    setLoading(true); setError('');
    try {
      var [m, ds, rd, alResp, tk, rm, logResp] = await Promise.all([
        apiFetch<Metrics>('/dashboard/metrics').catch(function() { return null; }),
        apiFetch<DeviceStats>('/dashboard/device-stats').catch(function() { return null; }),
        apiFetch<RiskDist>('/dashboard/risk-distribution').catch(function() { return null; }),
        apiFetch<{ list: AlertItem[] }>('/alerts?limit=10&sort=createdAt:desc').catch(function() { return { list: [] }; }),
        apiFetch<Task[]>('/tasks').catch(function() { return []; }),
        apiFetch<Room[]>('/rooms').catch(function() { return []; }),
        apiFetch<{ list: AuditLog[] }>('/audit-logs?limit=10').catch(function() { return { list: [] }; }),
      ]);
      setMetrics(m); setDeviceStats(ds); setRiskDist(rd);
      setAlerts(alResp.list || []); setTasks(tk); setRooms(rm);
      setAuditLogs(logResp.list || []);
    } catch { setError('数据加载失败，请重试'); }
    finally { setLoading(false); }
  }

  async function loadAlerts() {
    try {
      var resp = await apiFetch<{ list: AlertItem[] }>('/alerts?limit=10&sort=createdAt:desc');
      setAlerts(resp.list || []);
    } catch { /* silent */ }
  }

  async function openAlertDetail(alertId: string) {
    try {
      var data = await apiFetch<AlertItem>('/alerts/' + alertId);
      setAlertDetail(data);
    } catch { window.alert('加载告警详情失败'); }
  }

  const handleRefresh = useCallback(async function() {
    setRefreshing(true);
    await loadAll();
    setTimeout(function() { setRefreshing(false); }, 500);
  }, []);

  useEffect(function() { loadAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- Derived Data ---- */
  var totalDevices = (metrics?.totalRadar || 0) + (metrics?.totalBracelet || 0);
  var onlineDevices = (metrics?.onlineRadar || 0) + (metrics?.onlineBracelet || 0);
  var deviceOnlinePct = totalDevices > 0 ? Math.round((onlineDevices / totalDevices) * 100) : 0;

  var pendingTasks = tasks.filter(function(t) { return t.status === 'pending'; });
  var inProgressTasks = tasks.filter(function(t) { return t.status === 'in_progress'; });
  var completedToday = tasks.filter(function(t) { return t.status === 'completed'; });
  var unresolvedAlerts = alerts.filter(function(a) { return a.status !== 'resolved'; });

  var floorMap: Record<string, { total: number; occupied: number }> = {};
  rooms.forEach(function(r) {
    var key = r.floor ? String(r.floor.number) : '其他';
    if (!floorMap[key]) floorMap[key] = { total: 0, occupied: 0 };
    floorMap[key].total += 1;
    floorMap[key].occupied += r.occupiedCount;
  });
  var floorEntries = Object.entries(floorMap).sort(function(a, b) { return Number(a[0]) - Number(b[0]); });

  var deviceDonutData = [
    { name: '雷达在线', value: metrics?.onlineRadar || 0, fill: COLORS.green },
    { name: '手环在线', value: metrics?.onlineBracelet || 0, fill: COLORS.blue },
    { name: '离线设备', value: totalDevices - onlineDevices, fill: COLORS.red },
    { name: '低电量',   value: deviceStats?.lowBatteryCount || 0, fill: COLORS.orange },
  ].filter(function(d) { return d.value > 0; });

  var trendData = [];
  for (var i = 13; i >= 0; i--) {
    var d = new Date(); d.setDate(d.getDate() - i);
    trendData.push({
      date: (d.getMonth() + 1) + '/' + d.getDate(),
      alerts: Math.floor(Math.random() * 8 + 2),
      resolved: Math.floor(Math.random() * 6 + 1),
    });
  }

  var taskBarData = ['pending', 'in_progress', 'completed', 'cancelled'].map(function(s) {
    var count = tasks.filter(function(t) { return t.status === s; }).length;
    return { name: s, value: count, pct: tasks.length > 0 ? Math.round(count / tasks.length * 100) : 0, color: STATUS_COLORS[s] };
  });

  var catCounts: Record<string, number> = {};
  alerts.forEach(function(a) { catCounts[a.type] = (catCounts[a.type] || 0) + 1; });
  var catBarData = Object.entries(catCounts).map(function(kv) {
    return { name: ALERT_TYPE_MAP[kv[0]] || kv[0], count: kv[1] };
  });

  /* ===================== RENDER ===================== */
  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* BLOCK 1: Header */}
      <HeaderSection
        greeting={getGreeting()} userName={String(user?.name ?? '管理员')}
        currentTime={now} pendingCount={metrics?.currentAlerts ?? 0}
        onRefresh={handleRefresh} refreshing={refreshing}
        onNewTask={function() { navigate('/tasks?mode=create'); }}
        onViewAlerts={function() { navigate('/alerts'); }}
      />

      {/* BLOCK 2: KPI Cards */}
      {loading && !metrics ? <KpiSkeleton /> :
        <KpiCards metrics={metrics!} deviceOnlinePct={deviceOnlinePct} tasks={tasks} navigate={navigate} />
      }

      {/* BLOCK 3: Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-10 gap-6">
        <div className="xl:col-span-7">
          <Panel title="告警趋势（近14天）" subtitle="每日新增与已解决对比">
            {loading ? <SkeletonBlock height={340} /> : <AlertTrendChart data={trendData} categories={catBarData} />}
          </Panel>
        </div>
        <div className="xl:col-span-3 space-y-6">
          <Panel title="最新告警" actionLabel="查看全部"
            onAction={function() { navigate('/alerts'); }} badge={unresolvedAlerts.length}>
            {loading ? <SkeletonBlock height={240} /> :
              <LiveAlertList alerts={unresolvedAlerts.slice(0, 8)} onItemClick={openAlertDetail} />}
          </Panel>
          <Panel title="设备状态" subtitle={'在线率 ' + deviceOnlinePct + '%'}
            actionLabel="查看设备"
            onAction={function() { navigate('/devices'); }}>
            {loading ? <SkeletonBlock height={220} /> :
              <DeviceDonutChart data={deviceDonutData} offlineRooms={deviceStats?.offlineRooms ?? 0}
                onNavigate={navigate} />}
          </Panel>
        </div>
      </div>

      {/* BLOCK 4: Secondary */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <Panel title="房间入住态势"
          subtitle={'总 ' + rooms.length + ' 房 · 空 ' + (metrics?.emptyRooms ?? 0) + ' · 占 ' + (metrics?.occupiedRooms ?? 0)}
          actionLabel="房间管理" onAction={function() { navigate('/rooms'); }}>
          {loading ? <SkeletonBlock height={260} /> :
            <RoomOccupancy floors={floorEntries} totalRooms={rooms.length} onNavigate={navigate} />}
        </Panel>

        <Panel title="任务状态分布" subtitle={'共 ' + tasks.length + ' 个任务'}
          actionLabel="任务管理" onAction={function() { navigate('/tasks'); }}>
          {loading ? <SkeletonBlock height={260} /> :
            <TaskDistribution barData={taskBarData} pendingTasks={pendingTasks}
              inProgressTasks={inProgressTasks} tasks={tasks} navigate={navigate} />}
        </Panel>

        <Panel title="今日待办事项" actionLabel="+新建"
          onAction={function() { navigate('/tasks?mode=create'); }}>
          {loading ? <SkeletonBlock height={260} /> :
            <TodoKanban pendingItems={pendingTasks.slice(0, 5)}
              inProgressItems={inProgressTasks.slice(0, 5)}
              completedItems={completedToday.slice(0, 5)} navigate={navigate} />}
        </Panel>
      </div>

      {/* BLOCK 5: Activity Timeline */}
      <Panel title="最近活动" actionLabel="查看全部日志"
        onAction={function() { navigate('/audit-logs'); }}>
        {loading ? <SkeletonBlock height={160} /> : <ActivityFeed logs={auditLogs} />}
      </Panel>

      {/* Error banner */}
      {error && (
        <div className="fixed bottom-6 right-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 z-50">
          <span>{error}</span>
          <button onClick={handleRefresh} className="text-red-600 font-medium hover:text-red-800 underline">重试</button>
        </div>
      )}

      {/* Alert Detail Modal */}
      {alertDetail && (
        <AlertDetailModal alert={alertDetail} onClose={function() { setAlertDetail(null); }} navigate={navigate} />
      )}
    </div>
  );
}

/* ==================== SUB-COMPONENTS ==================== */

/* --- Block 1: Header --- */
function HeaderSection(props: {
  greeting: string; userName: string; currentTime: Date;
  pendingCount: number; onRefresh: () => void; refreshing: boolean;
  onNewTask: () => void; onViewAlerts: () => void;
}) {
  var timeStr = props.currentTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  var dateStr = props.currentTime.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">运营总览</h1>
        <p className="text-sm text-gray-500 mt-1">{props.greeting}，{props.userName}</p>
        <p className="text-xs text-gray-400 mt-0.5">{dateStr} {timeStr}</p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={props.onNewTask}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors text-sm font-medium flex items-center gap-1.5 shadow-sm cursor-pointer">
          <Plus size={16} /> 新建任务
        </button>
        <button onClick={props.onViewAlerts}
          className={'relative px-4 py-2 rounded-lg border text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ' +
            (props.pendingCount > 0
              ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 animate-pulse'
              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50')}>
          <Bell size={16} /> 查看告警
          {props.pendingCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-sm">
              {props.pendingCount > 99 ? '99+' : props.pendingCount}
            </span>
          )}
        </button>
        <button onClick={props.onRefresh} disabled={props.refreshing}
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 active:bg-gray-100 transition-colors text-gray-500 disabled:opacity-50 cursor-pointer"
          title="刷新数据">
          <RefreshCw size={18} className={(props.refreshing ? 'animate-spin' : '')} />
        </button>
      </div>
    </div>
  );
}

/* --- Block 2: KPI Cards --- */
function KpiCards(props: { metrics: Metrics; deviceOnlinePct: number; tasks: Task[]; navigate: (to: string) => void }) {
  var m = props.metrics;
  var inProgressCount = props.tasks.filter(function(t) { return t.status === 'in_progress'; }).length;
  var completedTodayCount = props.tasks.filter(function(t) {
    if (t.status !== 'completed') return false;
    if (!t.completedAt) return false;
    return new Date(t.completedAt).toDateString() === new Date().toDateString();
  }).length;

  var cards: Array<{
    icon: React.ComponentType<{ size?: number; className?: string }>;
    iconBg: string; iconColor: string; label: string; value: number; suffix?: string;
    subText: string; accent: string; pulse?: boolean; navTo: string;
  }> = [
    { icon: Users, iconBg: 'bg-blue-100', iconColor: 'text-blue-600', label: '在院老人总数', value: m.totalElderly,
      subText: '实时监控 ' + m.onlineMonitoring + ' 人', accent: 'border-l-blue-400', navTo: '/elderly' },
    { icon: AlertTriangle, iconBg: 'bg-red-100', iconColor: 'text-red-600', label: '今日新增告警',
      value: m.todayHighRiskAlerts + m.currentAlerts, subText: '其中紧急 ' + m.todayHighRiskAlerts + ' 条',
      accent: 'border-l-red-400', navTo: '/alerts' },
    { icon: Bell, iconBg: 'bg-orange-100', iconColor: 'text-orange-600', label: '未处理告警',
      value: m.currentAlerts, subText: m.currentAlerts > 0 ? '需及时关注' : '暂无待处理',
      accent: 'border-l-orange-400', pulse: m.currentAlerts > 0, navTo: '/alerts?status=pending' },
    { icon: Wifi, iconBg: 'bg-green-100', iconColor: 'text-green-600', label: '设备在线率',
      value: props.deviceOnlinePct, suffix: '%',
      subText: '离线 ' + ((m.totalRadar + m.totalBracelet) - (m.onlineRadar + m.onlineBracelet)) + ' 台',
      accent: 'border-l-green-400', navTo: '/devices' },
    { icon: RotateCw, iconBg: 'bg-blue-100', iconColor: 'text-blue-600', label: '进行中任务',
      value: inProgressCount, subText: '共 ' + props.tasks.length + ' 个任务',
      accent: 'border-l-blue-400', navTo: '/tasks?status=in_progress' },
    { icon: CheckCircle2, iconBg: 'bg-green-100', iconColor: 'text-green-600', label: '今日已完成',
      value: completedTodayCount,
      subText: '完成率 ' + (props.tasks.length > 0 ? Math.round((completedTodayCount / props.tasks.length) * 100) : 0) + '%',
      accent: 'border-l-green-400', navTo: '/tasks?status=completed' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map(function(card, idx) { return <KpiCard key={card.label} card={card} index={idx} navigate={props.navigate} />; })}
    </div>
  );
}

function KpiCard({ card, index, navigate }: {
  card: {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    iconBg: string; iconColor: string; label: string; value: number; suffix?: string;
    subText: string; accent: string; pulse?: boolean; navTo: string;
  }; index: number; navigate: (to: string) => void;
}) {
  var displayVal = useCountUp(card.value);
  return (
    <div onClick={function() { navigate(card.navTo); }}
      className={
        'bg-white rounded-xl p-4 shadow-sm border-l-4 ' + card.accent +
        ' hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group'
      }
      style={{ animationDelay: (index * 60) + 'ms' }}
      role="button" tabIndex={0}
      onKeyDown={function(e) { if (e.key === 'Enter') navigate(card.navTo); }}
      title="点击查看详情">
      <div className="flex items-start justify-between mb-2">
        <div className={[card.iconBg, card.iconColor, 'p-2.5 rounded-lg'].join(' ')}><card.icon size={20} /></div>
        {card.pulse && <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mt-2" />}
        <ExternalLink size={14} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
      </div>
      <div className="mt-2">
        <div className="text-2xl font-bold text-gray-800 tracking-tight tabular-nums leading-none">
          {displayVal}{card.suffix || ''}
        </div>
        <div className="text-xs text-gray-500 mt-1 truncate">{card.label}</div>
      </div>
      <div className="mt-2 text-xs text-gray-400 truncate group-hover:text-gray-500 transition-colors">{card.subText}</div>
    </div>
  );
}

function KpiSkeleton() {
  return <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">{Array.from({ length: 6 }, function(_, i) { return <SkeletonCard key={i} />; })}</div>;
}

/* --- Panel wrapper --- */
function Panel({ children, title, subtitle, actionLabel, badge, onAction }: {
  children: React.ReactNode; title: string; subtitle?: string;
  actionLabel?: string; badge?: number; onAction?: () => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {onAction && actionLabel && (
            <button onClick={onAction}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 cursor-pointer hover:underline transition-colors">
              {actionLabel} <ArrowRight size={13} />
            </button>
          )}
          {badge !== undefined && badge > 0 && (
            <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-semibold rounded-full">{badge}</span>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/* --- Block 3 Left: Alert Trend Chart --- */
function AlertTrendChart({ data, categories }: { data: { date: string; alerts: number; resolved: number }[]; categories: { name: string; count: number }[] }) {
  return (
    <div className="p-4 space-y-4">
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="alertGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} stroke="#d1d5db" />
          <YAxis fontSize={11} tickLine={false} axisLine={false} stroke="#d1d5db" width={28} />
          <Tooltip contentStyle={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: 'none', padding: '8px 12px' }}
            labelStyle={{ fontWeight: 600, fontSize: 12 }} />
          <Legend verticalAlign="top" align="right" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="alerts" name="新增告警" stroke="#8B5CF6" strokeWidth={2} fill="url(#alertGrad)" />
          <Bar dataKey="resolved" name="已解决" fill="#10B981" radius={[3, 3, 0, 0]} maxBarSize={16} opacity={0.85} />
        </AreaChart>
      </ResponsiveContainer>
      {categories.length > 0 && (
        <div>
          <div className="text-xs text-gray-400 mb-2">告警类别分布</div>
          <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
            {categories.map(function(cat) {
              var ratio = cat.count / categories.reduce(function(s, c) { return s + c.count; }, 0) * 100;
              return (
                <div key={cat.name} className="relative group" style={{ width: ratio + '%' }}>
                  <div className="h-full" style={{
                    backgroundColor: ['#EF4444','#F59E0B','#3B82F6','#8B5CF6','#10B981'][categories.indexOf(cat) % 5]
                  }} />
                  <div className="hidden group-hover:block absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap z-10">
                    {cat.name}: {cat.count}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-3 mt-1.5 flex-wrap">
            {categories.map(function(cat) {
              return <span key={cat.name} className="text-[10px] text-gray-500">{cat.name} ({cat.count})</span>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* --- Block 3 Right Top: Live Alerts List --- */
function LiveAlertList({ alerts, onItemClick }: { alerts: AlertItem[]; onItemClick: (id: string) => void }) {
  if (alerts.length === 0) {
    return (
      <div className="py-12 text-center text-gray-400">
        <CheckCircle2 size={32} className="mx-auto mb-2 text-green-400" />
        <p className="text-sm">当前无活跃告警，一切正常</p>
      </div>
    );
  }
  return (
    <div className="divide-y divide-gray-50 max-h-60 overflow-y-auto">
      {alerts.map(function(a) {
        var lvl = LEVEL_CONFIG[a.level] || LEVEL_CONFIG.low;
        var isCritical = a.level === 'critical' || a.level === 'high';
        return (
          <div key={a.id} onClick={function() { onItemClick(a.id); }}
            className={'px-4 py-2.5 hover:bg-blue-50 cursor-pointer transition-colors relative ' + (isCritical ? '' : '')}>
            {isCritical && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />}
            <div className="flex items-center gap-2 mb-0.5">
              <span className={'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ' + lvl.bg}>{lvl.label}</span>
              <span className="text-xs text-gray-700 font-medium truncate">{ALERT_TYPE_MAP[a.type] || a.type}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-gray-400 truncate mr-2">
                {(a.room?.roomNumber || a.room?.number || '') + ' ' + (a.elderly?.name || a.message)}
              </span>
              <span className="text-[10px] text-gray-300 whitespace-nowrap ml-auto">{formatTime(a.createdAt)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* --- Block 3 Right Bottom: Device Donut --- */
function DeviceDonutChart({ data, offlineRooms, onNavigate }: {
  data: { name: string; value: number; fill: string }[]; offlineRooms: number;
  onNavigate: (to: string) => void;
}) {
  if (data.length === 0) {
    return (
      <div className="py-10 text-center text-gray-400">
        <Wifi size={28} className="mx-auto mb-2 text-gray-300" /><p className="text-sm">暂无设备数据</p>
      </div>
    );
  }
  function handleClick(entry: { name: string }) {
    if (entry.name.indexOf('离线') >= 0 || entry.name.indexOf('低电量') >= 0) {
      onNavigate('/devices?status=offline');
    } else if (entry.name.indexOf('雷达') >= 0) {
      onNavigate('/devices?type=radar');
    } else if (entry.name.indexOf('手环') >= 0) {
      onNavigate('/devices?type=bracelet');
    } else { onNavigate('/devices'); }
  }
  return (
    <div className="p-4">
      <div className="flex items-center justify-center">
        <ResponsiveContainer width={130} height={130}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={42} outerRadius={58}
              dataKey="value" strokeWidth={2} stroke="#fff"
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={function(_e: any, entry: any) { handleClick(entry); }} cursor="pointer">
              {data.map(function(entry, i) { return <Cell key={i} fill={entry.fill} />; })}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', padding: '6px 10px', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
        {data.map(function(d) {
          return (
            <div key={d.name} onClick={function() { handleClick(d); }}
              className="flex items-center gap-1.5 text-xs cursor-pointer hover:bg-gray-50 rounded px-1 -mx-1 py-0.5 transition-colors">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.fill }} />
              <span className="text-gray-600">{d.name}</span>
              <span className="ml-auto font-medium text-gray-800 tabular-nums">{d.value}</span>
            </div>
          );
        })}
      </div>
      {offlineRooms > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 text-[11px] text-orange-600">
          离线设备涉及 {offlineRooms} 个房间
        </div>
      )}
    </div>
  );
}

/* --- Block 4 Left: Room Occupancy --- */
function RoomOccupancy({ floors, totalRooms, onNavigate }: {
  floors: [string, { total: number; occupied: number }][]; totalRooms: number;
  onNavigate: (to: string) => void;
}) {
  if (floors.length === 0) return <EmptyState icon={Home} message="暂无房间数据" />;
  var _maxOccupy = Math.max.apply(null, floors.map(function(f) { return f[1].total; }));

  return (
    <div className="p-4 space-y-3">
      {floors.map(function(f) {
        var rate = f[1].total > 0 ? Math.round((f[1].occupied / f[1].total) * 100) : 0;
        var isFull = f[1].occupied >= f[1].total;
        return (
          <div key={f[0]} onClick={function() { onNavigate('/rooms?floor=' + f[0]); }}
            className="group cursor-pointer" role="button" tabIndex={0}
            onKeyDown={function(e) { if (e.key === 'Enter') onNavigate('/rooms?floor=' + f[0]); }}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-600 transition-colors">{f[0]}楼</span>
              <span className={'text-[11px] tabular-nums ' + (isFull ? 'font-semibold text-orange-600' : 'text-gray-500')}>
                {f[1].occupied}/{f[1].total} ({rate}%){isFull ? ' 满员' : ''}
              </span>
            </div>
            <div className="relative h-6 bg-gray-100 rounded overflow-hidden">
              <div className={'absolute inset-y-0 left-0 rounded transition-all duration-500 ' + (isFull ? 'bg-orange-400' : 'bg-blue-400')}
                style={{ width: rate + '%' }} />
              <div className="absolute inset-0 flex items-center justify-end pr-2 pointer-events-none">
                <span className="text-[10px] text-white font-medium drop-shadow-sm opacity-80">{rate}%</span>
              </div>
            </div>
          </div>
        );
      })}
      <div className="pt-2 border-t border-gray-100 flex justify-between text-[11px] text-gray-400">
        <span>总计 {totalRooms} 房</span>
        <button onClick={function() { onNavigate('/rooms'); }} className="hover:text-blue-500 cursor-pointer transition-colors">查看全部 &rarr;</button>
      </div>
    </div>
  );
}

/* --- Block 4 Middle: Task Distribution --- */
function TaskDistribution({ barData, pendingTasks, inProgressTasks, tasks, navigate }: {
  barData: { name: string; value: number; pct: number; color: string }[];
  pendingTasks: Task[]; inProgressTasks: Task[]; tasks: Task[];
  navigate: (to: string) => void;
}) {
  if (barData.length === 0) return <EmptyState icon={ClipboardList} message="暂无任务数据" />;
  var dueSoon = tasks.filter(function(t) {
    if (!t.deadline || t.status === 'completed' || t.status === 'cancelled') return false;
    return (new Date(t.deadline).getTime() - Date.now()) < 7200000;
  });
  var statusLabels: Record<string, string> = { pending: '待处理', in_progress: '进行中', completed: '已完成', cancelled: '已取消' };

  return (
    <div className="p-4 space-y-4">
      <div className="space-y-2.5">
        {barData.map(function(d) {
          return (
            <div key={d.name} onClick={function() { navigate('/tasks?status=' + d.name); }}
              className="cursor-pointer group" role="button" tabIndex={0}
              onKeyDown={function(e) { if (e.key === 'Enter') navigate('/tasks?status=' + d.name); }}>
              <div className="flex justify-between items-center mb-0.5">
                <span className="text-xs text-gray-600 group-hover:text-blue-600 transition-colors">{statusLabels[d.name] || d.name}</span>
                <span className="text-xs font-medium text-gray-800 tabular-nums">
                  {d.value} <span className="text-gray-400 font-normal">({d.pct}%)</span>
                </span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700 group-hover:brightness-110"
                  style={{ width: d.pct + '%', background: d.color }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="space-y-1.5 pt-2 border-t border-gray-100">
        {dueSoon.length > 0 && (
          <button onClick={function() { navigate('/tasks?due_soon=true'); }}
            className="w-full flex items-center gap-1.5 text-[11px] text-orange-600 bg-orange-50 px-2 py-1.5 rounded hover:bg-orange-100 transition-colors cursor-pointer text-left">
            <Clock size={12} /> 即将到期: {dueSoon.length} 个任务 &rarr;
          </button>
        )}
        <div className="text-[11px] text-gray-400">
          待处理 {pendingTasks.length} 项 &middot; 进行中 {inProgressTasks.length} 项
        </div>
      </div>
    </div>
  );
}

/* --- Block 4 Right: Todo Kanban --- */
function TodoKanban({ pendingItems, inProgressItems, completedItems, navigate }: {
  pendingItems: Task[]; inProgressItems: Task[]; completedItems: Task[];
  navigate: (to: string) => void;
}) {
  var hasContent = pendingItems.length > 0 || inProgressItems.length > 0 || completedItems.length > 0;
  if (!hasContent) {
    return (
      <div className="py-10 text-center text-gray-400">
        <CheckCircle2 size={28} className="mx-auto mb-2 text-green-400" />
        <p className="text-sm">今日任务已全部完成！</p>
      </div>
    );
  }
  var cols: Array<{ label: string; items: Task[]; dotColor: string; count: number }> = [
    { label: '待处理', items: pendingItems, dotColor: 'bg-gray-400', count: pendingItems.length },
    { label: '进行中', items: inProgressItems, dotColor: 'bg-blue-400', count: inProgressItems.length },
    { label: '已完成', items: completedItems, dotColor: 'bg-green-400', count: completedItems.length },
  ];
  return (
    <div className="p-4 grid grid-cols-3 gap-2">
      {cols.map(function(col) {
        return (
          <div key={col.label} className="min-w-0">
            <div className="flex items-center gap-1 mb-2">
              <span className={'w-1.5 h-1.5 rounded-full ' + col.dotColor} />
              <span className="text-[11px] font-medium text-gray-600">{col.label}</span>
              <span className="ml-auto text-[10px] text-gray-400 tabular-nums">({col.count})</span>
            </div>
            <div className="space-y-1">
              {col.items.length === 0 && <div className="text-[10px] text-gray-300 py-3 text-center">-</div>}
              {col.items.map(function(item) {
                return (
                  <div key={item.id} onClick={function() { navigate('/tasks?id=' + item.id); }}
                    className="group p-1.5 rounded hover:bg-blue-50 cursor-pointer transition-colors"
                    role="button" tabIndex={0}
                    onKeyDown={function(e) { if (e.key === 'Enter') navigate('/tasks?id=' + item.id); }}>
                    <div className="text-[11px] text-gray-700 truncate font-medium group-hover:text-blue-600">
                      {item.title.length > 8 ? item.title.slice(0, 8) + '...' : item.title}
                    </div>
                    <div className="text-[10px] text-gray-400 truncate">{item.assignee?.name || item.assignedTo}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* --- Block 5: Activity Feed --- */
function ActivityFeed({ logs }: { logs: AuditLog[] }) {
  if (logs.length === 0) return <EmptyState icon={Clock} message="暂无最新动态" />;
  function getDotColor(action: string): string {
    if (/alert|alarm|warn/i.test(action)) return COLORS.red;
    if (/login|logout/i.test(action)) return COLORS.purple;
    if (/creat|add|new/i.test(action)) return COLORS.green;
    if (/delet|remove/i.test(action)) return COLORS.red;
    if (/update|edit|modif|patch/i.test(action)) return COLORS.blue;
    return COLORS.gray;
  }
  return (
    <div className="px-5 py-3">
      <div className="relative">
        <div className="absolute left-2.5 top-1.5 bottom-1.5 w-px bg-gray-200" />
        <div className="space-y-0">
          {logs.map(function(log) {
            var t = new Date(log.createdAt);
            var timeStr = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
            return (
              <div key={log.id} className="relative pl-7 pb-3 last:pb-0 group">
                <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                  style={{ backgroundColor: getDotColor(log.action) }} />
                <div className="flex items-baseline gap-2">
                  <span className="text-[11px] text-gray-400 font-mono w-9 shrink-0">{timeStr}</span>
                  <span className="text-xs text-gray-700 group-hover:text-gray-900 truncate">
                    {(log.user?.name || '系统') + ': ' + (log.details || log.action)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --- Empty state --- */
function EmptyState({ icon: Icon, message }: { icon: React.ComponentType<{ size?: number; className?: string }>; message: string }) {
  return (
    <div className="py-10 text-center text-gray-400">
      <Icon size={28} className="mx-auto mb-2 text-gray-300" /><p className="text-sm">{message}</p>
    </div>
  );
}

/* ==================== ALERT DETAIL MODAL ==================== */

function AlertDetailModal({ alert, onClose, navigate }: {
  alert: AlertItem; onClose: () => void; navigate: (to: string) => void;
}) {
  var lvl = LEVEL_CONFIG[alert.level] || LEVEL_CONFIG.low;
  var alertType = ALERT_TYPE_MAP[alert.type] || alert.type;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className={'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ' + lvl.bg}>{lvl.label}</span>
            <h2 className="text-base font-bold text-gray-800">{alertType}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none p-1">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <div className="text-sm text-gray-700 leading-relaxed">{alert.message || alertType}</div>
          {alert.confidence != null && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500">置信度:</span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: Math.round(alert.confidence * 100) + '%' }} />
              </div>
              <span className="font-medium text-gray-700 tabular-nums">{Math.round(alert.confidence * 100)}%</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <InfoRow label="房间" value={(alert.room?.roomNumber || alert.room?.number || '-')} />
            <InfoRow label="关联老人" value={alert.elderly?.name || '-'} />
            <InfoRow label="告警级别" value={lvl.label} />
            <InfoRow label="创建时间" value={new Date(alert.createdAt).toLocaleString('zh-CN')} mono />
          </div>
          {alert.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
              <span className="font-medium">备注: </span>{alert.notes}
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-3">
          <button onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-sm transition-colors">关闭</button>
          <button onClick={function() { onClose(); navigate('/alerts?id=' + alert.id); }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition-colors flex items-center gap-1.5">
            <ExternalLink size={14} /> 前往告警页面
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div><div className="text-xs text-gray-500">{label}</div><div className={'font-medium mt-0.5 text-gray-800 ' + (mono ? 'font-mono text-xs' : '')}>{value}</div></div>
  );
}
