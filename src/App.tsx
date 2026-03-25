import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import {
  Dashboard,
  Rooms,
  ElderlyCenter,
  AlertsCenter,
  VitalsCenter,
  BehaviorCenter,
  VideoCenter,
  DevicesCenter,
  DiseaseCenter,
  RoomDetail,
  ElderlyDetail,
  HeartRateMonitor,
  BreathMonitor,
  HealthRecords,
  DataReports,
  CareTasks,
  SettingsPage,
  Notifications
} from '@/pages';
import type { UserRole } from '@/types';
import { ThemeProvider } from '@/hooks/use-theme';
import { MobileHome } from '@/mobile/pages/MobileHome';
import { MobileTasks } from '@/mobile/pages/MobileTasks';
import { MobileElderly } from '@/mobile/pages/MobileElderly';
import { MobileMessages } from '@/mobile/pages/MobileMessages';
import { MobileProfile } from '@/mobile/pages/MobileProfile';
import { MobileLayout } from '@/mobile/components/MobileLayout';
import { LargeTextProvider } from '@/mobile/hooks/use-large-text';
import { mockAlerts } from '@/data/mock';
import { mockNotifications } from '@/data/mock';
import './App.css';

type MobileTab = 'alerts' | 'tasks' | 'elderly' | 'messages' | 'profile';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('director');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString('zh-CN'));
  const [navParams, setNavParams] = useState<Record<string, string>>({});
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);
  const [mobileTab, setMobileTab] = useState<MobileTab>('alerts');
  const [forceDesktop, setForceDesktop] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleString('zh-CN'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (!forceDesktop) {
        setIsMobile(window.innerWidth <= 1024);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [forceDesktop]);

  const handleNavigate = (page: string, params?: Record<string, string>) => {
    setCurrentPage(page);
    if (params) {
      setNavParams(params);
    } else {
      setNavParams({});
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setUserRole(role);
    setCurrentPage('dashboard');
    setNavParams({});
  };

  const renderPage = () => {
    const pageProps = { onNavigate: handleNavigate };

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard {...pageProps} />;
      case 'rooms':
      case 'room-overview':
        return <Rooms {...pageProps} />;
      case 'room-detail':
        return <RoomDetail roomId={navParams.roomId} {...pageProps} />;
      case 'elderly-center':
      case 'elderly':
        return <ElderlyCenter {...pageProps} />;
      case 'elderly-detail':
        return <ElderlyDetail elderlyId={navParams.elderlyId} {...pageProps} />;
      case 'alerts':
        return <AlertsCenter {...pageProps} />;
      case 'vitals':
      case 'vitals-realtime':
        return <VitalsCenter {...pageProps} />;
      case 'vitals-heart':
        return <HeartRateMonitor {...pageProps} />;
      case 'vitals-breath':
        return <BreathMonitor {...pageProps} />;
      case 'behavior':
        return <BehaviorCenter {...pageProps} />;
      case 'video':
        return <VideoCenter {...pageProps} />;
      case 'devices':
        return <DevicesCenter {...pageProps} />;
      case 'disease':
        return <DiseaseCenter {...pageProps} />;
      case 'health-records':
        return <HealthRecords elderlyId={navParams.elderlyId} {...pageProps} />;
      case 'reports':
        return <DataReports {...pageProps} />;
      case 'tasks':
        return <CareTasks {...pageProps} />;
      case 'settings':
        return <SettingsPage {...pageProps} />;
      case 'notifications':
        return <Notifications {...pageProps} />;
      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">页面开发中</h2>
              <p>该功能模块正在开发中，敬请期待...</p>
              <button
                onClick={() => handleNavigate('dashboard')}
                className="mt-4 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
              >
                返回首页
              </button>
            </div>
          </div>
        );
    }
  };

  const renderMobileApp = () => {
    const unreadAlerts = mockAlerts.filter(a => a.status !== 'resolved').length;
    const unreadMessages = mockNotifications.filter(n => !n.read).length;

    const mobileContent = (() => {
      switch (mobileTab) {
        case 'alerts': return <MobileHome />;
        case 'tasks': return <MobileTasks />;
        case 'elderly': return <MobileElderly />;
        case 'messages': return <MobileMessages onNavigate={(page: string) => { handleNavigate(page); }} />;
        case 'profile': return <MobileProfile onSwitchToDesktop={() => { setForceDesktop(true); setIsMobile(false); }} />;
        default: return <MobileHome />;
      }
    })();

    return (
      <LargeTextProvider>
        <div className="mobile-app h-screen flex flex-col bg-slate-950">
          <MobileLayout
            activeTab={mobileTab}
            onTabChange={setMobileTab}
            unreadAlerts={unreadAlerts}
            unreadMessages={unreadMessages}
          >
            {mobileContent}
          </MobileLayout>
        </div>
      </LargeTextProvider>
    );
  };

  return (
    <ThemeProvider>
      {isMobile ? renderMobileApp() : (
        <div className="h-screen flex flex-col bg-slate-950 grid-bg overflow-hidden">
          <Header
            currentTime={currentTime}
            userRole={userRole}
            userName={userRole === 'director' ? '张院长' : userRole === 'caregiver' ? '李护理' : '管理员'}
            onRoleChange={handleRoleChange}
            onNavigate={handleNavigate}
          />

          <div className="flex-1 flex overflow-hidden">
            <Sidebar
              currentPage={currentPage}
              onPageChange={(page: string, params?: Record<string, string>) => handleNavigate(page, params)}
              userRole={userRole}
            />

            <main className="flex-1 overflow-hidden bg-slate-950/50">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>

          <footer className="h-8 bg-slate-900/90 border-t border-slate-700/50 flex items-center justify-between px-4 text-xs">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-gray-400">系统运行正常</span>
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">数据同步: 实时</span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">延迟: 23ms</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => { setForceDesktop(false); setIsMobile(true); }}
                className="text-cyan-400/70 hover:text-cyan-400 transition-colors"
              >
                📱 手机版
              </button>
              <span className="text-gray-600">|</span>
              <span className="text-gray-500">慧脉智护中心 v2.1.0</span>
              <span className="text-gray-600">|</span>
              <span className="text-cyan-400/70">毫米波雷达监测平台</span>
            </div>
          </footer>
        </div>
      )}
    </ThemeProvider>
  );
}

export default App;
