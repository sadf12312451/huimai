import { motion } from 'framer-motion';
import { 
  Activity, 
  Bell, 
  Settings, 
  User, 
  LogOut,
  Moon,
  Sun,
  Monitor
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import type { UserRole } from '@/types';
import { useTheme } from '@/hooks/use-theme';
import { mockNotifications } from '@/data/mock';

interface HeaderProps {
  currentTime?: string;
  userRole?: UserRole;
  userName?: string;
  onRoleChange?: (role: UserRole) => void;
  onNavigate?: (page: string, params?: Record<string, string>) => void;
  className?: string;
}

const roleLabels: Record<UserRole, string> = {
  admin: '系统管理员',
  director: '院长',
  caregiver: '护理',
  maintenance: '运维人员',
  family: '家属',
};

export function Header({
  currentTime = new Date().toLocaleString('zh-CN'),
  userRole = 'director',
  userName = '张院长',
  onRoleChange,
  onNavigate,
  className = '',
}: HeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
        setShowRoleMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleFullscreen = () => {
    if (isFullscreen) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  };

  const unreadCount = mockNotifications.filter(n => !n.read).length;
  const recentNotifications = mockNotifications.filter(n => !n.read).slice(0, 5);

  const roles: UserRole[] = ['director', 'caregiver', 'maintenance', 'admin'];

  return (
    <header className={`relative z-50 ${className}`}>
      {/* Top bar with scan line effect */}
      <div className="h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />
      
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-700/50 px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and title */}
          <div className="flex items-center gap-4">
            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="relative">
                <Activity className="w-8 h-8 text-cyan-400" />
                <div className="absolute inset-0 bg-cyan-400/30 blur-lg rounded-full" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-wide">
                  慧脉智护中心
                </h1>
                <p className="text-xs text-cyan-400/70">智慧医疗雷达监测平台</p>
              </div>
            </motion.div>
            
            {/* Role indicator */}
            <div className="relative" ref={roleMenuRef}>
              <motion.button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-gray-300 hover:text-white hover:border-cyan-500/30 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <User className="w-4 h-4" />
                <span>{roleLabels[userRole]}</span>
                <span className="text-gray-500">|</span>
                <span>{userName}</span>
              </motion.button>
              
              {/* Role menu */}
              {showRoleMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full left-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50"
                >
                  {roles.map((role) => (
                    <button
                      key={role}
                      onClick={() => {
                        onRoleChange?.(role);
                        setShowRoleMenu(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 transition-colors ${
                        userRole === role ? 'text-cyan-400 bg-cyan-500/10' : 'text-gray-300'
                      }`}
                    >
                      {roleLabels[role]}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
          
          {/* Center - Time */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-lg font-mono-num text-cyan-400">{currentTime}</div>
            <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                系统运行正常
              </span>
              <span>v2.1.0</span>
            </div>
          </motion.div>
          
          {/* Right side actions */}
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
            >
              {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                  {unreadCount}
                </span>
              </button>

              {showNotifMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full right-0 mt-2 w-80 bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-700/50 flex items-center justify-between">
                    <span className="text-sm font-medium text-white">消息通知</span>
                    <span className="text-xs text-cyan-400">{unreadCount}条未读</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {recentNotifications.map(notif => (
                      <button
                        key={notif.id}
                        onClick={() => { setShowNotifMenu(false); onNavigate?.('notifications'); }}
                        className="w-full px-4 py-3 text-left hover:bg-slate-700/50 transition-colors border-b border-slate-700/30 last:border-0"
                      >
                        <div className="flex items-start gap-2">
                          <span className={`flex-shrink-0 mt-0.5 w-2 h-2 rounded-full ${notif.read ? 'bg-transparent' : 'bg-cyan-400'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white truncate">{notif.title}</div>
                            <div className="text-xs text-gray-500 truncate">{notif.summary}</div>
                            <div className="text-xs text-gray-600 mt-0.5">{notif.timestamp.split(' ')[1]}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => { setShowNotifMenu(false); onNavigate?.('notifications'); }}
                    className="w-full px-4 py-2.5 text-center text-sm text-cyan-400 hover:bg-slate-700/50 transition-colors border-t border-slate-700/50"
                  >
                    查看全部消息
                  </button>
                </motion.div>
              )}
            </div>
            
            {/* Settings */}
            <button
              onClick={() => onNavigate?.('settings')}
              className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
            
            {/* Fullscreen */}
            <button onClick={toggleFullscreen} className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-white hover:border-cyan-500/30 transition-colors">
              <Monitor className="w-4 h-4" />
            </button>
            
            {/* Logout */}
            <button onClick={() => { if (window.confirm('确定要退出系统吗？')) onNavigate?.('dashboard'); }} className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </div>
      
      {/* Decorative line */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent" />
    </header>
  );
}
