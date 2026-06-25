// ShareSphere — Main App Layout with Sidebar Navigation
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useApp } from '@/contexts/AppContext';
import {
  LayoutGrid, MessageSquare, Image, QrCode, Sparkles,
  Settings, LogOut, Bell, Menu, X, ChevronRight, Plus
} from 'lucide-react';
import { toast } from 'sonner';

const LOGO = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-logo-icon-PwUuZykbmhQ5owgvkW2esd.png';

const NAV_ITEMS = [
  { path: '/dashboard', icon: LayoutGrid, label: 'Etkinlikler' },
  { path: '/gallery', icon: Image, label: 'Galeri' },
  { path: '/chat', icon: MessageSquare, label: 'Sohbet' },
  { path: '/qr', icon: QrCode, label: 'QR & Davet' },
  { path: '/ai', icon: Sparkles, label: 'AI Analiz' },
];

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function AppLayout({ children, title }: AppLayoutProps) {
  const [location, setLocation] = useLocation();
  const { currentUser, logout, events, selectedEventId, setSelectedEventId } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifCount] = useState(3);

  const handleLogout = () => {
    logout();
    setLocation('/');
    toast.success('Çıkış yapıldı');
  };

  const selectedEvent = events.find(e => e.event_id === selectedEventId) || events[0];

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, oklch(0.10 0.025 265) 0%, oklch(0.08 0.03 280) 50%, oklch(0.10 0.02 255) 100%)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static top-0 left-0 h-full w-64 z-40 flex flex-col
        transition-transform duration-300 ease-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `} style={{
        background: 'oklch(0.12 0.025 265 / 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid oklch(1 0 0 / 0.08)',
      }}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <img src={LOGO} alt="Logo" className="w-8 h-8 object-contain" />
            <span className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
              Share<span className="gradient-text">Sphere</span>
            </span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Event Badge */}
        {selectedEvent && (
          <div className="mx-4 mt-4 p-3 rounded-xl" style={{ background: 'oklch(0.65 0.22 230 / 0.15)', border: '1px solid oklch(0.65 0.22 230 / 0.25)' }}>
            <div className="flex items-center gap-2 mb-1">
              <div className="status-dot" />
              <span className="text-xs text-[oklch(0.65_0.22_230)] font-medium" style={{ fontFamily: 'Space Grotesk' }}>Aktif Etkinlik</span>
            </div>
            <p className="text-white text-sm font-semibold truncate" style={{ fontFamily: 'Space Grotesk' }}>{selectedEvent.event_name}</p>
            <p className="text-white/50 text-xs mt-0.5">{selectedEvent.members.length} üye · {selectedEvent.photo_count} fotoğraf</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto mt-2">
          {NAV_ITEMS.map(({ path, icon: Icon, label }) => {
            const isActive = location === path || (path === '/dashboard' && location === '/');
            return (
              <button
                key={path}
                onClick={() => { setLocation(path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'nav-item-active'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
                style={{ fontFamily: 'Space Grotesk' }}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{label}</span>
                {isActive && <ChevronRight className="w-3 h-3 ml-auto opacity-60" />}
              </button>
            );
          })}

          <div className="pt-2 border-t border-white/8 mt-2">
            <button
              onClick={() => { setLocation('/settings'); setSidebarOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/50 hover:text-white/80 hover:bg-white/5 transition-all duration-200"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              <Settings className="w-4 h-4" />
              <span>Ayarlar</span>
            </button>
          </div>
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-white/8">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
              alt="Avatar"
              className="w-9 h-9 rounded-full border-2 border-[oklch(0.65_0.22_230/0.5)]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate" style={{ fontFamily: 'Space Grotesk' }}>
                {currentUser?.name || 'Kullanıcı'}
              </p>
              <p className="text-white/40 text-xs truncate">{currentUser?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-white/30 hover:text-red-400 transition-colors p-1"
              title="Çıkış Yap"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <p className="text-white/20 text-[10px] mt-3 text-center leading-tight">
            © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-white/8 flex-shrink-0" style={{ background: 'oklch(0.11 0.025 265 / 0.8)', backdropFilter: 'blur(10px)' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-white/60 hover:text-white transition-colors p-1"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
              {title || 'ShareSphere'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Event selector */}
            <select
              value={selectedEventId || events[0]?.event_id || ''}
              onChange={e => setSelectedEventId(e.target.value)}
              className="hidden sm:block text-xs text-white/70 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[oklch(0.65_0.22_230/0.5)] cursor-pointer"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              {events.map(ev => (
                <option key={ev.event_id} value={ev.event_id} style={{ background: '#1a1a2e' }}>
                  {ev.event_name}
                </option>
              ))}
            </select>

            {/* Notification bell */}
            <button className="relative text-white/60 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5">
              <Bell className="w-5 h-5" />
              {notifCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                  style={{ background: 'oklch(0.65 0.22 230)' }}>
                  {notifCount}
                </span>
              )}
            </button>

            {/* Quick create */}
            <button
              onClick={() => setLocation('/dashboard')}
              className="btn-glow text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Yeni Etkinlik</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto page-enter">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 lg:hidden z-20 flex border-t border-white/8" style={{ background: 'oklch(0.12 0.025 265 / 0.95)', backdropFilter: 'blur(20px)' }}>
        {NAV_ITEMS.map(({ path, icon: Icon, label }) => {
          const isActive = location === path || (path === '/dashboard' && location === '/');
          return (
            <button
              key={path}
              onClick={() => setLocation(path)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-medium transition-all duration-200 ${
                isActive ? 'text-[oklch(0.65_0.22_230)]' : 'text-white/40'
              }`}
              style={{ fontFamily: 'Space Grotesk' }}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'drop-shadow-[0_0_6px_oklch(0.65_0.22_230)]' : ''}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
