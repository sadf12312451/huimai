import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { Plus, Trash2, Edit2 } from 'lucide-react';

interface User {
  id: string;
  name: string;
  role: string;
  phone: string;
  status: string;
  avatar?: string;
  permissions: { id: string; permissionCode: string }[];
}

const roleLabels: Record<string, string> = {
  admin: '管理员',
  director: '主管',
  caregiver: '护理',
  maintenance: '运维',
  family: '家属',
  nurse: '护理',
  doctor: '护理',
};

const roleOptions = [
  { value: 'admin', label: '管理员' },
  { value: 'director', label: '主管' },
  { value: 'caregiver', label: '护理' },
  { value: 'maintenance', label: '运维' },
  { value: 'family', label: '家属' },
];

function normalizeRole(role: string): string {
  if (role === 'nurse' || role === 'doctor') return 'caregiver';
  return role;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', role: 'caregiver', phone: '', password: '' });

  const load = () => apiFetch<User[]>('/users').then(setUsers).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        role: form.role,
        phone: form.phone,
      };
      if (!editing && form.password) {
        payload.password = form.password;
      }

      if (editing) {
        await apiFetch(`/users/${editing.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/users', { method: 'POST', body: JSON.stringify(payload) });
      }
      setShowForm(false);
      setEditing(null);
      setForm({ name: '', role: 'caregiver', phone: '', password: '' });
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : '操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此用户？')) return;
    try { await apiFetch(`/users/${id}`, { method: 'DELETE' }); load(); } catch (err: unknown) { alert(err instanceof Error ? err.message : '删除失败'); }
  };

  const startEdit = (u: User) => {
    setEditing(u);
    setForm({
      name: u.name,
      role: normalizeRole(u.role),
      phone: u.phone,
      password: '',
    });
    setShowForm(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">用户管理</h1>
        <button onClick={() => { setEditing(null); setForm({ name: '', role: 'caregiver', phone: '', password: '' }); setShowForm(true); }} className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={16} /> 新增用户
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm mb-4">
          <h2 className="text-lg font-semibold mb-4">{editing ? '编辑用户' : '新增用户'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">姓名</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">手机号</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">角色</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
                {roleOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            {!editing && (
              <div>
                <label className="block text-sm font-medium mb-1">密码</label>
                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required minLength={6} />
              </div>
            )}
            <div className="col-span-2 flex gap-2">
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">保存</button>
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
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">手机号</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">角色</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.phone}</td>
                <td className="px-4 py-3"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">{roleLabels[u.role] || u.role}</span></td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.status === 'active' ? '正常' : '禁用'}</span></td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => startEdit(u)} className="text-blue-600 hover:text-blue-800"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(u.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
