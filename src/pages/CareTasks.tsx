import { motion } from 'framer-motion';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  Pill,
  Activity,
  CalendarDays,
  User,
  MapPin,
  Filter,
  Search,
  ChevronRight,
  Plus,
  RotateCcw,
  Timer,
  AlertTriangle,
} from 'lucide-react';
import { Panel, StatCard, RiskIndicator } from '@/components/common';
import { BarChart, PieChart } from '@/components/charts';
import { mockCareTasks, mockElderly } from '@/data/mock';
import { useState } from 'react';
import type { CareTask } from '@/types';

interface CareTasksProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function CareTasks({ onNavigate }: CareTasksProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [filterType, setFilterType] = useState<'all' | 'routine' | 'alert' | 'medication' | 'check'>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high' | 'urgent'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState<CareTask | null>(null);
  const [tasks, setTasks] = useState(mockCareTasks);

  const pendingCount = mockCareTasks.filter(t => t.status === 'pending').length;
  const inProgressCount = mockCareTasks.filter(t => t.status === 'in_progress').length;
  const completedCount = mockCareTasks.filter(t => t.status === 'completed').length;
  const urgentCount = mockCareTasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length;

  const filteredTasks = tasks.filter(task => {
    if (filterStatus !== 'all' && task.status !== filterStatus) return false;
    if (filterType !== 'all' && task.type !== filterType) return false;
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        (task.elderlyName && task.elderlyName.toLowerCase().includes(q)) ||
        task.assignedTo.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const tasksByType = [
    { name: '常规护理', value: mockCareTasks.filter(t => t.type === 'routine').length, color: '#3b82f6' },
    { name: '告警处置', value: mockCareTasks.filter(t => t.type === 'alert').length, color: '#ef4444' },
    { name: '用药管理', value: mockCareTasks.filter(t => t.type === 'medication').length, color: '#22c55e' },
    { name: '体征复查', value: mockCareTasks.filter(t => t.type === 'check').length, color: '#eab308' },
  ];

  const tasksByAssignee = [
    { name: '李护士', value: mockCareTasks.filter(t => t.assignedTo === '李护士').length, color: '#06b6d4' },
    { name: '张护士', value: mockCareTasks.filter(t => t.assignedTo === '张护士').length, color: '#8b5cf6' },
    { name: '王护士', value: mockCareTasks.filter(t => t.assignedTo === '王护士').length, color: '#f97316' },
  ];

  const getTypeLabel = (type: CareTask['type']) => {
    const map: Record<string, string> = { routine: '常规护理', alert: '告警处置', medication: '用药管理', check: '体征复查' };
    return map[type] || type;
  };

  const getTypeIcon = (type: CareTask['type']) => {
    const map: Record<string, React.ReactNode> = {
      routine: <CalendarDays className="w-3.5 h-3.5" />,
      alert: <AlertCircle className="w-3.5 h-3.5" />,
      medication: <Pill className="w-3.5 h-3.5" />,
      check: <Activity className="w-3.5 h-3.5" />,
    };
    return map[type];
  };

  const getTypeColor = (type: CareTask['type']) => {
    const map: Record<string, string> = {
      routine: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      alert: 'bg-red-500/20 text-red-400 border-red-500/30',
      medication: 'bg-green-500/20 text-green-400 border-green-500/30',
      check: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    };
    return map[type];
  };

  const getPriorityLabel = (priority: CareTask['priority']) => {
    const map: Record<string, string> = { low: '低', medium: '中', high: '高', urgent: '紧急' };
    return map[priority] || priority;
  };

  const getPriorityColor = (priority: CareTask['priority']) => {
    const map: Record<string, string> = {
      low: 'bg-gray-500/20 text-gray-400',
      medium: 'bg-blue-500/20 text-blue-400',
      high: 'bg-orange-500/20 text-orange-400',
      urgent: 'bg-red-500/20 text-red-400 animate-pulse',
    };
    return map[priority];
  };

  const getStatusLabel = (status: CareTask['status']) => {
    const map: Record<string, string> = { pending: '待处理', in_progress: '进行中', completed: '已完成' };
    return map[status] || status;
  };

  const getStatusColor = (status: CareTask['status']) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400',
      in_progress: 'bg-cyan-500/20 text-cyan-400',
      completed: 'bg-green-500/20 text-green-400',
    };
    return map[status];
  };

  const getStatusIcon = (status: CareTask['status']) => {
    const map: Record<string, React.ReactNode> = {
      pending: <Clock className="w-3.5 h-3.5" />,
      in_progress: <Timer className="w-3.5 h-3.5" />,
      completed: <CheckCircle2 className="w-3.5 h-3.5" />,
    };
    return map[status];
  };

  const isOverdue = (task: CareTask) => {
    if (task.status === 'completed' || !task.deadline) return false;
    return new Date(task.deadline) < new Date();
  };

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-cyan-400" />
          护理任务管理
        </h2>
        <button onClick={() => alert('新建任务功能开发中')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm">
          <Plus className="w-4 h-4" />
          新建任务
        </button>
      </div>

      <div className="grid grid-cols-6 gap-4">
        <StatCard
          title="待处理"
          value={pendingCount}
          unit="项"
          icon={<Clock className="w-5 h-5" />}
          status={pendingCount > 3 ? 'warning' : 'normal'}
        />
        <StatCard
          title="进行中"
          value={inProgressCount}
          unit="项"
          icon={<Timer className="w-5 h-5" />}
          status="normal"
        />
        <StatCard
          title="已完成"
          value={completedCount}
          unit="项"
          icon={<CheckCircle2 className="w-5 h-5" />}
          status="normal"
          trend="up"
          trendValue="今日"
        />
        <StatCard
          title="紧急任务"
          value={urgentCount}
          unit="项"
          icon={<AlertTriangle className="w-5 h-5" />}
          status={urgentCount > 0 ? 'danger' : 'normal'}
        />
        <StatCard
          title="今日总任务"
          value={mockCareTasks.length}
          unit="项"
          icon={<ClipboardList className="w-5 h-5" />}
          status="normal"
        />
        <StatCard
          title="完成率"
          value={Math.round(completedCount / mockCareTasks.length * 100)}
          unit="%"
          icon={<CheckCircle2 className="w-5 h-5" />}
          status={completedCount / mockCareTasks.length >= 0.5 ? 'normal' : 'warning'}
        />
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3 space-y-4">
          <Panel title="任务类型分布" icon={<ClipboardList className="w-4 h-4" />}>
            <PieChart data={tasksByType} height={160} innerRadius={35} outerRadius={65} />
            <div className="px-4 pb-4 space-y-2">
              {tasksByType.map(item => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">{item.name}</span>
                  <span className="text-white font-mono-num">{item.value}项</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="人员任务分配" icon={<User className="w-4 h-4" />}>
            <BarChart data={tasksByAssignee} height={120} barSize={30} />
            <div className="px-4 pb-4 space-y-2">
              {tasksByAssignee.map(item => {
                const pending = mockCareTasks.filter(t => t.assignedTo === item.name && t.status === 'pending').length;
                const inProg = mockCareTasks.filter(t => t.assignedTo === item.name && t.status === 'in_progress').length;
                return (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">{item.name}</span>
                    <div className="flex items-center gap-2">
                      {pending > 0 && <span className="text-yellow-400">{pending}待处理</span>}
                      {inProg > 0 && <span className="text-cyan-400">{inProg}进行中</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="筛选条件" icon={<Filter className="w-4 h-4" />}>
            <div className="p-4 space-y-3">
              <div>
                <div className="text-xs text-gray-500 mb-1.5">搜索</div>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    placeholder="任务/老人/负责人"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500 mb-1.5">状态</div>
                <div className="flex flex-wrap gap-1">
                  {[
                    { id: 'all', label: '全部' },
                    { id: 'pending', label: '待处理' },
                    { id: 'in_progress', label: '进行中' },
                    { id: 'completed', label: '已完成' },
                  ].map(s => (
                    <button
                      key={s.id}
                      onClick={() => setFilterStatus(s.id as typeof filterStatus)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filterStatus === s.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500 mb-1.5">类型</div>
                <div className="flex flex-wrap gap-1">
                  {[
                    { id: 'all', label: '全部' },
                    { id: 'routine', label: '常规' },
                    { id: 'alert', label: '告警' },
                    { id: 'medication', label: '用药' },
                    { id: 'check', label: '复查' },
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setFilterType(t.id as typeof filterType)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filterType === t.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500 mb-1.5">优先级</div>
                <div className="flex flex-wrap gap-1">
                  {[
                    { id: 'all', label: '全部' },
                    { id: 'urgent', label: '紧急' },
                    { id: 'high', label: '高' },
                    { id: 'medium', label: '中' },
                    { id: 'low', label: '低' },
                  ].map(p => (
                    <button
                      key={p.id}
                      onClick={() => setFilterPriority(p.id as typeof filterPriority)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filterPriority === p.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
        </div>

        <div className="col-span-5">
          <Panel
            title={`任务列表 (${filteredTasks.length}项)`}
            icon={<ClipboardList className="w-4 h-4" />}
            className="h-full"
          >
            <div className="p-4 space-y-2">
              {filteredTasks.length > 0 ? filteredTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  onClick={() => setSelectedTask(selectedTask?.id === task.id ? null : task)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedTask?.id === task.id
                      ? 'bg-cyan-500/10 border-cyan-500/50'
                      : isOverdue(task)
                        ? 'bg-red-500/5 border-red-500/30 hover:border-red-500/50'
                        : 'bg-slate-800/50 border-slate-700/50 hover:border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${getTypeColor(task.type)}`}>
                        {getTypeIcon(task.type)}
                        {getTypeLabel(task.type)}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${getPriorityColor(task.priority)}`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                      {isOverdue(task) && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400 animate-pulse">
                          已超时
                        </span>
                      )}
                    </div>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${getStatusColor(task.status)}`}>
                      {getStatusIcon(task.status)}
                      {getStatusLabel(task.status)}
                    </span>
                  </div>

                  <div className="text-sm font-medium text-white mb-1">{task.title}</div>
                  <div className="text-xs text-gray-400 line-clamp-1">{task.description}</div>

                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {task.assignedTo}
                    </span>
                    {task.elderlyName && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {task.elderlyName}
                      </span>
                    )}
                    {task.roomNumber && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {task.roomNumber}室
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {task.createdAt.split(' ')[1]}
                    </span>
                    {task.deadline && task.status !== 'completed' && (
                      <span className={`flex items-center gap-1 ${isOverdue(task) ? 'text-red-400' : ''}`}>
                        <Timer className="w-3 h-3" />
                        截止 {task.deadline.split(' ')[1]}
                      </span>
                    )}
                  </div>
                </motion.div>
              )) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <ClipboardList className="w-12 h-12 mb-4 opacity-30" />
                  <p>暂无符合条件的任务</p>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="col-span-4 space-y-4">
          {selectedTask ? (
            <>
              <Panel
                title="任务详情"
                icon={<ClipboardList className="w-4 h-4" />}
                glowColor={selectedTask.priority === 'urgent' ? 'red' : selectedTask.priority === 'high' ? 'orange' : 'cyan'}
              >
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${getTypeColor(selectedTask.type)}`}>
                        {getTypeIcon(selectedTask.type)}
                        {getTypeLabel(selectedTask.type)}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${getPriorityColor(selectedTask.priority)}`}>
                        {getPriorityLabel(selectedTask.priority)}优先级
                      </span>
                    </div>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${getStatusColor(selectedTask.status)}`}>
                      {getStatusIcon(selectedTask.status)}
                      {getStatusLabel(selectedTask.status)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedTask.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{selectedTask.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500 mb-1">负责人</div>
                      <div className="text-sm text-white flex items-center gap-2">
                        <User className="w-4 h-4 text-cyan-400" />
                        {selectedTask.assignedTo}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="text-xs text-gray-500 mb-1">创建时间</div>
                      <div className="text-sm text-white">{selectedTask.createdAt}</div>
                    </div>
                    {selectedTask.elderlyName && (
                      <div className="p-3 rounded-lg bg-slate-800/50">
                        <div className="text-xs text-gray-500 mb-1">关联老人</div>
                        <div className="text-sm text-cyan-400 cursor-pointer hover:underline"
                          onClick={() => onNavigate?.('elderly-detail', { elderlyId: selectedTask.elderlyId! })}
                        >
                          {selectedTask.elderlyName}
                        </div>
                      </div>
                    )}
                    {selectedTask.roomNumber && (
                      <div className="p-3 rounded-lg bg-slate-800/50">
                        <div className="text-xs text-gray-500 mb-1">房间号</div>
                        <div className="text-sm text-white flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-500" />
                          {selectedTask.roomNumber}室
                        </div>
                      </div>
                    )}
                    {selectedTask.deadline && (
                      <div className={`p-3 rounded-lg ${isOverdue(selectedTask) ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-800/50'}`}>
                        <div className="text-xs text-gray-500 mb-1">截止时间</div>
                        <div className={`text-sm ${isOverdue(selectedTask) ? 'text-red-400' : 'text-white'}`}>
                          {selectedTask.deadline}
                        </div>
                      </div>
                    )}
                    {selectedTask.completedAt && (
                      <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                        <div className="text-xs text-gray-500 mb-1">完成时间</div>
                        <div className="text-sm text-green-400">{selectedTask.completedAt}</div>
                      </div>
                    )}
                  </div>

                  {selectedTask.elderlyId && (() => {
                    const elderly = mockElderly.find(e => e.id === selectedTask.elderlyId);
                    if (!elderly) return null;
                    return (
                      <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-700/30">
                        <div className="text-xs text-gray-500 mb-2">老人信息</div>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center">
                            <span className="text-sm text-cyan-400">{elderly.name[0]}</span>
                          </div>
                          <div className="flex-1">
                            <div className="text-sm text-white">{elderly.name} · {elderly.age}岁</div>
                            <div className="text-xs text-gray-500">{elderly.roomNumber}室 · 护理{elderly.careLevel}级</div>
                          </div>
                          <RiskIndicator level={elderly.riskLevel} showLabel />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {elderly.medicalHistory.map((d, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded-full bg-orange-500/10 text-orange-400 text-xs">{d}</span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex gap-2">
                    {selectedTask.status === 'pending' && (
                      <>
                        <button onClick={() => {
                          setTasks(prev => prev.map(t => t.id === selectedTask.id ? {...t, status: 'in_progress' as const} : t));
                          setSelectedTask(prev => prev ? {...prev, status: 'in_progress' as const} : null);
                        }} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm">
                          <Timer className="w-4 h-4" />
                          开始处理
                        </button>
                        <button onClick={() => alert('转派功能开发中')} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-700/50 text-gray-400 hover:bg-slate-700/70 transition-colors text-sm">
                          <RotateCcw className="w-4 h-4" />
                          转派
                        </button>
                      </>
                    )}
                    {selectedTask.status === 'in_progress' && (
                      <>
                        <button onClick={() => {
                          const now = new Date().toLocaleString('zh-CN');
                          setTasks(prev => prev.map(t => t.id === selectedTask.id ? {...t, status: 'completed' as const, completedAt: now} : t));
                          setSelectedTask(prev => prev ? {...prev, status: 'completed' as const, completedAt: now} : null);
                        }} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors text-sm">
                          <CheckCircle2 className="w-4 h-4" />
                          完成任务
                        </button>
                        <button onClick={() => alert('转派功能开发中')} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-700/50 text-gray-400 hover:bg-slate-700/70 transition-colors text-sm">
                          <RotateCcw className="w-4 h-4" />
                          转派
                        </button>
                      </>
                    )}
                    {selectedTask.status === 'completed' && (
                      <div className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-green-500/10 text-green-400 text-sm">
                        <CheckCircle2 className="w-4 h-4" />
                        已完成 {selectedTask.completedAt && `· ${selectedTask.completedAt.split(' ')[1]}`}
                      </div>
                    )}
                  </div>
                </div>
              </Panel>

              {selectedTask.type === 'alert' && (
                <Panel title="关联告警" icon={<AlertCircle className="w-4 h-4" />} glowColor="red">
                  <div className="p-4">
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                      <div className="text-sm text-white">{selectedTask.description}</div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => onNavigate?.('alerts')}
                          className="text-xs text-red-400 hover:underline flex items-center gap-1"
                        >
                          查看告警详情 <ChevronRight className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onNavigate?.('video')}
                          className="text-xs text-purple-400 hover:underline flex items-center gap-1"
                        >
                          查看视频回放 <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Panel>
              )}

              {selectedTask.elderlyId && (
                <Panel title="快捷操作" icon={<Activity className="w-4 h-4" />}>
                  <div className="p-4 space-y-2">
                    <button
                      onClick={() => onNavigate?.('elderly-detail', { elderlyId: selectedTask.elderlyId! })}
                      className="w-full flex items-center gap-2 p-3 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors text-sm"
                    >
                      <User className="w-4 h-4" />
                      查看老人详情
                    </button>
                    <button
                      onClick={() => onNavigate?.('room-detail', { roomId: `R${selectedTask.roomNumber}` })}
                      className="w-full flex items-center gap-2 p-3 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors text-sm"
                    >
                      <MapPin className="w-4 h-4" />
                      查看房间详情
                    </button>
                    <button
                      onClick={() => onNavigate?.('health-records', { elderlyId: selectedTask.elderlyId! })}
                      className="w-full flex items-center gap-2 p-3 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors text-sm"
                    >
                      <Activity className="w-4 h-4" />
                      查看健康档案
                    </button>
                  </div>
                </Panel>
              )}
            </>
          ) : (
            <>
              <Panel title="紧急任务" icon={<AlertTriangle className="w-4 h-4" />} glowColor="red">
                <div className="p-4 space-y-2">
                  {mockCareTasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length > 0 ? (
                    mockCareTasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').map(task => (
                      <div
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 cursor-pointer hover:border-red-500/40 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-white">{task.title}</span>
                          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${getStatusColor(task.status)}`}>
                            {getStatusLabel(task.status)}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400">{task.description}</div>
                        <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                          <span>{task.assignedTo}</span>
                          {task.roomNumber && <span>{task.roomNumber}室</span>}
                          {task.deadline && (
                            <span className={isOverdue(task) ? 'text-red-400' : ''}>
                              截止 {task.deadline.split(' ')[1]}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500 text-sm">暂无紧急任务</div>
                  )}
                </div>
              </Panel>

              <Panel title="待处理任务" icon={<Clock className="w-4 h-4" />} glowColor="yellow">
                <div className="p-4 space-y-2">
                  {mockCareTasks.filter(t => t.status === 'pending').length > 0 ? (
                    mockCareTasks.filter(t => t.status === 'pending').map(task => (
                      <div
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:border-cyan-500/30 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs ${getTypeColor(task.type)}`}>
                              {getTypeIcon(task.type)}
                              {getTypeLabel(task.type)}
                            </span>
                            <span className="text-sm text-white">{task.title}</span>
                          </div>
                          <span className={`px-1.5 py-0.5 rounded text-xs ${getPriorityColor(task.priority)}`}>
                            {getPriorityLabel(task.priority)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span>{task.assignedTo}</span>
                          {task.roomNumber && <span>{task.roomNumber}室</span>}
                          {task.deadline && <span>截止 {task.deadline.split(' ')[1]}</span>}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500 text-sm">所有任务已处理</div>
                  )}
                </div>
              </Panel>

              <Panel title="今日已完成" icon={<CheckCircle2 className="w-4 h-4" />} glowColor="green">
                <div className="p-4 space-y-2">
                  {mockCareTasks.filter(t => t.status === 'completed').map(task => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="p-3 rounded-lg bg-green-500/5 border border-green-500/10 cursor-pointer hover:border-green-500/30 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-300">{task.title}</span>
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>{task.assignedTo}</span>
                        {task.completedAt && <span>完成于 {task.completedAt.split(' ')[1]}</span>}
                      </div>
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
