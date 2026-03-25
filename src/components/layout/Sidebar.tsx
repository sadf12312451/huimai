import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Heart, 
  Activity, 
  AlertTriangle, 
  Video, 
  ClipboardList,
  FileText,
  Settings,
  ChevronRight,
  Stethoscope,
  Watch,
  BarChart3,
  Shield,
} from 'lucide-react';
import type { UserRole } from '@/types';
import { mockRooms, mockElderly } from '@/data/mock';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string, params?: Record<string, string>) => void;
  userRole?: UserRole;
  collapsed?: boolean;
  className?: string;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
  children?: { id: string; label: string; roles: UserRole[] }[];
}

const menuItems: MenuItem[] = [
  { 
    id: 'dashboard', 
    label: '首页总览', 
    icon: <LayoutDashboard className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver', 'maintenance'] 
  },
  { 
    id: 'rooms', 
    label: '房间态势', 
    icon: <Building2 className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver', 'maintenance'],
    children: [
      { id: 'room-overview', label: '全院房间态势', roles: ['admin', 'director', 'caregiver'] },
      { id: 'room-detail', label: '房间详情', roles: ['admin', 'director', 'caregiver'] },
    ]
  },
  { 
    id: 'elderly', 
    label: '老人监护', 
    icon: <Users className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver', 'family'],
    children: [
      { id: 'elderly-center', label: '老人监护中心', roles: ['admin', 'director', 'caregiver'] },
      { id: 'elderly-detail', label: '老人详情', roles: ['admin', 'director', 'caregiver', 'family'] },
    ]
  },
  { 
    id: 'vitals', 
    label: '生命体征', 
    icon: <Heart className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver'],
    children: [
      { id: 'vitals-realtime', label: '实时生命体征', roles: ['admin', 'director', 'caregiver'] },
      { id: 'vitals-heart', label: '心率监测', roles: ['admin', 'director', 'caregiver'] },
      { id: 'vitals-breath', label: '呼吸监测', roles: ['admin', 'director', 'caregiver'] },
    ]
  },
  { 
    id: 'behavior', 
    label: '行为监测', 
    icon: <Activity className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver'] 
  },
  { 
    id: 'alerts', 
    label: '告警处置', 
    icon: <AlertTriangle className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver', 'maintenance'] 
  },
  { 
    id: 'video', 
    label: '视频监控', 
    icon: <Video className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver'] 
  },
  { 
    id: 'disease', 
    label: '疾病风险', 
    icon: <Stethoscope className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver'] 
  },
  { 
    id: 'tasks', 
    label: '护理任务', 
    icon: <ClipboardList className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver'] 
  },
  { 
    id: 'health-records', 
    label: '健康档案', 
    icon: <FileText className="w-5 h-5" />, 
    roles: ['admin', 'director', 'caregiver', 'family'] 
  },
  { 
    id: 'devices', 
    label: '设备管理', 
    icon: <Watch className="w-5 h-5" />, 
    roles: ['admin', 'director', 'maintenance'] 
  },
  { 
    id: 'reports', 
    label: '数据报表', 
    icon: <BarChart3 className="w-5 h-5" />, 
    roles: ['admin', 'director'] 
  },
  { 
    id: 'settings', 
    label: '系统配置', 
    icon: <Settings className="w-5 h-5" />, 
    roles: ['admin'] 
  },
];

export function Sidebar({
  currentPage,
  onPageChange,
  userRole = 'director',
  collapsed = false,
  className = '',
}: SidebarProps) {
  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className={`
        h-full bg-slate-900/95 backdrop-blur-md border-r border-slate-700/50
        overflow-y-auto
        ${collapsed ? 'w-16' : 'w-56'}
        ${className}
      `}
    >
      <nav className="p-3 space-y-1">
        {filteredMenuItems.map((item) => (
          <div key={item.id}>
            <motion.button
              onClick={() => onPageChange(item.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                transition-all duration-200
                ${currentPage === item.id || currentPage.startsWith(item.id)
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-slate-800/50'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className={currentPage === item.id ? 'text-cyan-400' : ''}>
                {item.icon}
              </span>
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.children && (
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  )}
                </>
              )}
            </motion.button>
            
            {!collapsed && item.children && (
              <div className="ml-4 mt-1 space-y-1">
                {item.children
                  .filter(child => child.roles.includes(userRole))
                  .map(child => (
                    <motion.button
                      key={child.id}
                      onClick={() => {
                        if (child.id === 'room-detail') {
                          onPageChange(child.id, { roomId: mockRooms[0]?.id || 'R101' });
                        } else if (child.id === 'elderly-detail') {
                          onPageChange(child.id, { elderlyId: mockElderly[0]?.id || 'E001' });
                        } else {
                          onPageChange(child.id);
                        }
                      }}
                      className={`
                        w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs
                        transition-all duration-200
                        ${currentPage === child.id
                          ? 'bg-cyan-500/10 text-cyan-400'
                          : 'text-gray-500 hover:text-gray-300 hover:bg-slate-800/30'
                        }
                      `}
                      whileHover={{ x: 2 }}
                    >
                      <span className="w-1 h-1 rounded-full bg-current" />
                      {child.label}
                    </motion.button>
                  ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      
      {!collapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700/50">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Shield className="w-4 h-4 text-green-400" />
            <span>系统安全运行中</span>
          </div>
          <div className="mt-1 text-xs text-gray-600">
            数据同步: 实时
          </div>
        </div>
      )}
    </motion.aside>
  );
}
