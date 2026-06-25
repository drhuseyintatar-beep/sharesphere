// ShareSphere — Login Screen
// Design: Deep Space Gradient, Glassmorphism, Space Grotesk typography
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Eye, EyeOff, Mail, Lock, Sparkles, Users, Zap } from 'lucide-react';

const HERO_BG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-hero-bg-hpwGxRm7teTwPLW58KDTtg.webp';
const LOGO = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-logo-icon-PwUuZykbmhQ5owgvkW2esd.png';

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, register, loginAnonymous } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'login' | 'register'>('login');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Lütfen tüm alanları doldurun'); return; }
    setLoading(true);
    try {
      const ok = await login(email, password);
      if (ok) {
        toast.success('Giriş başarılı! Hoş geldiniz 🎉');
        setLocation('/dashboard');
      } else {
        toast.error('E-posta veya şifre hatalı.');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Giriş başarsız.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !displayName) { toast.error('Lütfen tüm alanları doldurun'); return; }
    if (password.length < 6) { toast.error('Şifre en az 6 karakter olmalı'); return; }
    setLoading(true);
    try {
      const ok = await register(email, password, displayName);
      if (ok) {
        toast.success('Kayıt başarılı! Hoş geldiniz 🎉');
        setLocation('/dashboard');
      } else {
        toast.error('Kayıt başarsız. Bu e-posta zaten kullanılıyor olabilir.');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Kayıt başarsız.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymous = async () => {
    setLoading(true);
    try {
      await loginAnonymous();
      toast.success('Misafir olarak giriş yapıldı');
      setLocation('/dashboard');
    } catch {
      toast.error('Misafir girişi başarsız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_BG})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.08_0.03_280/0.85)] via-[oklch(0.10_0.025_265/0.75)] to-[oklch(0.08_0.02_255/0.90)]" />

      {/* Left — Branding Panel (desktop) */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 relative z-10 p-12">
        <div className="flex items-center gap-3">
          <img src={LOGO} alt="ShareSphere Logo" className="w-10 h-10 object-contain" />
          <span className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            Share<span className="gradient-text">Sphere</span>
          </span>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="text-5xl font-bold text-white leading-tight mb-4" style={{ fontFamily: 'Space Grotesk' }}>
              Anılarını<br />
              <span className="gradient-text">Akıllıca</span><br />
              Paylaş
            </h1>
            <p className="text-lg text-white/70 leading-relaxed">
              Etkinlikleriniz için gerçek zamanlı paylaşımlı fotoğraf galerisi ve grup sohbet platformu. Gemini AI destekli.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: Users, title: 'Grup Etkinlikleri', desc: 'QR kod ile anında katılım' },
              { icon: Sparkles, title: 'Gemini AI Analizi', desc: 'Otomatik etiketleme ve estetik skor' },
              { icon: Zap, title: 'Gerçek Zamanlı', desc: 'Firebase ile anlık senkronizasyon' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-4 glass-card p-4">
                <div className="w-10 h-10 rounded-xl btn-glow flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white text-sm" style={{ fontFamily: 'Space Grotesk' }}>{title}</div>
                  <div className="text-white/60 text-xs">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/40 text-xs">
          © 2025 Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
        </p>
      </div>

      {/* Right — Auth Panel */}
      <div className="flex-1 flex items-center justify-center relative z-10 p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-8">
            <img src={LOGO} alt="ShareSphere Logo" className="w-10 h-10 object-contain" />
            <span className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
              Share<span className="gradient-text">Sphere</span>
            </span>
          </div>

          <div className="glass-card p-8 space-y-6">
            {/* Tab switcher */}
            <div className="flex rounded-xl overflow-hidden border border-white/10">
              {(['login', 'register'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    tab === t
                      ? 'btn-glow text-white'
                      : 'text-white/50 hover:text-white/80'
                  }`}
                  style={{ fontFamily: 'Space Grotesk' }}
                >
                  {t === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                </button>
              ))}
            </div>

            <form onSubmit={tab === 'login' ? handleLogin : handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-white/80 text-sm font-medium">E-posta</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="ornek@email.com"
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[oklch(0.65_0.22_230)] focus:ring-[oklch(0.65_0.22_230/0.3)]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-white/80 text-sm font-medium">Şifre</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <Input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[oklch(0.65_0.22_230)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {tab === 'register' && (
                <div className="space-y-2">
                  <Label className="text-white/80 text-sm font-medium">Ad Soyad</Label>
                  <Input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="Dr. Ad Soyad"
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[oklch(0.65_0.22_230)]"
                  />
                </div>
              )}
              {tab === 'login' && (
                <div className="text-right">
                  <button type="button" className="text-xs text-[oklch(0.65_0.22_230)] hover:underline">
                    Şifremi unuttum
                  </button>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full btn-glow text-white font-semibold py-3 h-auto"
                style={{ fontFamily: 'Space Grotesk' }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Giriş yapılıyor...
                  </span>
                ) : (
                  tab === 'login' ? 'Giriş Yap' : 'Hesap Oluştur'
                )}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-transparent text-white/40">veya</span>
              </div>
            </div>

            <Button
              onClick={handleAnonymous}
              variant="outline"
              className="w-full border-white/15 text-white/70 hover:text-white hover:bg-white/10 hover:border-white/25 font-medium"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              <Users className="w-4 h-4 mr-2" />
              Misafir Olarak Devam Et
            </Button>

            <p className="text-center text-white/30 text-xs">
              © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
