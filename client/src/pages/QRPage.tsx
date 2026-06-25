// ShareSphere — QR Code & Invite Screen
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { toast } from 'sonner';
import { Copy, Share2, Users, Link2, QrCode, CheckCircle2, MapPin, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';

const QR_ILLUSTRATION = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-qr-illustration-b2ZH8eWppdZACQyNiQfMHu.webp';

export default function QRPage() {
  const { events, selectedEventId } = useApp();
  const selectedEvent = events.find(e => e.event_id === selectedEventId) || events[0];
  const [copied, setCopied] = useState(false);

  const deepLink = selectedEvent?.deep_link || 'sharesphere://join/demo';
  const webLink = `https://sharesphere.app/join/${selectedEvent?.event_id || 'demo'}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(webLink)}&bgcolor=0a0a1a&color=0ea5e9&qzone=2`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(webLink);
      setCopied(true);
      toast.success('Link kopyalandı!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Kopyalama başarısız');
    }
  };

  const shareLink = async () => {
    if (navigator.share) {
      await navigator.share({
        title: selectedEvent?.event_name,
        text: `ShareSphere etkinliğine katıl: ${selectedEvent?.event_name}`,
        url: webLink,
      });
    } else {
      copyLink();
    }
  };

  return (
    <AppLayout title="QR Kod & Davet">
      <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-6 max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            Etkinliğe Davet Et
          </h2>
          <p className="text-white/50 text-sm">
            QR kodu tarat veya linki paylaş — arkadaşların anında katılır
          </p>
        </div>

        {/* Event Info */}
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl btn-glow flex items-center justify-center flex-shrink-0">
            <QrCode className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white truncate" style={{ fontFamily: 'Space Grotesk' }}>
              {selectedEvent?.event_name}
            </h3>
            <div className="flex items-center gap-3 mt-1">
              {selectedEvent?.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-white/30" />
                  <span className="text-white/40 text-xs">{selectedEvent.location}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3 text-white/30" />
                <span className="text-white/40 text-xs">{selectedEvent?.members.length} üye</span>
              </div>
            </div>
          </div>
        </div>

        {/* QR Code */}
        <div className="glass-card p-6 flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-56 h-56 rounded-2xl overflow-hidden p-3 flex items-center justify-center"
              style={{ background: 'oklch(0.07 0.02 265)' }}>
              <img
                src={qrUrl}
                alt="QR Code"
                className="w-full h-full object-contain"
                onError={e => {
                  (e.target as HTMLImageElement).src = QR_ILLUSTRATION;
                }}
              />
            </div>
            {/* Corner decorations */}
            <div className="absolute top-1 left-1 w-6 h-6 border-t-2 border-l-2 border-[oklch(0.65_0.22_230)] rounded-tl-lg" />
            <div className="absolute top-1 right-1 w-6 h-6 border-t-2 border-r-2 border-[oklch(0.65_0.22_230)] rounded-tr-lg" />
            <div className="absolute bottom-1 left-1 w-6 h-6 border-b-2 border-l-2 border-[oklch(0.65_0.22_230)] rounded-bl-lg" />
            <div className="absolute bottom-1 right-1 w-6 h-6 border-b-2 border-r-2 border-[oklch(0.65_0.22_230)] rounded-br-lg" />
          </div>

          <div className="text-center">
            <p className="text-white/60 text-sm">QR kodu tarat ve etkinliğe katıl</p>
            <p className="text-white/30 text-xs mt-1 font-mono" style={{ fontFamily: 'JetBrains Mono' }}>
              {deepLink}
            </p>
          </div>

          <div className="flex gap-3 w-full">
            <Button
              onClick={copyLink}
              variant="outline"
              className="flex-1 border-white/15 text-white/70 hover:text-white hover:bg-white/10"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              {copied ? (
                <><CheckCircle2 className="w-4 h-4 mr-2 text-green-400" />Kopyalandı!</>
              ) : (
                <><Copy className="w-4 h-4 mr-2" />Linki Kopyala</>
              )}
            </Button>
            <Button
              onClick={shareLink}
              className="flex-1 btn-glow text-white font-semibold"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Paylaş
            </Button>
          </div>
        </div>

        {/* Deep Link Info */}
        <div className="glass-card p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Link2 className="w-4 h-4 text-[oklch(0.65_0.22_230)]" />
            <span className="text-white font-semibold text-sm" style={{ fontFamily: 'Space Grotesk' }}>Deep Link</span>
          </div>
          <div className="p-3 rounded-xl font-mono text-xs text-[oklch(0.65_0.22_230)] break-all"
            style={{ background: 'oklch(0.65 0.22 230 / 0.08)', border: '1px solid oklch(0.65 0.22 230 / 0.2)', fontFamily: 'JetBrains Mono' }}>
            {webLink}
          </div>
          <p className="text-white/40 text-xs">
            Bu link, uygulamayı yüklü olmayan kullanıcıları App Store / Play Store'a yönlendirir.
          </p>
        </div>

        {/* Members */}
        <div className="glass-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[oklch(0.55_0.20_290)]" />
              <span className="text-white font-semibold text-sm" style={{ fontFamily: 'Space Grotesk' }}>Etkinlik Üyeleri</span>
            </div>
            <span className="text-white/40 text-xs">{selectedEvent?.members.length} kişi</span>
          </div>
          <div className="space-y-2">
            {selectedEvent?.member_details.map(member => (
              <div key={member.uid} className="flex items-center gap-3">
                <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full" />
                <div className="flex-1">
                  <p className="text-white text-sm font-medium" style={{ fontFamily: 'Space Grotesk' }}>{member.name}</p>
                </div>
                <div className="status-dot" />
              </div>
            ))}
          </div>
        </div>

        {/* Geofencing Notice */}
        <div className="glass-card p-4 flex items-start gap-3"
          style={{ border: '1px solid oklch(0.75 0.18 55 / 0.3)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'oklch(0.75 0.18 55 / 0.15)' }}>
            <MapPin className="w-4 h-4 text-[oklch(0.75_0.18_55)]" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm" style={{ fontFamily: 'Space Grotesk' }}>Coğrafi Sınır (Geofencing)</p>
            <p className="text-white/50 text-xs mt-1">
              Etkinlik bölgesine girdiğinizde otomatik bildirim alırsınız. Firebase Cloud Functions ile yönetilir.
            </p>
            <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full text-[oklch(0.75_0.18_55)]"
              style={{ background: 'oklch(0.75 0.18 55 / 0.15)', border: '1px solid oklch(0.75 0.18 55 / 0.3)' }}>
              Aktif
            </span>
          </div>
        </div>

        <div className="text-center pt-2">
          <p className="text-white/20 text-xs">
            © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
