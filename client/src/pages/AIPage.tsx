// ShareSphere — Gemini AI Analysis Screen
// Features: Image analysis, NSFW filter, Turkish tags, aesthetic score, highlight reel
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { MOCK_PHOTOS, PHOTO_URLS } from '@/lib/store';
import { toast } from 'sonner';
import { Sparkles, Tag, Star, Shield, Zap, Brain, TrendingUp, Image, RefreshCw, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AI_FEATURE_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663773976674/J9Bqfvv4LXuKvwN4jDGrGL/sharesphere-ai-feature-LhjeJWbKSBcbW4RHhQsvQf.webp';

const SAMPLE_ANALYSIS = {
  nsfw_safe: true,
  aesthetic_score: 0.87,
  tags: ['festival', 'eğlence', 'arkadaşlar', 'müzik', 'gece', 'dans'],
  mood: 'Neşeli ve enerjik',
  dominant_colors: ['#0EA5E9', '#8B5CF6', '#F59E0B'],
  composition: 'Kural üçte bir uygulanmış, iyi aydınlatma',
  highlight_worthy: true,
};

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

export default function AIPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<typeof SAMPLE_ANALYSIS | null>(null);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [activeIntent, setActiveIntent] = useState<number | null>(null);
  const [processingIntent, setProcessingIntent] = useState<number | null>(null);

  const highlights = MOCK_PHOTOS.filter(p => p.aesthetic_score >= 0.75);

  const runAnalysis = async () => {
    setAnalyzing(true);
    setAnalysisResult(null);
    await new Promise(r => setTimeout(r, 2000));
    setAnalysisResult({
      ...SAMPLE_ANALYSIS,
      aesthetic_score: 0.6 + Math.random() * 0.4,
      tags: MOCK_PHOTOS[selectedPhotoIdx].ai_tags,
    });
    setAnalyzing(false);
    toast.success('Gemini AI analizi tamamlandı! ✨');
  };

  const detectIntent = async (intentId: number) => {
    setProcessingIntent(intentId);
    await new Promise(r => setTimeout(r, 1200));
    setActiveIntent(intentId);
    setProcessingIntent(null);
    toast.success('Intent algılandı! UI güncellendi 🤖');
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

        {/* Image Vision Analysis */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Image className="w-5 h-5 text-[oklch(0.65_0.22_230)]" />
            <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Görsel Analiz (Vision AI)</h3>
          </div>

          {/* Photo selector */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            {PHOTO_URLS.slice(0, 6).map((url, idx) => (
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
              <img src={PHOTO_URLS[selectedPhotoIdx]} alt="Selected" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-3">
              {analysisResult ? (
                <div className="space-y-2 page-enter">
                  <div className="flex items-center gap-2">
                    <Shield className={`w-4 h-4 ${analysisResult.nsfw_safe ? 'text-[oklch(0.70_0.18_160)]' : 'text-red-400'}`} />
                    <span className="text-white/70 text-xs">NSFW Filtre:</span>
                    <span className={`text-xs font-semibold ${analysisResult.nsfw_safe ? 'text-[oklch(0.70_0.18_160)]' : 'text-red-400'}`}>
                      {analysisResult.nsfw_safe ? '✓ Güvenli' : '✗ Uygunsuz'}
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
                  <div className="flex flex-wrap gap-1">
                    {analysisResult.tags.map(tag => (
                      <span key={tag} className="ai-chip text-[10px]">{tag}</span>
                    ))}
                  </div>
                  {analysisResult.highlight_worthy && (
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                      <span className="text-yellow-400 text-xs font-medium">Highlight Reel'e eklendi</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
                  <Brain className="w-8 h-8 text-white/20" />
                  <p className="text-white/40 text-xs">Analiz başlatmak için butona tıklayın</p>
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={runAnalysis}
            disabled={analyzing}
            className="w-full btn-glow text-white font-semibold"
            style={{ fontFamily: 'Space Grotesk' }}
          >
            {analyzing ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Gemini analiz ediyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Analizi Başlat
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
            Gemini AI son 5-10 mesajı analiz ederek kullanıcı niyetini tespit eder ve dinamik UI elemanları oluşturur.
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
                      onClick={() => detectIntent(intent.id)}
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
                      ) : 'Simüle Et'}
                    </button>
                  </div>

                  {/* Sample messages */}
                  <div className="space-y-1">
                    {intent.messages.map((msg, i) => (
                      <div key={i} className="text-xs text-white/50 px-2 py-1 rounded-lg" style={{ background: 'oklch(1 0 0 / 0.04)' }}>
                        💬 "{msg}"
                      </div>
                    ))}
                  </div>

                  {/* Result */}
                  {activeIntent === intent.id && (
                    <div className="p-3 rounded-xl space-y-2 page-enter" style={{ background: `${intent.color}10`, border: `1px solid ${intent.color}25` }}>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" style={{ color: intent.color }} />
                        <span className="text-xs font-semibold" style={{ color: intent.color, fontFamily: 'Space Grotesk' }}>
                          JSON Payload Döndü
                        </span>
                      </div>
                      <pre className="text-[10px] text-white/60 overflow-x-auto" style={{ fontFamily: 'JetBrains Mono' }}>
                        {JSON.stringify(intent.payload, null, 2)}
                      </pre>
                      <div className="flex gap-2 flex-wrap">
                        {intent.payload.suggested_quick_replies.map(r => (
                          <span key={r} className="ai-chip text-[10px]">{r}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Highlight Reel */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Highlight Reel</h3>
            <span className="ml-auto text-white/40 text-xs">{highlights.length} fotoğraf</span>
          </div>
          <p className="text-white/50 text-xs">
            Estetik skoru ≥ 7.5 olan fotoğraflar otomatik olarak Highlight Reel'e eklenir.
          </p>
          <div className="grid grid-cols-4 gap-2">
            {highlights.slice(0, 8).map(photo => (
              <div key={photo.photo_id} className="relative aspect-square rounded-xl overflow-hidden">
                <img src={photo.thumbnail_url} alt="" className="w-full h-full object-cover" />
                <div className="absolute top-1 right-1 flex items-center gap-0.5 px-1 py-0.5 rounded text-[9px] text-white"
                  style={{ background: 'oklch(0.05 0.02 265 / 0.8)' }}>
                  <Star className="w-2 h-2 text-yellow-400 fill-yellow-400" />
                  {(photo.aesthetic_score * 10).toFixed(1)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack Info */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[oklch(0.75_0.18_55)]" />
            <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Teknik Mimari</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'AI Model', value: 'Gemini 1.5 Flash', color: 'oklch(0.55 0.20 290)' },
              { label: 'Backend', value: 'Firebase Cloud Functions', color: 'oklch(0.65 0.22 230)' },
              { label: 'Database', value: 'Cloud Firestore', color: 'oklch(0.70 0.18 160)' },
              { label: 'Storage', value: 'Firebase Cloud Storage', color: 'oklch(0.75 0.18 55)' },
              { label: 'Auth', value: 'Firebase Authentication', color: 'oklch(0.65 0.22 25)' },
              { label: 'Frontend', value: 'Flutter (Dart)', color: 'oklch(0.65 0.22 230)' },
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
