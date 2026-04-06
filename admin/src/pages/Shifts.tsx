import { useEffect, useState, useMemo } from 'react';
import { apiFetch } from '../api';
import { ChevronLeft, ChevronRight, Plus, X, AlertTriangle, AlertCircle, Users, BarChart3, Calendar } from 'lucide-react';

interface Shift {
  id: string;
  userId: string;
  shiftType: string;
  date: string;
  startTime: string;
  endTime: string;
  note: string | null;
  user: { id: string; name: string; role: string; avatar?: string };
}

interface Conflict {
  type: 'duplicate' | 'consecutive_night';
  userId: string;
  userName: string;
  details: string;
  severity: 'error' | 'warning';
}

interface StaffUser {
  id: string;
  name: string;
  role: string;
  phone: string;
  status: string;
}

interface Stats {
  month: string;
  totalShifts: number;
  totalNightShifts: number;
  avgShiftsPerUser: string;
  uniqueUsers: number;
  userStats: Array<{ userId: string; name: string; role: string; morning: number; afternoon: number; night: number; total: number }>;
}

type ViewMode = 'month' | 'week';

const SHIFT_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  morning: { bg: 'bg-orange-100', text: 'text-orange-700', label: '早班' },
  afternoon: { bg: 'bg-blue-100', text: 'text-blue-700', label: '中班' },
  night: { bg: 'bg-purple-100', text: 'text-purple-700', label: '夜班' },
};

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

function getMonthDays(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - startWeekday);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  return days;
}

function getWeekDays(date: Date): Date[] {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - diff);
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const dd = new Date(monday);
    dd.setDate(monday.getDate() + i);
    days.push(dd);
  }
  return days;
}

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isSameMonth(d: Date, year: number, month: number): boolean {
  return d.getFullYear() === year && d.getMonth() === month;
}

