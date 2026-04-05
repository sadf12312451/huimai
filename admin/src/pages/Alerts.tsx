import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../api';

interface Alert {
  id: string;
  type: string;
  level: string;
  status: string;
  message: string;
  confidence?: number;
  videoUrl?: string | null;
  handleNote?: string | null;
  handledAt?: string | null;
  room: { id?: string; roomNumber: string } | null;
  elderly: { name: string } | null;
  handler: { name: string } | null;
  createdAt: string;
}

const levelConfig: Record<string, { color: string; label: string; icon: string }> = {
  low: { color: 'bg-blue-50 text-blue-700 border-blue-200', label: '低', icon: 'ℹ️' },
  medium: { color: 'bg-yellow-50 text-yellow-700 border-yellow-200', label: '中', icon: '⚠️' },
  high: { color: 'bg-orange-50 text-orange-700 border-orange-200', label: '高', icon: '🔥' },
  critical: { color: 'bg-red-50 text-red-700 border-red-200', label: '紧急', icon: '🚨' },
};

const typeLabels: Record<string, string> = {
  fall: '跌倒检测',
  heart_rate_high: '心率过高',
  heart_rate_low: '心率过低',
  breath_abnormal: '呼吸异常',
  breath_pause: '呼吸暂停',
  static_long: '长时间静止',
  device_offline: '设备离线',
  heartbeat_abnormal: '心律异常',
  leave_bed: '离床预警',
  sos: 'SOS呼叫',
};

