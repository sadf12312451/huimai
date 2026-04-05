import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../api';

interface Building { id: string; name: string; floors: Floor[]; }
interface Floor { id: string; name: string; floorNumber: number; buildingId: string; }

interface Room {
  id: string;
  roomNumber: string;
  type: string;
  capacity: number;
  occupiedCount: number;
  detectedCount: number;
  status: string;
  buildingId: string;
  floorId: string;
  building?: { id: string; name: string };
  floor?: { id: string; name: string; floorNumber: number };
}

type ModalMode = 'create' | 'edit' | null;

const typeLabels: Record<string, string> = { single: '单人间', double: '双人间', suite: '套房', icu: 'ICU' };
const statusLabels: Record<string, string> = { normal: '正常', maintenance: '维护中', alert: '告警', offline: '离线', empty: '空置' };
const statusColors: Record<string, string> = {
  normal: 'bg-green-100 text-green-700',
  maintenance: 'bg-yellow-100 text-yellow-700',
  alert: 'bg-red-100 text-red-700',
  offline: 'bg-gray-100 text-gray-500',
  empty: 'bg-blue-50 text-blue-600',
};

const emptyForm = {
  buildingId: '',
  floorId: '',
  roomNumber: '',
  type: 'single' as const,
  capacity: 1,
};

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState('');

  // 加载房间列表
  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Room[]>('/rooms');
      setRooms(data);
    } catch { /* silent */ } finally { setLoading(false); }
  }, []);

  // 加载楼栋数据（用于表单下拉）
  const loadBuildings = useCallback(async () => {
    try {
      const data = await apiFetch<Building[]>('/rooms/buildings');
      setBuildings(data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => { loadRooms(); }, [loadRooms]);
  useEffect(() => { if (modalMode) loadBuildings(); }, [modalMode, loadBuildings]);

  // 打开创建弹窗
  const openCreate = () => {
    setForm(emptyForm);
    setModalMode('create');
  };

  // 打开编辑弹窗
  const openEdit = (room: Room) => {
    setEditingRoom(room);
    setForm({
      buildingId: room.buildingId || room.building?.id || '',
      floorId: room.floorId || room.floor?.id || '',
      roomNumber: room.roomNumber,
      type: (['single','double','suite','icu'].includes(room.type) ? room.type as 'single' : 'single'),
      capacity: room.capacity,
    });
    setModalMode('edit');
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.buildingId || !form.floorId || !form.roomNumber) { setError('请填写完整信息'); return; }
    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        await apiFetch('/rooms', { method: 'POST', body: JSON.stringify(form) });
      } else {
        await apiFetch(`/rooms/${editingRoom!.id}`, { method: 'PATCH', body: JSON.stringify({
          roomNumber: form.roomNumber,
          type: form.type,
          capacity: form.capacity,
        }) });
      }
      setModalMode(null);
      loadRooms();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '操作失败');
    } finally { setSubmitting(false); }
  };

  // 删除房间
  const handleDelete = async (id: string) => {
    setSubmitting(true);
    try {
      await apiFetch(`/rooms/${id}`, { method: 'DELETE' });
      setDeleteConfirm(null);
      loadRooms();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : '删除失败');
    } finally { setSubmitting(false); }
  };

  // 楼栋变化时重置楼层选择
  const handleBuildingChange = (buildingId: string) => {
    const bld = buildings.find(b => b.id === buildingId);
    setForm(f => ({ ...f, buildingId, floorId: bld?.floors?.[0]?.id || '' }));
  };

  return (
    <div className="p-6">
      {/* 页面头部 */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">房间管理</h1>
          <p className="text-sm text-gray-500 mt-1">共 {rooms.length} 个房间</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
          <span className="text-lg leading-none">+</span> 新增房间
        </button>
      </div>

      {/* 表格 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-400">加载中...</div>
        ) : rooms.length === 0 ? (
          <div className="py-20 text-center text-gray-400">暂无房间数据</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">楼栋</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">楼层</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">房间号</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">入住/容量</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map(r => (
                <tr key={r.id} className="border-t hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">{r.building?.name || '-'}</td>
                  <td className="px-4 py-3">{r.floor ? `${r.floor.name}` : '-'}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{r.roomNumber}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{typeLabels[r.type] || r.type}</span></td>
                  <td className="px-4 py-3"><span className={r.occupiedCount >= r.capacity ? "text-red-600 font-medium" : ""}>{r.occupiedCount}/{r.capacity}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${statusColors[r.status] || 'bg-gray-100'}`}>{statusLabels[r.status] || r.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(r)} className="text-blue-600 hover:text-blue-800 text-sm px-2 py-1 hover:bg-blue-50 rounded transition-colors">编辑</button>
                      <button onClick={() => setDeleteConfirm(r.id)} className="text-red-600 hover:text-red-800 text-sm px-2 py-1 hover:bg-red-50 rounded transition-colors">删除</button>
                    </div>
                    {deleteConfirm === r.id && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-xs text-red-700 mb-2">确认删除该房间？此操作不可恢复。</p>
                        <div className="flex gap-2">
                          <button onClick={() => handleDelete(r.id)} disabled={submitting} className="text-xs px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">{submitting ? '删除中...' : '确认删除'}</button>
                          <button onClick={() => setDeleteConfirm(null)} className="text-xs px-3 py-1 border border-gray-300 rounded hover:bg-gray-50">取消</button>
                        </div>
                      </div>
                    )}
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
              <h2 className="text-lg font-semibold text-gray-800">{modalMode === 'create' ? '新增房间' : '编辑房间'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
              {modalMode === 'create' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">所属楼栋 *</label>
                    <select value={form.buildingId} onChange={e => handleBuildingChange(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="">请选择楼栋</option>
                      {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">所属楼层 *</label>
                    <select value={form.floorId} onChange={e => setForm(f => ({ ...f, floorId: e.target.value }))} required disabled={!form.buildingId} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100">
                      {!form.buildingId && <option value="">请先选择楼栋</option>}
                      {buildings.find(b => b.id === form.buildingId)?.floors.map(fl => (
                        <option key={fl.id} value={fl.id}>{fl.name} ({fl.floorNumber}F)</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">房间号 *</label>
                <input type="text" value={form.roomNumber} onChange={e => setForm(f => ({ ...f, roomNumber: e.target.value }))} placeholder="例如：101" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">类型 *</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="single">单人间</option>
                    <option value="double">双人间</option>
                    <option value="suite">套房</option>
                    <option value="icu">ICU</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">容量 *</label>
                  <input type="number" min={1} max={10} value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: parseInt(e.target.value) || 1 }))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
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
