import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../api';

interface Task {
  id: string;
  type: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  elderlyId?: string | null;
  elderly?: { id: string; name: string } | null;
  assignedTo: string;
  assignee?: { id: string; name: string } | null;
  roomNumber?: string | null;
  deadline?: string | null;
  completedAt?: string | null;
  createdAt: string;
}

interface User { id: string; name: string; role: string; }
interface Elderly { id: string; name: string; }

type ModalMode = 'create' | 'edit' | 'detail' | null;

const statusConfig: Record<string, { color: string; label: string; icon: string; nextActions?: { value: string; label: string }[] }> = {
  pending: { color: 'bg-gray-50 text-gray-700 border-gray-300', label: '待处理', icon: '\u23F3', nextActions: [
    { value: 'in_progress', label: '开始执行' }, { value: 'completed', label: '直接完成' }, { value: 'cancelled', label: '取消' },
  ]},
  in_progress: { color: 'bg-blue-50 text-blue-600 border-blue-200', label: '进行中', icon: '\u{1F504}', nextActions: [
    { value: 'completed', label: '完成任务' }, { value: 'cancelled', label: '取消任务' },
  ]},
  completed: { color: 'bg-green-50 text-green-700 border-green-200', label: '已完成', icon: '\u2705' },
  cancelled: { color: 'bg-red-50 text-red-500 border-red-200', label: '已取消', icon: '\u274C' },
};

const priorityConfig: Record<string, { color: string; label: string }> = {
  low: { color: 'bg-gray-100 text-gray-600', label: '低' },
  medium: { color: 'bg-blue-50 text-blue-600', label: '中' },
  high: { color: 'bg-orange-50 text-orange-700', label: '高' },
  urgent: { color: 'bg-red-50 text-red-700 border-red-300 font-medium', label: '紧急' },
};

const typeLabels: Record<string, string> = {
  routine: '日常护理', alert: '告警处理', medication: '用药管理',
  check: '健康检查', transfer: '转诊/送医', other: '其他',
};

