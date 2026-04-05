import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../api';
import { LayoutDashboard, Users, Heart, DoorOpen, Cpu, Bell, ClipboardList, Settings, FileText, Calendar, Shield } from 'lucide-react';

const navItems = [
  { to: '/', label: '仪表盘', icon: LayoutDashboard },
  { to: '/users', label: '用户管理', icon: Users },
  { to: '/elderly', label: '老人管理', icon: Heart },
  { to: '/rooms', label: '房间管理', icon: DoorOpen },
  { to: '/devices', label: '设备管理', icon: Cpu },
  { to: '/alerts', label: '预警管理', icon: Bell },
  { to: '/alert-rules', label: '预警规则', icon: Shield },
  { to: '/tasks', label: '任务管理', icon: ClipboardList },
  { to: '/shifts', label: '排班管理', icon: Calendar },
  { to: '/settings', label: '系统设置', icon: Settings },
  { to: '/audit-logs', label: '操作日志', icon: FileText },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = async () => {
    await logout();
    window.dispatchEvent(new Event('auth-change'));
    navigate('/login');
  };

  return (
    <div className="flex h-screen">
      <aside className="w-56 bg-slate-900 text-white flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <h1 className="text-lg font-bold">慧脉智护</h1>
          <p className="text-xs text-slate-400">管理后台</p>
        </div>
        <nav className="flex-1 py-2 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700">
          <div className="text-sm">{String(user?.name ?? '管理员')}</div>
          <div className="text-xs text-slate-400">{String(user?.role ?? '')}</div>
          <button onClick={handleLogout} className="mt-2 text-xs text-red-400 hover:text-red-300">退出登录</button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <Outlet />
      </main>
    </div>
  );
}
