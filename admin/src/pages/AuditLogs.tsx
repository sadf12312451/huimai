import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

interface AuditLog {
  id: string;
  userId: string | null;
  userName: string | null;
  userRole: string | null;
  action: string;
  module: string;
  targetId: string | null;
  detail: string | null;
  ip: string | null;
  createdAt: string;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    apiFetch<{ list: AuditLog[]; total: number }>(`/audit-logs?page=${page}&pageSize=20`).then(r => {
      setLogs(r.list || []);
      setTotal(r.total || 0);
    }).catch(() => {});
  }, [page]);

  const totalPages = Math.ceil(total / 20);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">操作日志</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">时间</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作人</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">角色</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">模块</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3">{l.userName || '-'}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs">{l.userRole || '-'}</span></td>
                <td className="px-4 py-3">{l.module}</td>
                <td className="px-4 py-3 text-sm max-w-xs truncate">{l.action}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{l.ip || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 border rounded disabled:opacity-50">上一页</button>
          <span className="px-3 py-1">{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 border rounded disabled:opacity-50">下一页</button>
        </div>
      )}
    </div>
  );
}