function isToday(d: Date): boolean {
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

export default function Shifts() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [showStats, setShowStats] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  const loadData = async () => {
    try {
      const [shiftData, staffData, conflictData, statsData] = await Promise.all([
        apiFetch<Shift[]>(`/shifts?month=${monthStr}`),
        apiFetch<StaffUser[]>('/users'),
        apiFetch<Conflict[]>(`/shifts/conflicts?month=${monthStr}`),
        apiFetch<Stats>(`/shifts/stats?month=${monthStr}`),
      ]);
      setShifts(shiftData);
      setStaff(staffData.filter(s => s.status === 'active' && ['caregiver', 'maintenance'].includes(s.role)));
      setConflicts(conflictData);
      setStats(statsData);
    } catch {}
  };

  useEffect(() => { loadData(); }, [monthStr]);

  const shiftsByDate = useMemo(() => {
    const map: Record<string, Shift[]> = {};
    for (const s of shifts) {
      const key = s.date.slice(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push(s);
    }
    return map;
  }, [shifts]);

  const staffShiftCount = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of shifts) {
      counts[s.userId] = (counts[s.userId] || 0) + 1;
    }
    return counts;
  }, [shifts]);

  const staffNightCount = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of shifts) {
      if (s.shiftType === 'night') counts[s.userId] = (counts[s.userId] || 0) + 1;
    }
    return counts;
  }, [shifts]);

  const monthDays = useMemo(() => getMonthDays(year, month), [year, month]);
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

  const navigateMonth = (delta: number) => {
    setCurrentDate(new Date(year, month + delta, 1));
  };

  const navigateWeek = (delta: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + delta * 7);
    setCurrentDate(d);
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    setShowDetailModal(true);
  };

  const dayShifts = selectedDate ? (shiftsByDate[selectedDate] || []) : [];

  const renderMonthCell = (d: Date) => {
    const key = dateKey(d);
    const dayShiftsList = shiftsByDate[key] || [];
    const inMonth = isSameMonth(d, year, month);
    const today = isToday(d);

    return (
      <div
        key={key}
        onClick={() => handleDayClick(key)}
        className={`min-h-[80px] border p-1 cursor-pointer transition-colors hover:bg-blue-50 ${
          !inMonth ? 'bg-gray-50 text-gray-300' : ''
        } ${today ? 'ring-2 ring-blue-500 ring-inset' : ''}`}
      >
        <div className={`text-xs font-medium mb-1 ${today ? 'text-blue-600' : ''}`}>
          {d.getDate()}
        </div>
        <div className="space-y-0.5">
          {dayShiftsList.slice(0, 3).map(s => (
            <div key={s.id} className={`text-[10px] px-1 py-0.5 rounded truncate ${SHIFT_COLORS[s.shiftType]?.bg || 'bg-gray-100'} ${SHIFT_COLORS[s.shiftType]?.text || 'text-gray-600'}`}>
              {SHIFT_COLORS[s.shiftType]?.label || s.shiftType}: {s.user?.name || '-'}
            </div>
          ))}
          {dayShiftsList.length > 3 && (
            <div className="text-[10px] text-gray-400 pl-1">+{dayShiftsList.length - 3}更多</div>
          )}
        </div>
      </div>
    );
  };

  const renderWeekCell = (d: Date, shiftType: string) => {
    const key = dateKey(d);
    const dayShiftsList = (shiftsByDate[key] || []).filter(s => s.shiftType === shiftType);
    const color = SHIFT_COLORS[shiftType];

    return (
      <div
        key={`${key}-${shiftType}`}
        onClick={() => handleDayClick(key)}
        className="border p-1 min-h-[50px] cursor-pointer hover:bg-blue-50 transition-colors"
      >
        {dayShiftsList.map(s => (
          <div key={s.id} className={`text-xs px-1.5 py-0.5 rounded mb-0.5 ${color?.bg} ${color?.text}`}>
            {s.user?.name || '-'}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* 冲突提示栏 */}
      {conflicts.length > 0 && (
        <div className="px-6 py-2 space-y-1">
          {conflicts.map((c, i) => (
            <div key={i} className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded ${
              c.severity === 'error' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
            }`}>
              {c.severity === 'error' ? <AlertCircle size={14} /> : <AlertTriangle size={14} />}
              {c.details}
            </div>
          ))}
        </div>
      )}

      {/* 顶部操作栏 */}
      <div className="px-6 py-3 flex items-center justify-between border-b bg-white">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">排班管理</h1>
          <div className="flex items-center gap-1 ml-4">
            <button onClick={() => viewMode === 'month' ? navigateMonth(-1) : navigateWeek(-1)} className="p-1 hover:bg-gray-100 rounded">
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-medium px-2 min-w-[120px] text-center">
              {viewMode === 'month'
                ? `${year}年${month + 1}月`
                : `${weekDays[0].getMonth() + 1}/${weekDays[0].getDate()} - ${weekDays[6].getMonth() + 1}/${weekDays[6].getDate()}`}
            </span>
            <button onClick={() => viewMode === 'month' ? navigateMonth(1) : navigateWeek(1)} className="p-1 hover:bg-gray-100 rounded">
              <ChevronRight size={18} />
            </button>
            <button onClick={() => setCurrentDate(new Date())} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200 ml-1">今天</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => setViewMode('month')} className={`px-3 py-1 text-sm rounded ${viewMode === 'month' ? 'bg-white shadow-sm' : ''}`}>
              <Calendar size={14} className="inline mr-1" />月
            </button>
            <button onClick={() => setViewMode('week')} className={`px-3 py-1 text-sm rounded ${viewMode === 'week' ? 'bg-white shadow-sm' : ''}`}>
              <Calendar size={14} className="inline mr-1" />周
            </button>
          </div>
          <button onClick={() => setShowStats(!showStats)} className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg ${showStats ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
            <BarChart3 size={14} /> 统计
          </button>
          <button onClick={() => setShowBatchModal(true)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">
            批量排班
          </button>
          <button onClick={() => setShowCreateModal(true)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Plus size={14} /> 新建排班
          </button>
        </div>
      </div>

      {/* 主体区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧日历 */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* 图例 */}
          <div className="flex gap-4 mb-3">
            {Object.entries(SHIFT_COLORS).map(([key, val]) => (
              <span key={key} className={`text-xs px-2 py-0.5 rounded ${val.bg} ${val.text}`}>{val.label}</span>
            ))}
          </div>

          {viewMode === 'month' ? (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="grid grid-cols-7 bg-gray-50">
                {WEEKDAYS.map(w => <div key={w} className="text-center text-xs font-medium text-gray-500 py-2 border-b">{w}</div>)}
              </div>
              <div className="grid grid-cols-7">
                {monthDays.map(d => renderMonthCell(d))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="grid grid-cols-7 bg-gray-50">
                {weekDays.map(d => (
                  <div key={dateKey(d)} className={`text-center text-xs font-medium py-2 border-b ${isToday(d) ? 'text-blue-600' : 'text-gray-500'}`}>
                    {WEEKDAYS[(d.getDay() + 6) % 7]} {d.getDate()}
                  </div>
                ))}
              </div>
              {['morning', 'afternoon', 'night'].map(st => (
                <div key={st}>
                  <div className="grid grid-cols-7">
                    <div className={`col-span-7 text-xs font-medium py-1 px-2 ${SHIFT_COLORS[st]?.bg} ${SHIFT_COLORS[st]?.text} border-b`}>
                      {SHIFT_COLORS[st]?.label}
                    </div>
                  </div>
                  <div className="grid grid-cols-7">
                    {weekDays.map(d => renderWeekCell(d, st))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 统计面板 */}
          {showStats && stats && (
            <div className="mt-4 bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold mb-3">排班统计 - {stats.month}</h3>
              <div className="grid grid-cols-4 gap-3 mb-4">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.totalShifts}</div>
                  <div className="text-xs text-gray-500">总排班人次</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.totalNightShifts}</div>
                  <div className="text-xs text-gray-500">夜班总人次</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.avgShiftsPerUser}</div>
                  <div className="text-xs text-gray-500">人均排班天数</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-600">{stats.uniqueUsers}</div>
                  <div className="text-xs text-gray-500">参与人数</div>
                </div>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">姓名</th>
                    <th className="px-3 py-2 text-left">角色</th>
                    <th className="px-3 py-2 text-center">早班</th>
                    <th className="px-3 py-2 text-center">中班</th>
                    <th className="px-3 py-2 text-center">夜班</th>
                    <th className="px-3 py-2 text-center">合计</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.userStats.map(u => (
                    <tr key={u.userId} className="border-t">
                      <td className="px-3 py-2">{u.name}</td>
                      <td className="px-3 py-2 text-gray-500">{u.role}</td>
                      <td className="px-3 py-2 text-center"><span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">{u.morning}</span></td>
                      <td className="px-3 py-2 text-center"><span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">{u.afternoon}</span></td>
                      <td className="px-3 py-2 text-center"><span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">{u.night}</span></td>
                      <td className="px-3 py-2 text-center font-medium">{u.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 右侧人员面板 */}
        <div className="w-64 border-l bg-white overflow-y-auto">
          <div className="p-3 border-b">
            <h3 className="font-semibold text-sm flex items-center gap-1"><Users size={14} /> 值班人员</h3>
          </div>
          {stats && (
            <div className="grid grid-cols-2 gap-1 p-2 border-b">
              <div className="text-center bg-blue-50 rounded p-1.5">
                <div className="text-sm font-bold text-blue-600">{stats.totalShifts}</div>
                <div className="text-[10px] text-gray-500">总人次</div>
              </div>
              <div className="text-center bg-purple-50 rounded p-1.5">
                <div className="text-sm font-bold text-purple-600">{stats.totalNightShifts}</div>
                <div className="text-[10px] text-gray-500">夜班人次</div>
              </div>
            </div>
          )}
          <div className="p-2 space-y-1">
            {staff.map(s => {
              const shiftCount = staffShiftCount[s.id] || 0;
              const nightCount = staffNightCount[s.id] || 0;
              const hasWarning = nightCount >= 3;
              return (
                <div key={s.id} className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm ${hasWarning ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}>
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">
                    {s.name.slice(-1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-xs truncate">{s.name}</div>
                    <div className="text-[10px] text-gray-400">{shiftCount}次排班 · {nightCount}次夜班</div>
                  </div>
                  {hasWarning && <AlertTriangle size={12} className="text-yellow-500" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 新建排班弹窗 */}
      {showCreateModal && (
        <CreateShiftModal
          staff={staff}
          onClose={() => { setShowCreateModal(false); setEditingShift(null); }}
          onSave={async (data) => {
            if (editingShift) {
              await apiFetch(`/shifts/${editingShift.id}`, { method: 'PATCH', body: JSON.stringify(data) });
            } else {
              await apiFetch('/shifts', { method: 'POST', body: JSON.stringify(data) });
            }
            setShowCreateModal(false);
            setEditingShift(null);
            loadData();
          }}
          initial={editingShift}
        />
      )}

      {/* 批量排班弹窗 */}
      {showBatchModal && (
        <BatchShiftModal
          staff={staff}
          onClose={() => setShowBatchModal(false)}
          onSave={async (data) => {
            await apiFetch('/shifts/batch', { method: 'POST', body: JSON.stringify(data) });
            setShowBatchModal(false);
            loadData();
          }}
        />
      )}

      {/* 排班详情弹窗 */}
      {showDetailModal && (
        <DayDetailModal
          date={selectedDate}
          shifts={dayShifts}
          onClose={() => setShowDetailModal(false)}
          onEdit={(shift) => { setEditingShift(shift); setShowDetailModal(false); setShowCreateModal(true); }}
          onDelete={async (id) => {
            await apiFetch(`/shifts/${id}`, { method: 'DELETE' });
            loadData();
            setShowDetailModal(false);
          }}
        />
      )}
    </div>
  );
}

function CreateShiftModal({ staff, onClose, onSave, initial }: {
  staff: StaffUser[];
  onClose: () => void;
  onSave: (data: any) => void;
  initial: Shift | null;
}) {
  const [form, setForm] = useState({
    userId: initial?.userId || '',
    date: initial?.date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    shiftType: initial?.shiftType || 'morning',
    startTime: initial?.startTime ? new Date(initial.startTime).toISOString().slice(11, 16) : '06:00',
    endTime: initial?.endTime ? new Date(initial.endTime).toISOString().slice(11, 16) : '14:00',
    note: initial?.note || '',
  });

  const shiftTimes: Record<string, { start: string; end: string }> = {
    morning: { start: '06:00', end: '14:00' },
    afternoon: { start: '14:00', end: '22:00' },
    night: { start: '22:00', end: '06:00' },
  };

  const handleShiftTypeChange = (st: string) => {
    const times = shiftTimes[st];
    setForm({ ...form, shiftType: st, startTime: times.start, endTime: times.end });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dateStr = form.date;
    onSave({
      userId: form.userId,
      date: dateStr,
      shiftType: form.shiftType,
      startTime: `${dateStr}T${form.startTime}:00`,
      endTime: `${dateStr}T${form.endTime}:00`,
      note: form.note || null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{initial ? '编辑排班' : '新建排班'}</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">值班人员</label>
            <select value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required>
              <option value="">请选择</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">日期</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">班次</label>
            <div className="flex gap-2">
              {Object.entries(SHIFT_COLORS).map(([key, val]) => (
                <button key={key} type="button" onClick={() => handleShiftTypeChange(key)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium ${form.shiftType === key ? `${val.bg} ${val.text} ring-2 ring-offset-1` : 'bg-gray-50 text-gray-500'}`}>
                  {val.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">开始时间</label>
              <input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">结束时间</label>
              <input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">备注</label>
            <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} className="w-full px-3 py-2 border rounded-lg" placeholder="可选" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            <button type="button" onClick={onClose} className="flex-1 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BatchShiftModal({ staff, onClose, onSave }: {
  staff: StaffUser[];
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [form, setForm] = useState({
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    shiftType: 'morning',
    userIds: [] as string[],
    note: '',
  });

  const toggleUser = (id: string) => {
    setForm(prev => ({
      ...prev,
      userIds: prev.userIds.includes(id) ? prev.userIds.filter(u => u !== id) : [...prev.userIds, id],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">批量排班</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">开始日期</label>
              <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">结束日期</label>
              <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">班次</label>
            <div className="flex gap-2">
              {Object.entries(SHIFT_COLORS).map(([key, val]) => (
                <button key={key} type="button" onClick={() => setForm({ ...form, shiftType: key })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium ${form.shiftType === key ? `${val.bg} ${val.text} ring-2 ring-offset-1` : 'bg-gray-50 text-gray-500'}`}>
                  {val.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">选择人员（已选 {form.userIds.length} 人）</label>
            <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-1">
              {staff.map(s => (
                <label key={s.id} className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 rounded cursor-pointer">
                  <input type="checkbox" checked={form.userIds.includes(s.id)} onChange={() => toggleUser(s.id)} className="rounded" />
                  <span className="text-sm">{s.name}</span>
                  <span className="text-xs text-gray-400">{s.role}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">备注</label>
            <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} className="w-full px-3 py-2 border rounded-lg" placeholder="可选" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">批量创建</button>
            <button type="button" onClick={onClose} className="flex-1 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DayDetailModal({ date, shifts, onClose, onEdit, onDelete }: {
  date: string;
  shifts: Shift[];
  onClose: () => void;
  onEdit: (shift: Shift) => void;
  onDelete: (id: string) => void;
}) {
  const grouped = {
    morning: shifts.filter(s => s.shiftType === 'morning'),
    afternoon: shifts.filter(s => s.shiftType === 'afternoon'),
    night: shifts.filter(s => s.shiftType === 'night'),
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{date} 排班详情</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        {shifts.length === 0 ? (
          <div className="text-center py-8 text-gray-400">当天暂无排班记录</div>
        ) : (
          <div className="space-y-3">
            {Object.entries(grouped).map(([type, list]) => {
              if (list.length === 0) return null;
              const color = SHIFT_COLORS[type];
              return (
                <div key={type} className={`${color?.bg} rounded-lg p-3`}>
                  <div className={`text-sm font-medium ${color?.text} mb-2`}>{color?.label}</div>
                  {list.map(s => (
                    <div key={s.id} className="flex items-center justify-between bg-white rounded px-3 py-2 mb-1">
                      <div>
                        <span className="font-medium text-sm">{s.user?.name || '-'}</span>
                        <span className="text-xs text-gray-400 ml-2">
                          {new Date(s.startTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} - {new Date(s.endTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {s.note && <span className="text-xs text-gray-400 ml-2">{s.note}</span>}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => onEdit(s)} className="text-blue-500 text-xs hover:text-blue-700">编辑</button>
                        <button onClick={() => { if (confirm('确定删除此排班？')) onDelete(s.id); }} className="text-red-500 text-xs hover:text-red-700">删除</button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
