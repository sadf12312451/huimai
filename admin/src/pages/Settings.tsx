import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

interface Setting {
  id: string;
  key: string;
  value: string;
  category: string;
  label: string;
  valueType: string;
}

export default function Settings() {
  const [settings, setSettings] = useState<Record<string, Setting[]>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    apiFetch<Record<string, Setting[]>>('/settings').then(setSettings).catch(() => {});
  }, []);

  const handleSave = async (key: string) => {
    try {
      await apiFetch(`/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value: editValue }) });
      setEditing(null);
      apiFetch<Record<string, Setting[]>>('/settings').then(setSettings);
    } catch (err: unknown) { alert(err instanceof Error ? err.message : '保存失败'); }
  };

  const handleInit = async () => {
    try {
      await apiFetch('/settings/init', { method: 'POST' });
      apiFetch<Record<string, Setting[]>>('/settings').then(setSettings);
    } catch (err: unknown) { alert(err instanceof Error ? err.message : '初始化失败'); }
  };

  const categoryLabels: Record<string, string> = { alert: '预警设置', monitor: '监测设置', device: '设备设置', system: '系统设置' };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">系统设置</h1>
        <button onClick={handleInit} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">初始化默认设置</button>
      </div>
      {Object.entries(settings).map(([cat, items]) => (
        <div key={cat} className="bg-white rounded-xl shadow-sm p-6 mb-4">
          <h2 className="text-lg font-semibold mb-4">{categoryLabels[cat] || cat}</h2>
          <div className="space-y-3">
            {items.map(s => (
              <div key={s.key} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <div className="font-medium text-sm">{s.label}</div>
                  <div className="text-xs text-gray-400">{s.key}</div>
                </div>
                <div className="flex items-center gap-2">
                  {editing === s.key ? (
                    <>
                      <input value={editValue} onChange={e => setEditValue(e.target.value)} className="px-3 py-1 border rounded w-32 text-sm" />
                      <button onClick={() => handleSave(s.key)} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">保存</button>
                      <button onClick={() => setEditing(null)} className="px-3 py-1 bg-gray-200 rounded text-sm">取消</button>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{s.value}</span>
                      <button onClick={() => { setEditing(s.key); setEditValue(s.value); }} className="text-blue-600 text-sm">编辑</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
