// ShareSphere — Dashboard: Event List & Creation
import { useState } from 'react';
import { useLocation } from 'wouter';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Plus, MapPin, Users, Image, MessageSquare, Calendar,
  ArrowRight, QrCode, Sparkles, TrendingUp
} from 'lucide-react';
import { formatTime } from '@/lib/store';

const GALLERY_PREVIEW = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-gallery-preview-kw7Tr5BUV7yCrRniqx3dnp.webp';

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { events, createEvent, setSelectedEventId, currentUser } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) { toast.error('Etkinlik adı gerekli'); return; }
    setCreating(true);
    await new Promise(r => setTimeout(r, 600));
    const ev = createEvent(newName, newDesc, newLoc);
    setSelectedEventId(ev.event_id);
    toast.success(`"${newName}" etkinliği oluşturuldu! 🎉`);
    setCreateOpen(false);
    setNewName(''); setNewDesc(''); setNewLoc('');
    setCreating(false);
  };

  const openEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    setLocation('/gallery');
  };

  const totalPhotos = events.reduce((s, e) => s + e.photo_count, 0);
  const totalMembers = new Set(events.flatMap(e => e.members)).size;

  return (
    <AppLayout title="Etkinlikler">
      <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-6">
        {/* Hero Banner */}
        <div className="relative rounded-2xl overflow-hidden h-48 lg:h-56">
          <img src={GALLERY_PREVIEW} alt="Gallery" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.08_0.03_280/0.90)] via-[oklch(0.08_0.03_280/0.60)] to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 lg:px-8">
            <p className="text-[oklch(0.65_0.22_230)] text-sm font-semibold mb-1" style={{ fontFamily: 'Space Grotesk' }}>
              Hoş geldiniz, {currentUser?.name?.split(' ')[0]} 👋
            </p>
            <h2 className="text-2xl lg:text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk' }}>
              Anılarınızı<br />Paylaşın
            </h2>
            <p className="text-white/60 text-sm max-w-xs">
              Etkinlik oluşturun, QR kod paylaşın, anları birlikte yaşayın.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Etkinlik', value: events.length, icon: Calendar, color: 'oklch(0.65 0.22 230)' },
            { label: 'Fotoğraf', value: totalPhotos, icon: Image, color: 'oklch(0.55 0.20 290)' },
            { label: 'Üye', value: totalMembers, icon: Users, color: 'oklch(0.70 0.18 160)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card p-4 text-center">
              <div className="w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{value}</div>
              <div className="text-white/50 text-xs">{label}</div>
            </div>
          ))}
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Etkinliklerim</h3>
            <p className="text-white/40 text-xs mt-0.5">{events.length} aktif etkinlik</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="btn-glow text-white text-sm font-semibold px-4 py-2 h-auto" style={{ fontFamily: 'Space Grotesk' }}>
                <Plus className="w-4 h-4 mr-1.5" />
                Yeni Etkinlik
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-white max-w-md" style={{ background: 'oklch(0.13 0.025 265 / 0.98)' }}>
              <DialogHeader>
                <DialogTitle className="text-white text-xl" style={{ fontFamily: 'Space Grotesk' }}>
                  Yeni Etkinlik Oluştur
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label className="text-white/70 text-sm">Etkinlik Adı *</Label>
                  <Input
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Örn: Yaz Festivali 2025"
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/70 text-sm">Açıklama</Label>
                  <Input
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Etkinlik hakkında kısa bir açıklama"
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/70 text-sm">Konum</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <Input
                      value={newLoc}
                      onChange={e => setNewLoc(e.target.value)}
                      placeholder="Şehir, Mekan"
                      className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/30"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}
                    className="flex-1 border-white/15 text-white/60 hover:text-white hover:bg-white/5">
                    İptal
                  </Button>
                  <Button type="submit" disabled={creating} className="flex-1 btn-glow text-white font-semibold" style={{ fontFamily: 'Space Grotesk' }}>
                    {creating ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Oluşturuluyor...
                      </span>
                    ) : 'Oluştur'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Event Cards */}
        <div className="space-y-3">
          {events.map((event, idx) => (
            <div
              key={event.event_id}
              className="glass-card overflow-hidden cursor-pointer group transition-all duration-200 hover:border-[oklch(0.65_0.22_230/0.3)] hover:shadow-[0_0_20px_oklch(0.65_0.22_230/0.1)]"
              onClick={() => openEvent(event.event_id)}
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="flex gap-0">
                {/* Cover Image */}
                <div className="w-24 h-24 lg:w-32 lg:h-32 flex-shrink-0 overflow-hidden">
                  <img
                    src={event.cover_image}
                    alt={event.event_name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 p-4 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-sm lg:text-base truncate" style={{ fontFamily: 'Space Grotesk' }}>
                        {event.event_name}
                      </h4>
                      <p className="text-white/50 text-xs mt-0.5 truncate">{event.event_description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/30 group-hover:text-[oklch(0.65_0.22_230)] transition-colors flex-shrink-0 mt-0.5" />
                  </div>

                  {event.location && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <MapPin className="w-3 h-3 text-white/30" />
                      <span className="text-white/40 text-xs">{event.location}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1.5">
                      <Image className="w-3 h-3 text-[oklch(0.65_0.22_230)]" />
                      <span className="text-white/60 text-xs">{event.photo_count}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3 h-3 text-[oklch(0.55_0.20_290)]" />
                      <span className="text-white/60 text-xs">{event.message_count}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3 h-3 text-[oklch(0.70_0.18_160)]" />
                      <span className="text-white/60 text-xs">{event.members.length}</span>
                    </div>
                    <span className="text-white/30 text-xs ml-auto">{formatTime(event.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setLocation('/qr')}
            className="glass-card p-4 text-left hover:border-[oklch(0.65_0.22_230/0.3)] transition-all duration-200 group"
          >
            <QrCode className="w-6 h-6 text-[oklch(0.65_0.22_230)] mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-semibold text-white text-sm" style={{ fontFamily: 'Space Grotesk' }}>QR Kod</div>
            <div className="text-white/40 text-xs mt-0.5">Etkinliğe davet et</div>
          </button>
          <button
            onClick={() => setLocation('/ai')}
            className="glass-card p-4 text-left hover:border-[oklch(0.55_0.20_290/0.3)] transition-all duration-200 group"
          >
            <Sparkles className="w-6 h-6 text-[oklch(0.55_0.20_290)] mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-semibold text-white text-sm" style={{ fontFamily: 'Space Grotesk' }}>AI Analiz</div>
            <div className="text-white/40 text-xs mt-0.5">Gemini ile analiz</div>
          </button>
        </div>

        {/* Footer */}
        <div className="text-center pt-4 border-t border-white/8">
          <p className="text-white/20 text-xs">
            © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
