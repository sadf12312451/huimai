import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { Plus, Trash2 } from 'lucide-react';

interface AlertRule {
  id: string;
  name: string;
  type: string;
  conditionField: string;
  operator: string;
  threshold: number;
  duration: number;
  level: string;
  enabled: boolean;
}

const levelColors: Record<string, string> = { low: 'bg-blue-100 text-blue-700', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-orange-100 text-orange-700', critical: 'bg-red-100 text-red-700' };

export default function AlertRules() {
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'heart_rate', conditionField: 'heartRate', operator: 'gt', threshold: 120, duration: 60, level: 'high' });

  const load = () => apiFetch<AlertRule[]>('/alert-rules').then(setRules).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/alert-rules', { method: 'POST', body: JSON.stringify({ ...form, notifyRoles: ['admin', 'caregiver'] }) });
      setShowForm(false);
      load();
    } catch (err: unknown) { alert(err instanceof Error ? err.message : '操作失败'); }
  };

  const handleToggle = async (id: string, enabled: boolean) => {
    try { await apiFetch(`/alert-rules/${id}`, { method: 'PATCH', body: JSON.stringify({ enabled: !enabled }) }); load(); } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除？')) return;
    try { await apiFetch(`/alert-rules/${id}`, { method: 'DELETE' }); load(); } catch {}
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">预警规则</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={16} /> 新增规则
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm mb-4">
          <h2 className="text-lg font-semibold mb-4">新增预警规则</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium mb-1">规则名称</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required /></div>
            <div><label className="block text-sm font-medium mb-1">类型</label><input value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">监测字段</label><input value={form.conditionField} onChange={e => setForm({ ...form, conditionField: e.target.value })} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">运算符</label><select value={form.operator} onChange={e => setForm({ ...form, operator: e.target.value })} className="w-full px-3 py-2 border rounded-lg"><option value="gt">大于</option><option value="lt">小于</option><option value="gte">大于等于</option><option value="lte">小于等于</option></select></div>
            <div><label className="block text-sm font-medium mb-1">阈值</label><input type="number" value={form.threshold} onChange={e => setForm({ ...form, threshold: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">持续时长(秒)</label><input type="number" value={form.duration} onChange={e => setForm({ ...form, duration: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">预警级别</label><select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} className="w-full px-3 py-2 border rounded-lg"><option value="low">低</option><option value="medium">中</option><option value="high">高</option><option value="critical">严重</option></select></div>
            <div className="flex items-end gap-2"><button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">保存</button><button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 bg-gray-200 rounded-lg">取消</button></div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">名称</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">条件</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">级别</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {rules.map(r => (
              <tr key={r.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3">{r.type}</td>
                <td className="px-4 py-3 text-sm">{r.conditionField} {r.operator} {r.threshold} ({r.duration}s)</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${levelColors[r.level]}`}>{r.level}</span></td>
                <td className="px-4 py-3">
                  <button onClick={() => handleToggle(r.id, r.enabled)} className={`px-2 py-1 rounded text-xs ${r.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {r.enabled ? '启用' : '禁用'}
                  </button>
                </td>
                <td className="px-4 py-3"><button onClick={() => handleDelete(r.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
