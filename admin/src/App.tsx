import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getUser } from './api';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import ElderlyList from './pages/ElderlyList';
import Rooms from './pages/Rooms';
import Devices from './pages/Devices';
import Alerts from './pages/Alerts';
import Tasks from './pages/Tasks';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import Shifts from './pages/Shifts';
import AlertRules from './pages/AlertRules';

function isAuthenticated(): boolean {
  return !!localStorage.getItem('admin_token');
}

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated);

  useEffect(() => {
    const handler = () => setAuthed(isAuthenticated());
    window.addEventListener('auth-change', handler);
    return () => window.removeEventListener('auth-change', handler);
  }, []);

  if (!authed) {
    return <Login onLogin={() => { setAuthed(true); window.dispatchEvent(new Event('auth-change')); }} />;
  }

  const user = getUser();
  if (user && user.role !== 'admin' && user.role !== 'director') {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">权限不足</h1>
          <p className="text-gray-500">仅管理员和主管可访问管理后台</p>
          <button onClick={() => { localStorage.clear(); setAuthed(false); }} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">返回登录</button>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="elderly" element={<ElderlyList />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="devices" element={<Devices />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="settings" element={<Settings />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="shifts" element={<Shifts />} />
        <Route path="alert-rules" element={<AlertRules />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
