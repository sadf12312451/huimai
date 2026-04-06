import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../api';

interface Room { id: string; roomNumber: string; }
interface Elderly { id: string; name: string; }

interface Device {
  id: string;
  type: string;
  name: string;
  status: string;
  batteryLevel?: number;
  signalStrength?: number;
  roomId?: string | null;
  elderlyId?: string | null;
  firmwareVersion: string;
  room?: Room | null;
  elderly?: Elderly | null;
  lastOnlineAt?: string;
}

type ModalMode = 'create' | 'edit' | null;

const typeLabels: Record<string, string> = { radar: '毫米波雷达', bracelet: '智能手环', camera: '摄像头', sensor: '传感器' };
const typeIcons: Record<string, string> = { radar: '📡', bracelet: '⌚', camera: '📹', sensor: '🔘' };
const statusColors: Record<string, string> = {
  online: 'bg-green-100 text-green-700',
  offline: 'bg-gray-100 text-gray-500',
  alert: 'bg-red-100 text-red-700',
  low_battery: 'bg-yellow-100 text-yellow-700',
};
const statusLabels: Record<string, string> = { online: '在线', offline: '离线', alert: '告警', low_battery: '低电量' };

const emptyForm = {
  type: 'radar' as const,
  name: '',
  roomId: '' as string | undefined,
  elderlyId: '' as string | undefined,
  firmwareVersion: '1.0.0',
};

export default function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [elderlyList, setElderlyList] = useState<Elderly[]>([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/devices';
      if (filterType) url += `?type=${filterType}`;
      const data = await apiFetch<Device[]>(url);
      setDevices(data);
    } catch { /* silent */ } finally { setLoading(false); }
  }, [filterType]);

  // 加载房间和老人列表（用于表单关联）
  const loadOptions = useCallback(async () => {
    try {
      const [roomData, elderlyData] = await Promise.all([
        apiFetch<Room[]>('/rooms').catch(() => []),
        apiFetch<Elderly[]>('/elderly').catch(() => []),
      ]);
      setRooms(roomData.map((r: any) => ({ id: r.id, roomNumber: r.roomNumber || r.number || r.roomNumber })));
      setElderlyList(elderlyData.map((e: any) => ({ id: e.id, name: e.name })));
    } catch { /* silent */ }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (modalMode) loadOptions(); }, [modalMode, loadOptions]);

  const openCreate = () => {
    setForm(emptyForm);
    setModalMode('create');
  };

  const openEdit = (device: Device) => {
    setEditingDevice(device);
    setForm({
      type: (['radar','bracelet','camera','sensor'].includes(device.type) ? device.type as 'radar' : 'radar'),
      name: device.name,
      roomId: device.roomId || device.room?.id || '',
      elderlyId: device.elderlyId || device.elderly?.id || '',
      firmwareVersion: device.firmwareVersion || '1.0.0',
    });
    setModalMode('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name) { setError('设备名称不能为空'); return; }

    setSubmitting(true);
    try {
      const body: Record<string, unknown> = { ...form };
      // 空字符串转 undefined
      if (!body.roomId) body.roomId = undefined;
      if (!body.elderlyId) body.elderlyId = undefined;

      if (modalMode === 'create') {
        await apiFetch('/devices', { method: 'POST', body: JSON.stringify(body) });
      } else {
        await apiFetch(`/devices/${editingDevice!.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      }
      setModalMode(null);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '操作失败');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    setSubmitting(true);
    try {
      await apiFetch(`/devices/${id}`, { method: 'DELETE' });
      setDeleteConfirm(null);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : '删除失败');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="p-6">
      {/* 头部 */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">设备管理</h1>
          <p className="text-sm text-gray-500 mt-1">共 {devices.length} 台设备</p>
        </div>
        <div className="flex gap-3">
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option value="">全部类型</option>
            <option value="radar">雷达</option>
            <option value="bracelet">手环</option>
            <option value="camera">摄像头</option>
            <option value="sensor">传感器</option>
          </select>
          <button onClick={openCreate} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
            <span className="text-lg leading-none">+</span> 新增设备
          </button>
        </div>
      </div>

      {/* 表格 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-400">加载中...</div>
        ) : devices.length === 0 ? (
          <div className="py-20 text-center text-gray-400">暂无设备数据</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">名称</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">电量</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">信号</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">固件版本</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">所在房间</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">关联老人</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id} className="border-t hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-medium text-gray-800 mr-1">{typeIcons[d.type] || '📟'}</span>
                    {d.name}
                  </td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{typeLabels[d.type] || d.type}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${statusColors[d.status] || 'bg-gray-100'}`}>{statusLabels[d.status] || d.status}</span></td>
                  <td className="px-4 py-3">
                    {d.batteryLevel != null ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-200 rounded overflow-hidden">
                          <div className={`h-full rounded ${d.batteryLevel <= 20 ? 'bg-red-500' : d.batteryLevel <= 50 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${d.batteryLevel}%` }} />
                        </div>
                        <span className="text-xs text-gray-600">{d.batteryLevel}%</span>
                      </div>
                    ) : '-'}
                  </td>
                  <td className="px-4 py-3">{d.signalStrength != null ? `${d.signalStrength}%` : '-'}</td>
                  <td className="px-4 py-3 text-xs text-gray-500 font-mono">{d.firmwareVersion}</td>
                  <td className="px-4 py-3">{d.room?.roomNumber || '-'}</td>
                  <td className="px-4 py-3">{d.elderly?.name || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(d)} className="text-blue-600 hover:text-blue-800 text-sm px-2 py-1 hover:bg-blue-50 rounded transition-colors">编辑</button>
                      <button onClick={() => setDeleteConfirm(d.id)} className="text-red-600 hover:text-red-800 text-sm px-2 py-1 hover:bg-red-50 rounded transition-colors">删除</button>
                      {deleteConfirm === d.id && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg absolute z-10 ml-[-80px] shadow-lg">
                          <p className="text-xs text-red-700 mb-2">确认删除该设备？此操作不可恢复。</p>
                          <div className="flex gap-2">
                            <button onClick={() => handleDelete(d.id)} disabled={submitting} className="text-xs px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">{submitting ? '删除中...' : '确认'}</button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-xs px-3 py-1 border border-gray-300 rounded hover:bg-gray-50">取消</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 创建/编辑弹窗 */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModalMode(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-800">{modalMode === 'create' ? '新增设备' : '编辑设备'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">设备类型 *</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required>
                  <option value="radar">毫米波雷达</option>
                  <option value="bracelet">智能手环</option>
                  <option value="camera">摄像头</option>
                  <option value="sensor">传感器</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">设备名称 *</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="例如：雷达-101" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">所在房间</label>
                  <select value={form.roomId || ''} onChange={e => setForm(f => ({ ...f, roomId: e.target.value || undefined }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="">不绑定房间</option>
                    {rooms.map(r => <option key={r.id} value={r.id}>{r.roomNumber}室</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">关联老人</label>
                  <select value={form.elderlyId || ''} onChange={e => setForm(f => ({ ...f, elderlyId: e.target.value || undefined }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="">不绑定老人（仅限手环）</option>
                    {elderlyList.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">固件版本</label>
                <input type="text" value={form.firmwareVersion} onChange={e => setForm(f => ({ ...f, firmwareVersion: e.target.value }))} placeholder="例如：v2.1.0" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalMode(null)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">取消</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">{submitting ? '提交中...' : modalMode === 'create' ? '创建' : '保存'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