const emptyForm = {
  type: 'routine',
  title: '',
  description: '',
  assignedTo: '',
  elderlyId: '' as string | undefined,
  roomNumber: '' as string | undefined,
  priority: 'medium',
  deadline: '',
};

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [elderlyList, setElderlyList] = useState<Elderly[]>([]);
  const [filter, setFilter] = useState({ status: '', type: '', priority: '' });
  const [loading, setLoading] = useState(false);

  // Modal state
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Stats
  const stats = tasks.reduce((acc, t) => {
    acc.total++;
    if (t.status === 'pending') acc.pending++;
    else if (t.status === 'in_progress') acc.inProgress++;
    else if (t.status === 'completed') acc.completed++;
    else if (t.status === 'cancelled') acc.cancelled++;
    return acc;
  }, { total: 0, pending: 0, inProgress: 0, completed: 0, cancelled: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/tasks';
      const params: string[] = [];
      if (filter.status) params.push('status=' + filter.status);
      if (filter.type) params.push('type=' + filter.type);
      if (filter.priority) params.push('priority=' + filter.priority);
      if (params.length > 0) url += '?' + params.join('&');
      const data = await apiFetch<Task[]>(url);
      setTasks(data.map(t => {
        const assignee = users.find(u => u.id === t.assignedTo);
        return { ...t, assignee: assignee ? { id: assignee.id, name: assignee.name } : (t.assignee || null) };
      }));
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [filter, users]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadOptions = useCallback(async () => {
    try {
      const [userData, elderlyData] = await Promise.all([
        apiFetch<User[]>('/users').catch(() => []),
        apiFetch<Elderly[]>('/elderly').catch(() => []),
      ]);
      setUsers(userData.filter(function(u: any) { return u.role !== 'admin'; }));
      setElderlyList(elderlyData.map(function(e: any) { return { id: e.id, name: e.name }; }));
    } catch { /* silent */ }
  }, []);

  useEffect(() => { loadOptions(); load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (modalMode === 'create' || modalMode === 'edit') loadOptions();
  }, [modalMode, loadOptions]);

  function openCreate() {
    setForm(emptyForm);
    setModalMode('create');
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    var validTypes = ['routine','alert','medication','check','transfer','other'];
    var validPriorities = ['low','medium','high','urgent'];
    setForm({
      type: validTypes.indexOf(task.type) >= 0 ? task.type : 'routine',
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo || '',
      elderlyId: task.elderlyId || undefined,
      roomNumber: task.roomNumber || undefined,
      priority: validPriorities.indexOf(task.priority) >= 0 ? task.priority : 'medium',
      deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '',
    });
    setModalMode('edit');
  }

  async function openDetail(task: Task) {
    try {
      const data = await apiFetch<Task>('/tasks/' + task.id);
      const assignee = users.find(function(u) { return u.id === data.assignedTo; });
      if (assignee) data.assignee = { id: assignee.id, name: assignee.name };
      setEditingTask(data);
      setModalMode('detail');
    } catch { alert('加载详情失败'); }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (!form.title) { setError('任务标题不能为空'); return; }
    if (!form.assignedTo) { setError('请选择负责人'); return; }
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        type: form.type, title: form.title, description: form.description,
        assignedTo: form.assignedTo, priority: form.priority,
      };
      if (form.elderlyId) body.elderlyId = form.elderlyId;
      if (form.roomNumber) body.roomNumber = form.roomNumber;
      if (form.deadline) body.deadline = new Date(form.deadline).toISOString();
      if (modalMode === 'create') {
        await apiFetch('/tasks', { method: 'POST', body: JSON.stringify(body) });
      } else {
        await apiFetch('/tasks/' + editingTask!.id, { method: 'PATCH', body: JSON.stringify(body) });
      }
      setModalMode(null);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '操作失败');
    } finally { setSubmitting(false); }
  }

  async function handleStatusChange(taskId: string, newStatus: string) {
    try {
      await apiFetch('/tasks/' + taskId, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) });
      load();
      if (editingTask && editingTask.id === taskId) setModalMode(null);
    } catch (err: unknown) { alert(err instanceof Error ? err.message : '操作失败'); }
  }

  async function handleDelete(id: string) {
    setSubmitting(true);
    try {
      await apiFetch('/tasks/' + id, { method: 'DELETE' });
      setDeleteConfirm(null);
      load();
    } catch (err: unknown) { alert(err instanceof Error ? err.message : '删除失败'); }
    finally { setSubmitting(false); }
  }

  /* ==================== RENDER ==================== */

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">任务管理</h1>
        <button onClick={openCreate} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
          <span className="text-lg leading-none">+</span> 新建任务
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <StatCard label="全部" value={stats.total} />
        <StatCard label="待处理" value={stats.pending} borderColor="border-l-gray-300" textColor="text-gray-600" />
        <StatCard label="进行中" value={stats.inProgress} borderColor="border-l-blue-400" textColor="text-blue-600" />
        <StatCard label="已完成" value={stats.completed} borderColor="border-l-green-400" textColor="text-green-600" />
        <StatCard label="已取消" value={stats.cancelled} borderColor="border-l-red-400" textColor="text-red-500" />
      </div>

      {/* Filters */}
      <FilterBar filter={filter} setFilter={setFilter} />

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-400">加载中...</div>
        ) : tasks.length === 0 ? (
          <div className="py-20 text-center text-gray-400">暂无任务数据</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">标题</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-24">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-20">优先级</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-24">状态</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">负责人</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">关联老人</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-36">截止时间</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">创建时间</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-32">操作</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(function(t) { return <TaskRow key={t.id} task={t}
                onDetail={openDetail} onEdit={openEdit}
                onDelete={setDeleteConfirm} deleteTarget={deleteConfirm}
                onStatusChange={handleStatusChange} submitting={submitting}
                handleDelete={handleDelete}
              />; })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <Modal onClose={() => setModalMode(null)} title={modalMode === 'create' ? '新建任务' : '编辑任务'}>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
            <FormField label="任务类型 *">
              <select value={form.type} onChange={(e) => { var v = e.target.value; setForm(function(f: any) { return { ...f, type: v }; }); }} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required>
                <option value="routine">日常护理</option>
                <option value="alert">告警处理</option>
                <option value="medication">用药管理</option>
                <option value="check">健康检查</option>
                <option value="transfer">转诊/送医</option>
                <option value="other">其他</option>
              </select>
            </FormField>
            <FormField label="任务标题 *">
              <input type="text" value={form.title} onChange={(e) => setForm(function(f) { return { ...f, title: e.target.value }; })} placeholder="请输入任务标题" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </FormField>
            <FormField label="任务描述">
              <textarea value={form.description} onChange={(e) => setForm(function(f) { return { ...f, description: e.target.value }; })} placeholder="详细描述任务内容..." rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="负责人 *">
                <select value={form.assignedTo} onChange={(e) => setForm(function(f) { return { ...f, assignedTo: e.target.value }; })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">请选择负责人</option>
                  {users.map(function(u) { return <option key={u.id} value={u.id}>{u.name}（{u.role === 'director' ? '院长' : u.role}）</option>; })}
                </select>
              </FormField>
              <FormField label="优先级 *">
                <select value={form.priority} onChange={(e) => { var v = e.target.value; setForm(function(f: any) { return { ...f, priority: v }; }); }} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                  <option value="urgent">紧急</option>
                </select>
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="关联老人">
                <select value={form.elderlyId || ''} onChange={(e) => setForm(function(f) { return { ...f, elderlyId: e.target.value || undefined }; })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">无（非老人相关任务）</option>
                  {elderlyList.map(function(e) { return <option key={e.id} value={e.id}>{e.name}</option>; })}
                </select>
              </FormField>
              <FormField label="房间号">
                <input type="text" value={form.roomNumber || ''} onChange={(e) => setForm(function(f) { return { ...f, roomNumber: e.target.value || undefined }; })} placeholder="例如：101" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </FormField>
            </div>
            <FormField label="截止时间">
              <input type="datetime-local" value={form.deadline} onChange={(e) => setForm(function(f) { return { ...f, deadline: e.target.value }; })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </FormField>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModalMode(null)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">取消</button>
              <button type="submit" disabled={submitting} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                {submitting ? '提交中...' : (modalMode === 'create' ? '创建任务' : '保存修改')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Detail Modal */}
      {modalMode === 'detail' && editingTask && (
        <Modal onClose={() => setModalMode(null)} title="任务详情">
          <div className="p-6 space-y-4">
            {function() {
              const st = statusConfig[editingTask.status] || { color: 'bg-gray-100', label: editingTask.status, icon: '?' };
              const pr = priorityConfig[editingTask.priority] || { color: 'bg-gray-100', label: editingTask.priority };
              return (
                <>
                  <div className="flex gap-3 flex-wrap">
                    <span className={'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm border ' + st.color}>{st.icon} {st.label}</span>
                    <span className={'inline-flex items-center px-3 py-1.5 rounded text-sm ' + pr.color}>优先级: {pr.label}</span>
                    <span className="px-3 py-1.5 bg-gray-100 rounded text-sm text-gray-600">{typeLabels[editingTask.type] || editingTask.type}</span>
                  </div>
                  <div className="text-xl font-bold text-gray-800">{editingTask.title}</div>
                  {editingTask.description && <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">{editingTask.description}</div>}
                  <InfoGrid task={editingTask} />
                  {st.nextActions && st.nextActions.length > 0 && (
                    <div className="border-t pt-4 mt-2 flex flex-wrap gap-2">
                      {st.nextActions.map(function(act) {
                        var btnClass = act.value === 'completed'
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : act.value === 'cancelled' ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-blue-600 text-white hover:bg-blue-700';
                        return (
                          <button key={act.value} onClick={() => handleStatusChange(editingTask.id, act.value)}
                            className={'px-4 py-2 rounded-lg text-sm transition-colors ' + btnClass}>
                            {act.label}
                          </button>
                        );
                      })}
                      <button onClick={() => { setModalMode(null); openEdit(editingTask); }} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">编辑</button>
                    </div>
                  )}
                </>
              );
            }()}
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ==================== SUB-COMPONENTS ==================== */

function StatCard({ label, value, borderColor = '', textColor = '' }: { label: string; value: number; borderColor?: string; textColor?: string }) {
  var baseClass = 'bg-white rounded-xl p-4 shadow-sm ';
  if (borderColor) baseClass += borderColor + ' ';
  return (
    <div className={baseClass}>
      <div className="text-sm text-gray-500">{label}</div>
      <div className={'text-xl font-bold mt-1 ' + (textColor || '')}>{value}</div>
    </div>
  );
}

function FilterBar({ filter, setFilter }: { filter: { status: string; type: string; priority: string }; setFilter: (f: any) => void }) {
  return (
    <div className="flex gap-3 mb-4 flex-wrap">
      <select value={filter.status} onChange={(e) => setFilter(function(f: any) { return { ...f, status: e.target.value }; })} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
        <option value="">全部状态</option>
        <option value="pending">待处理</option>
        <option value="in_progress">进行中</option>
        <option value="completed">已完成</option>
        <option value="cancelled">已取消</option>
      </select>
      <select value={filter.type} onChange={(e) => setFilter(function(f: any) { return { ...f, type: e.target.value }; })} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
        <option value="">全部类型</option>
        <option value="routine">日常护理</option>
        <option value="alert">告警处理</option>
        <option value="medication">用药管理</option>
        <option value="check">健康检查</option>
        <option value="transfer">转诊/送医</option>
      </select>
      <select value={filter.priority} onChange={(e) => setFilter(function(f: any) { return { ...f, priority: e.target.value }; })} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
        <option value="">全部优先级</option>
        <option value="urgent">紧急</option>
        <option value="high">高</option>
        <option value="medium">中</option>
        <option value="low">低</option>
      </select>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}

function TaskRow({ task, onDetail, onEdit, onDelete, deleteTarget, onStatusChange, submitting, handleDelete }: {
  task: Task;
  onDetail: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (id: string | null) => void;
  deleteTarget: string | null;
  onStatusChange: (taskId: string, status: string) => void;
  submitting: boolean;
  handleDelete: (id: string) => void;
}) {
  var st = statusConfig[task.status] || { color: 'bg-gray-100', label: task.status, icon: '?' };
  var pr = priorityConfig[task.priority] || { color: 'bg-gray-100', label: task.priority };
  var isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'completed' && task.status !== 'cancelled';

  return (
    <tr className={'border-t hover:bg-gray-50 transition-colors ' + (isOverdue ? 'bg-red-50/30' : '')}>
      <td className="px-4 py-3">
        <button onClick={() => onDetail(task)} className="font-medium text-blue-600 hover:text-blue-800 hover:underline text-left" title="点击查看详情">{task.title}</button>
        {task.description && <div className="text-xs text-gray-400 truncate max-w-[200px]" title={task.description}>{task.description}</div>}
      </td>
      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{typeLabels[task.type] || task.type}</span></td>
      <td className="px-4 py-3"><span className={'px-2 py-1 rounded text-xs ' + pr.color}>{pr.label}</span></td>
      <td className="px-4 py-3"><span className={'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border ' + st.color}>{st.icon} {st.label}</span></td>
      <td className="px-4 py-3 text-sm">{task.assignee?.name || '-'}</td>
      <td className="px-4 py-3 text-sm">{task.elderly?.name || '-'}</td>
      <td className="px-4 py-3 text-sm whitespace-nowrap">
        <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}>
          {task.deadline ? new Date(task.deadline).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'}
          {isOverdue ? ' \u23F0' : ''}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{new Date(task.createdAt).toLocaleString('zh-CN')}</td>
      <td className="px-4 py-3">
        <div className="flex flex-col items-start gap-1">
          <div className="flex gap-1">
            <button onClick={() => onEdit(task)} className="text-blue-600 hover:text-blue-800 text-sm px-2 py-0.5 hover:bg-blue-50 rounded transition-colors">编辑</button>
            <button onClick={() => onDelete(task.id)} className="text-red-600 hover:text-red-800 text-sm px-2 py-0.5 hover:bg-red-50 rounded transition-colors">删除</button>
          </div>
          {st.nextActions && st.nextActions.length > 0 && (
            <div className="relative group">
              <button className="text-green-600 hover:text-green-800 text-xs px-2 py-0.5 hover:bg-green-50 rounded transition-colors">状态操作 \u25BC</button>
              <div className="hidden group-hover:block absolute left-0 top-full z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl min-w-[100px] overflow-hidden">
                {st.nextActions.map(function(act) {
                  return <button key={act.value} onClick={() => onStatusChange(task.id, act.value)} className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors text-gray-700">{act.label}</button>;
                })}
              </div>
            </div>
          )}
          {deleteTarget === task.id && (
            <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded-lg shadow-lg">
              <p className="text-xs text-red-700 mb-2">确认删除该任务？此操作不可恢复。</p>
              <div className="flex gap-2">
                <button onClick={() => handleDelete(task.id)} disabled={submitting} className="text-xs px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">{submitting ? '...' : '确认'}</button>
                <button onClick={() => onDelete(null)} className="text-xs px-3 py-1 border border-gray-300 rounded hover:bg-gray-50">取消</button>
              </div>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

function InfoGrid({ task }: { task: Task }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <InfoItem label="负责人" value={task.assignee?.name || task.assignedTo} />
      <InfoItem label="关联老人" value={task.elderly?.name || '-'} />
      <InfoItem label="房间号" value={task.roomNumber || '-'} />
      <InfoItem label="截止时间" value={task.deadline ? new Date(task.deadline).toLocaleString('zh-CN') : '-'} mono />
      <InfoItem label="创建时间" value={new Date(task.createdAt).toLocaleString('zh-CN')} mono />
      {task.completedAt && <InfoItem label="完成时间" value={new Date(task.completedAt).toLocaleString('zh-CN')} mono textColor="text-green-600" />}
    </div>
  );
}

function InfoItem({ label, value, mono = false, textColor = '' }: { label: string; value: string; mono?: boolean; textColor?: string }) {
  return (
    <div>
      <div className="text-sm text-gray-500">{label}</div>
      <div className={'font-medium mt-0.5 ' + (mono ? 'font-mono text-sm ' : '') + textColor}>{value}</div>
    </div>
  );
}

function Modal({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b bg-gray-50 sticky top-0 z-10 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
}
