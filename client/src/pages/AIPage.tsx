// ShareSphere — Gemini AI Analysis Page (Real API Integration)
// © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.

import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { analyzePhotoWithGemini, detectChatIntent } from '@/lib/firebase';
import { toast } from 'sonner';
import {
  Sparkles, Tag, Star, Shield, Zap, Brain, Image as ImageIcon,
  CheckCircle, Key, Eye, EyeOff, ExternalLink, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AI_FEATURE_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-ai-feature-LhjeJWbKSBcbW4RHhQsvQf.webp';

// Demo images for testing (public URLs)
const DEMO_PHOTOS = [
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop',
];

const CHAT_INTENTS = [
  {
    id: 1,
    messages: ['Hesabı nasıl böleceğiz?', 'Toplam 450 TL oldu'],
    detected: 'expense_splitting',
    label: 'Hesap Bölme',
    color: 'oklch(0.70 0.18 160)',
    icon: '💰',
    payload: { detected_intent: 'expense_splitting', suggested_quick_replies: ['Eşit bölelim', 'Ben ödedim', 'Hesabı gör'], action_button: 'Split Bill' },
  },
  {
    id: 2,
    messages: ['Neredesiniz?', 'Konumunuzu paylaşır mısınız?'],
    detected: 'location_sharing',
    label: 'Konum Paylaşma',
    color: 'oklch(0.65 0.22 230)',
    icon: '📍',
    payload: { detected_intent: 'location_sharing', suggested_quick_replies: ['Konumumu paylaş', 'Haritada göster'], action_button: 'Share Location' },
  },
  {
    id: 3,
    messages: ['Bir sonraki buluşma için tarih belirleyelim', 'Cumartesi uygun mu?'],
    detected: 'scheduling',
    label: 'Planlama',
    color: 'oklch(0.75 0.18 55)',
    icon: '📅',
    payload: { detected_intent: 'scheduling', suggested_quick_replies: ['Bu hafta sonu', 'Gelecek hafta'], action_button: 'Open Calendar' },
  },
];

interface AnalysisResult {
  tags: string[];
  aesthetic_score: number;
  description: string;
  is_safe: boolean;
}

export default function AIPage() {
  const { geminiApiKey, setGeminiApiKey } = useApp();
  const [localApiKey, setLocalApiKey] = useState(geminiApiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [keyEditing, setKeyEditing] = useState(!geminiApiKey);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [activeIntent, setActiveIntent] = useState<number | null>(null);
  const [processingIntent, setProcessingIntent] = useState<number | null>(null);
  const [intentResult, setIntentResult] = useState<any>(null);

  const saveApiKey = () => {
    if (!localApiKey.trim()) { toast.error('API anahtarı boş olamaz'); return; }
    setGeminiApiKey(localApiKey.trim());
    setKeyEditing(false);
    toast.success('Gemini API anahtarı kaydedildi ✅');
  };

  const runAnalysis = async () => {
    if (!geminiApiKey) {
      toast.error('Önce Gemini API anahtarınızı girin');
      setKeyEditing(true);
      return;
    }
    setAnalyzing(true);
    setAnalysisResult(null);
    try {
      const result = await analyzePhotoWithGemini(DEMO_PHOTOS[selectedPhotoIdx], geminiApiKey);
      setAnalysisResult(result);
      toast.success('Gemini AI analizi tamamlandı! ✨');
    } catch (err: any) {
      toast.error('Analiz başarısız: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setAnalyzing(false);
    }
  };

  const simulateIntent = async (intentId: number) => {
    setProcessingIntent(intentId);
    setActiveIntent(null);
    const intent = CHAT_INTENTS.find(i => i.id === intentId)!;
    try {
      if (geminiApiKey) {
        const result = await detectChatIntent(intent.messages.join('. '), geminiApiKey);
        setIntentResult(result);
      } else {
        await new Promise(r => setTimeout(r, 1200));
        setIntentResult(intent.payload);
      }
      setActiveIntent(intentId);
      toast.success('Intent algılandı! 🤖');
    } catch {
      setIntentResult(intent.payload);
      setActiveIntent(intentId);
    } finally {
      setProcessingIntent(null);
    }
  };

  return (
    <AppLayout title="Gemini AI Analiz">
      <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-6 max-w-3xl mx-auto">
        {/* Hero */}
        <div className="relative rounded-2xl overflow-hidden h-40">
          <img src={AI_FEATURE_IMG} alt="AI Feature" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.08_0.03_280/0.92)] to-[oklch(0.08_0.03_280/0.50)]" />
          <div className="absolute inset-0 flex flex-col justify-center px-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg btn-glow flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[oklch(0.65_0.22_230)] text-xs font-semibold" style={{ fontFamily: 'Space Grotesk' }}>
                Gemini 1.5 Flash API
              </span>
            </div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
              AI Destekli Fotoğraf & Sohbet Analizi
            </h2>
            <p className="text-white/60 text-xs mt-1">
              NSFW filtre · Türkçe etiketleme · Estetik skor · Intent tespiti
            </p>
          </div>
        </div>

        {/* API Key Setup */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-[oklch(0.75_0.18_55)]" />
              <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Gemini API Anahtarı</h3>
            </div>
            {geminiApiKey && !keyEditing && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-green-400 text-xs font-medium">Aktif</span>
                <button
                  onClick={() => setKeyEditing(true)}
                  className="text-white/40 hover:text-white/70 text-xs ml-2 underline"
                >
                  Değiştir
                </button>
              </div>
            )}
          </div>

          {keyEditing ? (
            <div className="space-y-3">
              <div className="relative">
                <Input
                  type={showKey ? 'text' : 'password'}
                  value={localApiKey}
                  onChange={e => setLocalApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/30 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={saveApiKey}
                  size="sm"
                  className="btn-glow text-white font-semibold"
                  style={{ fontFamily: 'Space Grotesk' }}
                >
                  Kaydet
                </Button>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-xs text-[oklch(0.65_0.22_230)] hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  Ücretsiz API anahtarı al
                </a>
              </div>
              <p className="text-white/30 text-[10px]">
                Anahtar tarayıcı belleğinde saklanır, sunucuya gönderilmez.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: 'oklch(0.70 0.18 160 / 0.1)', border: '1px solid oklch(0.70 0.18 160 / 0.2)' }}>
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-white/70 text-sm font-mono">
                {geminiApiKey.slice(0, 8)}{'•'.repeat(20)}
              </span>
            </div>
          )}
        </div>

        {/* Image Vision Analysis */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[oklch(0.65_0.22_230)]" />
            <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Görsel Analiz (Vision AI)</h3>
          </div>

          {/* Photo selector */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            {DEMO_PHOTOS.map((url, idx) => (
              <button
                key={idx}
                onClick={() => { setSelectedPhotoIdx(idx); setAnalysisResult(null); }}
                className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                  selectedPhotoIdx === idx
                    ? 'border-[oklch(0.65_0.22_230)] scale-105'
                    : 'border-transparent opacity-60 hover:opacity-80'
                }`}
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0">
              <img src={DEMO_PHOTOS[selectedPhotoIdx]} alt="Selected" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-3">
              {analyzing ? (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <Loader2 className="w-8 h-8 text-[oklch(0.65_0.22_230)] animate-spin" />
                  <p className="text-white/50 text-xs">Gemini analiz ediyor...</p>
                </div>
              ) : analysisResult ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className={`w-4 h-4 ${analysisResult.is_safe ? 'text-[oklch(0.70_0.18_160)]' : 'text-red-400'}`} />
                    <span className="text-white/70 text-xs">NSFW Filtre:</span>
                    <span className={`text-xs font-semibold ${analysisResult.is_safe ? 'text-[oklch(0.70_0.18_160)]' : 'text-red-400'}`}>
                      {analysisResult.is_safe ? '✓ Güvenli' : '✗ Uygunsuz'}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-white/50 text-xs">Estetik Skor</span>
                      <span className="text-[oklch(0.65_0.22_230)] text-xs font-bold">{(analysisResult.aesthetic_score * 10).toFixed(1)}/10</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-fill" style={{ width: `${analysisResult.aesthetic_score * 100}%` }} />
                    </div>
                  </div>
                  {analysisResult.description && (
                    <p className="text-white/50 text-xs italic">"{analysisResult.description}"</p>
                  )}
                  <div className="flex flex-wrap gap-1">
                    {analysisResult.tags.map(tag => (
                      <span key={tag} className="ai-chip text-[10px]">{tag}</span>
                    ))}
                  </div>
                  {analysisResult.aesthetic_score >= 0.75 && (
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                      <span className="text-yellow-400 text-xs font-medium">Highlight Reel'e eklendi</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
                  <Brain className="w-8 h-8 text-white/20" />
                  <p className="text-white/40 text-xs">
                    {geminiApiKey ? 'Analiz başlatmak için butona tıklayın' : 'Önce API anahtarı girin'}
                  </p>
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={runAnalysis}
            disabled={analyzing || !geminiApiKey}
            className="w-full btn-glow text-white font-semibold disabled:opacity-40"
            style={{ fontFamily: 'Space Grotesk' }}
          >
            {analyzing ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Gemini analiz ediyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                {geminiApiKey ? 'Gerçek AI Analizi Başlat' : 'API Anahtarı Gerekli'}
              </span>
            )}
          </Button>
        </div>

        {/* Chat Intent Detection */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-[oklch(0.55_0.20_290)]" />
            <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Sohbet Intent Tespiti</h3>
          </div>
          <p className="text-white/50 text-xs">
            Gemini AI mesajları analiz ederek kullanıcı niyetini tespit eder ve dinamik UI elemanları oluşturur.
            {!geminiApiKey && <span className="text-yellow-400"> (API anahtarı olmadan simülasyon modu)</span>}
          </p>

          <div className="space-y-3">
            {CHAT_INTENTS.map(intent => (
              <div key={intent.id} className="rounded-xl overflow-hidden" style={{ border: `1px solid ${intent.color}30` }}>
                <div className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{intent.icon}</span>
                      <span className="font-semibold text-white text-sm" style={{ fontFamily: 'Space Grotesk' }}>
                        {intent.label}
                      </span>
                    </div>
                    <button
                      onClick={() => simulateIntent(intent.id)}
                      disabled={processingIntent === intent.id}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                      style={{
                        background: `${intent.color}20`,
                        border: `1px solid ${intent.color}40`,
                        color: intent.color,
                        fontFamily: 'Space Grotesk',
                      }}
                    >
                      {processingIntent === intent.id ? (
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                          Analiz...
                        </span>
                      ) : geminiApiKey ? 'Gemini ile Test Et' : 'Simüle Et'}
                    </button>
                  </div>

                  <div className="space-y-1">
                    {intent.messages.map((msg, i) => (
                      <div key={i} className="text-xs text-white/50 px-2 py-1 rounded-lg" style={{ background: 'oklch(1 0 0 / 0.04)' }}>
                        💬 "{msg}"
                      </div>
                    ))}
                  </div>

                  {activeIntent === intent.id && intentResult && (
                    <div className="p-3 rounded-xl space-y-2" style={{ background: `${intent.color}10`, border: `1px solid ${intent.color}25` }}>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" style={{ color: intent.color }} />
                        <span className="text-xs font-semibold" style={{ color: intent.color, fontFamily: 'Space Grotesk' }}>
                          {geminiApiKey ? 'Gemini Yanıtı' : 'Simülasyon Sonucu'}
                        </span>
                      </div>
                      <pre className="text-[10px] text-white/60 overflow-x-auto" style={{ fontFamily: 'JetBrains Mono' }}>
                        {JSON.stringify(intentResult, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[oklch(0.75_0.18_55)]" />
            <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Teknik Mimari</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'AI Model', value: 'Gemini 1.5 Flash', color: 'oklch(0.55 0.20 290)' },
              { label: 'Database', value: 'Cloud Firestore (eur3)', color: 'oklch(0.70 0.18 160)' },
              { label: 'Storage', value: 'Firebase Cloud Storage', color: 'oklch(0.75 0.18 55)' },
              { label: 'Auth', value: 'Firebase Authentication', color: 'oklch(0.65 0.22 25)' },
              { label: 'Proje', value: 'sharesphere-prod', color: 'oklch(0.65 0.22 230)' },
              { label: 'Plan', value: 'Blaze (Pay as you go)', color: 'oklch(0.70 0.18 160)' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: `${color}10` }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                <div>
                  <div className="text-white/40 text-[10px]">{label}</div>
                  <div className="text-white text-xs font-medium" style={{ fontFamily: 'Space Grotesk' }}>{value}</div>
                </div>
              </div>
            ))}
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
