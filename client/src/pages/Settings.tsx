// ShareSphere — Settings & Technical Documentation
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { toast } from 'sonner';
import { useLocation } from 'wouter';
import {
  User, Shield, Bell, Database, Code, LogOut, ChevronRight,
  Smartphone, Globe, Info, FileCode, Lock
} from 'lucide-react';

const LOGO = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-logo-icon-PwUuZykbmhQ5owgvkW2esd.png';

const FIRESTORE_SCHEMA = `// Firestore NoSQL Şeması
/users/{uid}
  - name: String
  - email: String
  - created_at: Timestamp

/events/{event_id}
  - event_name: String
  - created_by: String (uid)
  - members: Array[uid]
  - created_at: Timestamp
  - location: GeoPoint (optional)

  /events/{event_id}/photos/{photo_id}
    - storage_url: String
    - thumbnail_url: String
    - uploaded_by: String (uid)
    - uploaded_at: Timestamp
    - ai_tags: Array[String]
    - aesthetic_score: Float

  /events/{event_id}/messages/{message_id}
    - sender_id: String
    - sender_name: String
    - message_type: "text" | "image"
    - content: String
    - timestamp: Timestamp`;

export default function Settings() {
  const { currentUser, logout } = useApp();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation('/');
    toast.success('Çıkış yapıldı');
  };

  const settingsSections = [
    {
      title: 'Hesap',
      items: [
        { icon: User, label: 'Profil Bilgileri', sub: currentUser?.name, action: () => toast.info('Profil düzenleme yakında') },
        { icon: Lock, label: 'Şifre Değiştir', sub: 'Firebase Auth', action: () => toast.info('Şifre değiştirme yakında') },
        { icon: Shield, label: 'Gizlilik', sub: 'Veri politikası', action: () => toast.info('Gizlilik ayarları yakında') },
      ],
    },
    {
      title: 'Bildirimler',
      items: [
        { icon: Bell, label: 'Push Bildirimleri', sub: 'FCM ile yönetilir', action: () => toast.info('Bildirim ayarları yakında') },
        { icon: Globe, label: 'Etkinlik Bildirimleri', sub: 'Yeni fotoğraf & mesaj', action: () => toast.info('Etkinlik bildirimleri yakında') },
      ],
    },
    {
      title: 'Teknik',
      items: [
        { icon: Database, label: 'Firestore Şeması', sub: 'NoSQL yapısını görüntüle', action: () => toast.info('Şema aşağıda görüntüleniyor') },
        { icon: Code, label: 'API Dokümantasyonu', sub: 'Gemini & Firebase', action: () => toast.info('API docs yakında') },
        { icon: Smartphone, label: 'Uygulama Bilgisi', sub: 'v1.0.0 — Flutter + Firebase', action: () => {} },
      ],
    },
  ];

  return (
    <AppLayout title="Ayarlar">
      <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-6 max-w-2xl mx-auto">
        {/* Profile Card */}
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="relative">
            <img
              src={currentUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
              alt="Avatar"
              className="w-16 h-16 rounded-2xl border-2 border-[oklch(0.65_0.22_230/0.5)]"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full btn-glow flex items-center justify-center">
              <div className="status-dot" style={{ width: 6, height: 6 }} />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-lg truncate" style={{ fontFamily: 'Space Grotesk' }}>
              {currentUser?.name || 'Kullanıcı'}
            </h3>
            <p className="text-white/50 text-sm truncate">{currentUser?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] px-2 py-0.5 rounded-full text-[oklch(0.65_0.22_230)]"
                style={{ background: 'oklch(0.65 0.22 230 / 0.15)', border: '1px solid oklch(0.65 0.22 230 / 0.25)' }}>
                Firebase Auth
              </span>
            </div>
          </div>
        </div>

        {/* Settings Sections */}
        {settingsSections.map(section => (
          <div key={section.title} className="space-y-2">
            <h4 className="text-white/40 text-xs font-semibold uppercase tracking-wider px-1" style={{ fontFamily: 'Space Grotesk' }}>
              {section.title}
            </h4>
            <div className="glass-card overflow-hidden divide-y divide-white/5">
              {section.items.map(({ icon: Icon, label, sub, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/5 transition-colors text-left"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'oklch(0.65 0.22 230 / 0.12)' }}>
                    <Icon className="w-4 h-4 text-[oklch(0.65_0.22_230)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium" style={{ fontFamily: 'Space Grotesk' }}>{label}</div>
                    {sub && <div className="text-white/40 text-xs mt-0.5">{sub}</div>}
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/20" />
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Firestore Schema */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[oklch(0.70_0.18_160)]" />
            <h4 className="text-white font-semibold text-sm" style={{ fontFamily: 'Space Grotesk' }}>Firestore Veritabanı Şeması</h4>
          </div>
          <pre className="text-[11px] text-white/50 overflow-x-auto leading-relaxed p-3 rounded-xl"
            style={{ background: 'oklch(0.07 0.02 265)', fontFamily: 'JetBrains Mono', border: '1px solid oklch(1 0 0 / 0.06)' }}>
            {FIRESTORE_SCHEMA}
          </pre>
        </div>

        {/* App Info */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-3">
            <img src={LOGO} alt="Logo" className="w-10 h-10 object-contain" />
            <div>
              <h4 className="text-white font-bold" style={{ fontFamily: 'Space Grotesk' }}>ShareSphere</h4>
              <p className="text-white/40 text-xs">v1.0.0 — Production Ready</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              ['Frontend', 'Flutter (Dart)'],
              ['Backend', 'Firebase Serverless'],
              ['Database', 'Cloud Firestore'],
              ['Storage', 'Firebase Storage'],
              ['Auth', 'Firebase Auth'],
              ['AI', 'Gemini 1.5 Flash'],
              ['State', 'Provider / Bloc'],
              ['Arch', 'Clean Architecture'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between px-3 py-2 rounded-lg" style={{ background: 'oklch(1 0 0 / 0.04)' }}>
                <span className="text-white/40">{k}</span>
                <span className="text-white/70 font-medium" style={{ fontFamily: 'Space Grotesk' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-all border border-red-400/20 font-medium"
          style={{ fontFamily: 'Space Grotesk' }}
        >
          <LogOut className="w-4 h-4" />
          Çıkış Yap
        </button>

        {/* Copyright */}
        <div className="text-center space-y-1 pt-2">
          <p className="text-white/30 text-xs">
            © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
          </p>
          <p className="text-white/15 text-[10px]">
            ShareSphere — Akıllı Paylaşım Galerisi · 2025
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