const statusConfig: Record<string, { color: string; label: string; dotColor: string }> = {
  pending: { color: 'bg-gray-50 text-gray-700 border-gray-300', label: '待处理', dotColor: 'bg-gray-400' },
  processing: { color: 'bg-blue-50 text-blue-600 border-blue-200', label: '处理中', dotColor: 'bg-blue-500' },
  resolved: { color: 'bg-green-50 text-green-700 border-green-200', label: '已解决', dotColor: 'bg-green-500' },
  false_alarm: { color: 'bg-purple-50 text-purple-700 border-purple-200', label: '误报', dotColor: 'bg-purple-500' },
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: '', type: '', level: '' });
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // 详情弹窗
  const [detailAlert, setDetailAlert] = useState<Alert | null>(null);

  // 状态操作
  const [actionTarget, setActionTarget] = useState<{ id: string; action: string } | null>(null);
  const [handleNoteInput, setHandleNoteInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 统计
  const stats = {
    pending: alerts.filter(a => a.status === 'pending').length,
    processing: alerts.filter(a => a.status === 'processing').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
    total,
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (filters.status) params.set('status', filters.status);
      if (filters.type) params.set('type', filters.type);
      if (filters.level) params.set('level', filters.level);
      const data = await apiFetch<{ total: number; list: Alert[] }>(`/alerts?${params}`);
      setAlerts(data.list || []);
      setTotal(data.total || 0);
    } catch { /* silent */ } finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  // 查看详情
  const viewDetail = async (item: Alert) => {
    try {
      const data = await apiFetch<Alert>('/alerts/' + item.id);
      setDetailAlert(data);
    } catch { window.alert('加载详情失败'); }
  };

  // 执行状态变更
  const handleStatusChange = async () => {
    if (!actionTarget) return;
    setSubmitting(true);
    try {
      await apiFetch(`/alerts/${actionTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: actionTarget.action,
          handleNote: handleNoteInput || undefined,
        }),
      });
      setActionTarget(null);
      setHandleNoteInput('');
      load();
      if (detailAlert?.id === actionTarget.id) setDetailAlert(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : '操作失败');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="p-6">
      {/* 头部 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">预警管理</h1>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-l-gray-400">
          <div className="text-sm text-gray-500">全部预警</div>
          <div className="text-2xl font-bold mt-1">{stats.total}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-l-yellow-400">
          <div className="text-sm text-gray-500">待处理</div>
          <div className="text-2xl font-bold mt-1 text-yellow-600">{stats.pending}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-l-blue-400">
          <div className="text-sm text-gray-500">处理中</div>
          <div className="text-2xl font-bold mt-1 text-blue-600">{stats.processing}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-l-green-400">
          <div className="text-sm text-gray-500">已解决</div>
          <div className="text-2xl font-bold mt-1 text-green-600">{stats.resolved}</div>
        </div>
      </div>

      {/* 过滤器 */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <select value={filters.status} onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">全部状态</option>
          <option value="pending">待处理</option>
          <option value="processing">处理中</option>
          <option value="resolved">已解决</option>
        </select>
        <select value={filters.type} onChange={e => { setFilters(f => ({ ...f, type: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">全部类型</option>
          <option value="fall">跌倒检测</option>
          <option value="heart_rate_high">心率过高</option>
          <option value="heart_rate_low">心率过低</option>
          <option value="breath_abnormal">呼吸异常</option>
          <option value="breath_pause">呼吸暂停</option>
          <option value="static_long">长时间静止</option>
          <option value="device_offline">设备离线</option>
          <option value="heartbeat_abnormal">心律异常</option>
          <option value="leave_bed">离床预警</option>
        </select>
        <select value={filters.level} onChange={e => { setFilters(f => ({ ...f, level: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">全部级别</option>
          <option value="critical">紧急</option>
          <option value="high">高</option>
          <option value="medium">中</option>
          <option value="low">低</option>
        </select>
      </div>

      {/* 表格 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-400">加载中...</div>
        ) : alerts.length === 0 ? (
          <div className="py-20 text-center text-gray-400">暂无预警数据</div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-16">级别</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">消息内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">房间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">老人</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">置信度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map(a => {
                  const lvl = levelConfig[a.level] || { color: 'bg-gray-100 text-gray-700', label: a.level, icon: '❓' };
                  const st = statusConfig[a.status] || { color: 'bg-gray-100 text-gray-700', label: a.status, dotColor: 'bg-gray-400' };
                  return (
                    <tr key={a.id} className="border-t hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${lvl.color}`}>{lvl.icon} {lvl.label}</span></td>
                      <td className="px-4 py-3 text-sm">{typeLabels[a.type] || a.type}</td>
                      <td className="px-4 py-3 max-w-xs">
                        <div className="text-sm truncate" title={a.message}>{a.message}</div>
                        {a.confidence != null && <div className="text-xs text-gray-400 mt-0.5">置信度: {(a.confidence * 100).toFixed(0)}%</div>}
                      </td>
                      <td className="px-4 py-3 text-sm">{a.room?.roomNumber || '-'}</td>
                      <td className="px-4 py-3 text-sm">{a.elderly?.name || '-'}</td>
                      <td className="px-4 py-3 text-sm">{a.confidence != null ? `${(a.confidence * 100).toFixed(0)}%` : '-'}</td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${st.color}`}><span className={`w-1.5 h-1.5 rounded-full ${st.dotColor}`}></span>{st.label}</span></td>
                      <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{new Date(a.createdAt).toLocaleString('zh-CN')}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => viewDetail(a)} className="text-blue-600 hover:text-blue-800 text-sm px-2 py-1 hover:bg-blue-50 rounded transition-colors">详情</button>
                          {a.status === 'pending' && (
                            <>
                              <button onClick={() => { setActionTarget({ id: a.id, action: 'processing' }); setHandleNoteInput(''); }} className="text-orange-600 hover:text-orange-800 text-sm px-2 py-1 hover:bg-orange-50 rounded transition-colors">认领</button>
                              <button onClick={() => { setActionTarget({ id: a.id, action: 'resolved' }); setHandleNoteInput(''); }} className="text-green-600 hover:text-green-800 text-sm px-2 py-1 hover:bg-green-50 rounded transition-colors">直接解决</button>
                              <button onClick={() => { setActionTarget({ id: a.id, action: 'false_alarm' }); setHandleNoteInput(''); }} className="text-purple-600 hover:text-purple-800 text-sm px-2 py-1 hover:bg-purple-50 rounded transition-colors">误报</button>
                            </>
                          )}
                          {a.status === 'processing' && (
                            <button onClick={() => { setActionTarget({ id: a.id, action: 'resolved' }); setHandleNoteInput(''); }} className="text-green-600 hover:text-green-800 text-sm px-2 py-1 hover:bg-green-50 rounded transition-colors">完成处理</button>
                          )}
                        </div>
                        {/* 行内操作面板 */}
                        {actionTarget && actionTarget.id === a.id && (
                          <div className="mt-2 absolute z-10 ml-[-60px] bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 space-y-3">
                            <div className="text-sm font-medium text-gray-800">
                              {actionTarget.action === 'processing' && '认领告警'}
                              {actionTarget.action === 'resolved' && '解决告警'}
                              {actionTarget.action === 'false_alarm' && '标记为误报'}
                            </div>
                            <textarea
                              value={handleNoteInput}
                              onChange={e => setHandleNoteInput(e.target.value)}
                              placeholder="填写处理备注（可选）"
                              rows={3}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            />
                            <div className="flex gap-2">
                              <button onClick={handleStatusChange} disabled={submitting} className="flex-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">{submitting ? '处理中...' : '确认'}</button>
                              <button onClick={() => setActionTarget(null)} className="px-3 py-1.5 border border-gray-300 text-sm rounded-lg hover:bg-gray-50 transition-colors">取消</button>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {/* 分页 */}
            {total > pageSize && (
              <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
                <span className="text-sm text-gray-500">共 {total} 条记录</span>
                <div className="flex gap-2">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed">上一页</button>
                  <span className="px-3 py-1.5 text-sm text-gray-600">{page} / {Math.ceil(total / pageSize)}</span>
                  <button disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed">下一页</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 详情弹窗 */}
      {detailAlert && (() => {
        const lvl = levelConfig[detailAlert.level] || { color: 'bg-gray-100', label: detailAlert.level };
        const st = statusConfig[detailAlert.status] || { color: 'bg-gray-100', label: detailAlert.status };
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={() => setDetailAlert(null)} />
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
              <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">告警详情</h2>
                <button onClick={() => setDetailAlert(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
              </div>
              <div className="p-6 space-y-4">
                {/* 基本信息 */}
                <div className="flex gap-4">
                  <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium ${lvl.color}`}>{lvl.label}</span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border ${st.color}`}>
                    <span className={`w-2 h-2 rounded-full ${st.dotColor}`}></span>{st.label}
                  </span>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">告警类型</div>
                  <div className="font-medium">{typeLabels[detailAlert.type] || detailAlert.type}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">告警内容</div>
                  <div className="font-medium bg-gray-50 p-3 rounded-lg">{detailAlert.message}</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">所在房间</div>
                    <div className="font-medium">{detailAlert.room?.roomNumber || '-'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">关联老人</div>
                    <div className="font-medium">{detailAlert.elderly?.name || '-'}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">发生时间</div>
                    <div className="font-mono text-sm">{new Date(detailAlert.createdAt).toLocaleString('zh-CN')}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">置信度</div>
                    <div className="font-medium">{detailAlert.confidence != null ? `${(detailAlert.confidence * 100).toFixed(1)}%` : '-'}</div>
                  </div>
                </div>
                {/* 处理信息 */}
                {(detailAlert.handler || detailAlert.handleNote || detailAlert.handledAt) && (
                  <div className="border-t pt-4 mt-2">
                    <div className="text-sm font-medium text-gray-700 mb-2">处理记录</div>
                    {detailAlert.handler && <div>处理人：<span className="font-medium">{detailAlert.handler.name}</span></div>}
                    {detailAlert.handledAt && <div>处理时间：<span className="font-mono text-sm">{new Date(detailAlert.handledAt).toLocaleString('zh-CN')}</span></div>}
                    {detailAlert.handleNote && (
                      <div className="mt-1 bg-blue-50 p-3 rounded-lg text-sm text-blue-800">备注：{detailAlert.handleNote}</div>
                    )}
                  </div>
                )}

                {/* 操作按钮 */}
                {detailAlert.status !== 'resolved' && detailAlert.status !== 'false_alarm' && (
                  <div className="flex gap-2 pt-2 border-t">
                    {detailAlert.status === 'pending' && (
                      <button onClick={() => { setDetailAlert(null); setActionTarget({ id: detailAlert.id, action: 'processing' }); setHandleNoteInput(''); }} className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm">认领处理</button>
                    )}
                    <button onClick={() => { setDetailAlert(null); setActionTarget({ id: detailAlert.id, action: 'resolved' }); setHandleNoteInput(''); }} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">标记已解决</button>
                    <button onClick={() => { setDetailAlert(null); setActionTarget({ id: detailAlert.id, action: 'false_alarm' }); setHandleNoteInput(''); }} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm">标记误报</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
