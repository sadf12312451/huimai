import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { Plus, Trash2, Edit2 } from 'lucide-react';

interface Elderly {
  id: string;
  name: string;
  age: number;
  gender: string;
  riskLevel: string;
  currentStatus: string;
  careLevel: number;
  roomId: string;
  room: { roomNumber: string };
}

interface Room {
  id: string;
  roomNumber: string;
  building: { name: string };
}

const riskLabels: Record<string, string> = {
  normal: '正常',
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  critical: '极高风险',
};

const riskColors: Record<string, string> = {
  normal: 'bg-green-100 text-green-700',
  low: 'bg-blue-100 text-blue-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

const genderLabels: Record<string, string> = { male: '男', female: '女' };

const riskOptions = [
  { value: 'normal', label: '正常' },
  { value: 'low', label: '低风险' },
  { value: 'medium', label: '中风险' },
  { value: 'high', label: '高风险' },
  { value: 'critical', label: '极高风险' },
];

export default function ElderlyList() {
  const [list, setList] = useState<Elderly[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Elderly | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    age: 70,
    gender: 'male',
    roomId: '',
    careLevel: 3,
    riskLevel: 'normal',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [elderlyData, roomData] = await Promise.all([
        apiFetch<{ list: Elderly[] }>('/elderly'),
        apiFetch<Room[]>('/rooms'),
      ]);
      setList(elderlyData.list || []);
      setRooms(Array.isArray(roomData) ? roomData : []);
    } catch (err) {
      console.error('加载数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.roomId) {
      alert('请选择房间');
      return;
    }
    setSubmitting(true);
    try {
      if (editing) {
        const payload: Record<string, unknown> = {
          name: form.name,
          age: form.age,
          gender: form.gender,
          roomId: form.roomId,
          careLevel: form.careLevel,
          riskLevel: form.riskLevel,
        };
        await apiFetch(`/elderly/${editing.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/elderly', { method: 'POST', body: JSON.stringify(form) });
      }
      setShowForm(false);
      setEditing(null);
      setForm({ name: '', age: 70, gender: 'male', roomId: '', careLevel: 3, riskLevel: 'normal' });
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除？')) return;
    try { await apiFetch(`/elderly/${id}`, { method: 'DELETE' }); load(); } catch (err: unknown) { alert(err instanceof Error ? err.message : '删除失败'); }
  };

  const startEdit = (e: Elderly) => {
    setEditing(e);
    setForm({
      name: e.name,
      age: e.age,
      gender: e.gender,
      roomId: e.roomId,
      careLevel: e.careLevel,
      riskLevel: e.riskLevel,
    });
    setShowForm(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">老人管理</h1>
        <button onClick={() => { setEditing(null); setForm({ name: '', age: 70, gender: 'male', roomId: '', careLevel: 3, riskLevel: 'normal' }); setShowForm(true); }} className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={16} /> 新增老人
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm mb-4">
          <h2 className="text-lg font-semibold mb-4">{editing ? '编辑老人信息' : '新增老人'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">姓名</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">年龄</label>
              <input type="number" value={form.age} onChange={e => setForm({ ...form, age: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" required min={1} max={150} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">性别</label>
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
                <option value="male">男</option>
                <option value="female">女</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">房间</label>
              <select value={form.roomId} onChange={e => setForm({ ...form, roomId: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required>
                <option value="">请选择房间</option>
                {rooms.length === 0 && <option value="" disabled>暂无可用房间，请先添加房间</option>}
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.building?.name || ''} {r.roomNumber}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">护理等级</label>
              <select value={form.careLevel} onChange={e => setForm({ ...form, careLevel: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg">
                <option value={1}>一级</option>
                <option value={2}>二级</option>
                <option value={3}>三级</option>
                <option value={4}>四级</option>
                <option value={5}>五级</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">风险等级</label>
              <select value={form.riskLevel} onChange={e => setForm({ ...form, riskLevel: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
                {riskOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div className="col-span-3 flex gap-2">
              <button type="submit" disabled={submitting} className="px-6 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">{submitting ? '保存中...' : '保存'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-6 py-2 bg-gray-200 rounded-lg">取消</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">姓名</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">年龄</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">性别</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">房间</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">护理等级</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">风险等级</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map(e => (
              <tr key={e.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{e.name}</td>
                <td className="px-4 py-3">{e.age}</td>
                <td className="px-4 py-3">{genderLabels[e.gender] || e.gender}</td>
                <td className="px-4 py-3">{e.room?.roomNumber || '-'}</td>
                <td className="px-4 py-3">{e.careLevel}级</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${riskColors[e.riskLevel] || 'bg-gray-100'}`}>{riskLabels[e.riskLevel] || e.riskLevel}</span></td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => startEdit(e)} className="text-blue-600 hover:text-blue-800"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(e.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
