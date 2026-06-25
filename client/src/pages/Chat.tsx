// ShareSphere — Chat Page with Real Firebase Firestore Real-time Messaging
// © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.

import { useState, useRef, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { subscribeToMessages, sendMessage, detectChatIntent } from '@/lib/firebase';
import { toast } from 'sonner';
import {
  Send, Smile, Sparkles, DollarSign, MapPin, Calendar,
  X, Zap, MessageCircle, Loader2
} from 'lucide-react';

interface Message {
  message_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string;
  content: string;
  message_type: 'text' | 'image';
  timestamp: any;
  reactions: { emoji: string; count: number; users: string[] }[];
}

// Local intent detection (keyword-based, no API needed)
function detectLocalIntent(text: string): {
  intent: string | null;
  quickReplies: string[];
  suggestion: string | null;
} {
  const lower = text.toLowerCase();
  if (lower.includes('hesap') || lower.includes('ödeme') || lower.includes('para') || lower.includes('tl') || lower.includes('böl')) {
    return { intent: 'expense_splitting', quickReplies: ['Eşit bölelim', 'Ben ödedim', 'Hesabı gör'], suggestion: 'Hesap bölme talebi algılandı' };
  }
  if (lower.includes('konum') || lower.includes('nerede') || lower.includes('kaybol') || lower.includes('adres')) {
    return { intent: 'location_sharing', quickReplies: ['Konumumu paylaş', 'Haritada göster', 'Buluşma noktası'], suggestion: 'Konum paylaşma talebi algılandı' };
  }
  if (lower.includes('tarih') || lower.includes('cumartesi') || lower.includes('pazar') || lower.includes('buluşma') || lower.includes('uygun')) {
    return { intent: 'scheduling', quickReplies: ['Bu hafta sonu', 'Gelecek hafta', 'Takvim aç'], suggestion: 'Planlama talebi algılandı' };
  }
  return { intent: null, quickReplies: ['👍 Harika!', '😄 Katılıyorum', '📸 Fotoğraf ekle', '❤️ Süper'], suggestion: null };
}

const EMOJI_LIST = ['❤️', '😂', '🎉', '👍', '🔥', '😍', '🙏', '✨'];

function formatTimeShort(ts: any): string {
  if (!ts) return '';
  const date = ts?.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export default function Chat() {
  const { events, selectedEventId, currentUser, geminiApiKey } = useApp();
  const selectedEvent = events.find(e => e.event_id === selectedEventId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showSplitBill, setShowSplitBill] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{ intent: string | null; quickReplies: string[]; suggestion: string | null } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedEventId) { setLoading(false); return; }
    setLoading(true);
    const unsub = subscribeToMessages(selectedEventId, (data) => {
      setMessages(data as Message[]);
      setLoading(false);
    });
    return () => unsub();
  }, [selectedEventId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Analyze last message for AI intent
  useEffect(() => {
    if (!messages.length) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.sender_id !== currentUser?.uid) {
      const result = detectLocalIntent(lastMsg.content);
      setAiSuggestion(result);
    }
  }, [messages, currentUser?.uid]);

  const handleSend = async (text?: string) => {
    const content = (text || input).trim();
    if (!content || !selectedEventId || !currentUser || sending) return;

    setSending(true);
    setInput('');
    setShowEmoji(false);

    try {
      await sendMessage(selectedEventId, {
        sender_id: currentUser.uid,
        sender_name: currentUser.name,
        sender_avatar: currentUser.avatar,
        content,
        message_type: 'text',
      });

      // Analyze sent message for AI intent (with Gemini if available)
      if (geminiApiKey) {
        try {
          const result = await detectChatIntent(content, geminiApiKey);
          if (result.intent !== 'general') {
            setAiSuggestion({ intent: result.intent, quickReplies: [], suggestion: result.suggestion || null });
          }
        } catch { /* silent */ }
      } else {
        const result = detectLocalIntent(content);
        setAiSuggestion(result);
      }
    } catch (err) {
      toast.error('Mesaj gönderilemedi.');
      setInput(content);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getIntentIcon = (intent: string | null) => {
    if (intent === 'expense_splitting') return <DollarSign className="w-4 h-4 text-green-400" />;
    if (intent === 'location_sharing') return <MapPin className="w-4 h-4 text-blue-400" />;
    if (intent === 'scheduling') return <Calendar className="w-4 h-4 text-purple-400" />;
    return <Zap className="w-4 h-4 text-yellow-400" />;
  };

  if (!selectedEventId) {
    return (
      <AppLayout title="Sohbet">
        <div className="flex flex-col items-center justify-center h-96 text-center p-8">
          <MessageCircle className="w-16 h-16 text-white/20 mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Space Grotesk' }}>Etkinlik Seçilmedi</h3>
          <p className="text-white/50">Sohbet etmek için önce bir etkinlik seçin.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Sohbet — ${selectedEvent?.event_name || ''}`}>
      <div className="flex flex-col h-[calc(100vh-64px)] lg:h-[calc(100vh-0px)]">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-4">
          {/* Sync indicator */}
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'oklch(0.70 0.18 160 / 0.1)', border: '1px solid oklch(0.70 0.18 160 / 0.2)' }}>
              <div className="status-dot" />
              <span className="text-xs text-[oklch(0.70_0.18_160)]" style={{ fontFamily: 'Space Grotesk' }}>
                Firebase Firestore — Gerçek zamanlı
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-8 h-8 animate-spin text-white/30" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <MessageCircle className="w-12 h-12 text-white/20 mb-3" />
              <p className="text-white/40 text-sm">Henüz mesaj yok. İlk mesajı siz gönderin!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_id === currentUser?.uid;
              return (
                <div key={msg.message_id} className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!isMe && (
                    <img
                      src={msg.sender_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.sender_id}`}
                      alt={msg.sender_name}
                      className="w-8 h-8 rounded-full flex-shrink-0"
                    />
                  )}
                  <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                    {!isMe && (
                      <span className="text-white/40 text-xs px-1" style={{ fontFamily: 'Space Grotesk' }}>{msg.sender_name}</span>
                    )}
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? 'text-white rounded-br-sm'
                          : 'glass-card text-white/90 rounded-bl-sm'
                      }`}
                      style={isMe ? {
                        background: 'linear-gradient(135deg, oklch(0.45 0.22 260), oklch(0.40 0.20 280))',
                      } : {}}
                    >
                      {msg.content}
                    </div>
                    <span className="text-white/25 text-[10px] px-1">{formatTimeShort(msg.timestamp)}</span>
                    {/* Reactions */}
                    {msg.reactions?.length > 0 && (
                      <div className="flex gap-1 flex-wrap">
                        {msg.reactions.map(r => (
                          <span key={r.emoji} className="bg-white/10 rounded-full px-2 py-0.5 text-xs">
                            {r.emoji} {r.count}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* AI Intent Banner */}
        {aiSuggestion?.suggestion && (
          <div className="mx-4 mb-2 px-3 py-2 rounded-xl flex items-center gap-2" style={{ background: 'oklch(0.55 0.20 290 / 0.15)', border: '1px solid oklch(0.55 0.20 290 / 0.3)' }}>
            <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-white/80 text-xs font-medium" style={{ fontFamily: 'Space Grotesk' }}>{aiSuggestion.suggestion}</p>
              {aiSuggestion.quickReplies.length > 0 && (
                <div className="flex gap-1.5 mt-1.5 flex-wrap">
                  {aiSuggestion.quickReplies.map(r => (
                    <button
                      key={r}
                      onClick={() => handleSend(r)}
                      className="px-2.5 py-1 rounded-full text-xs text-white/70 hover:text-white transition-colors"
                      style={{ background: 'oklch(0.55 0.20 290 / 0.2)', border: '1px solid oklch(0.55 0.20 290 / 0.3)' }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => setAiSuggestion(null)} className="text-white/30 hover:text-white/60">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick Replies */}
        {aiSuggestion && !aiSuggestion.suggestion && aiSuggestion.quickReplies.length > 0 && (
          <div className="px-4 pb-2 flex gap-2 overflow-x-auto">
            {aiSuggestion.quickReplies.map(r => (
              <button
                key={r}
                onClick={() => handleSend(r)}
                className="px-3 py-1.5 rounded-full text-xs text-white/60 hover:text-white whitespace-nowrap transition-colors flex-shrink-0"
                style={{ background: 'oklch(0.20 0.05 265)', border: '1px solid oklch(0.30 0.05 265)' }}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        {/* Emoji Picker */}
        {showEmoji && (
          <div className="mx-4 mb-2 p-3 rounded-xl glass-card">
            <div className="flex gap-3 justify-center">
              {EMOJI_LIST.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => { setInput(prev => prev + emoji); setShowEmoji(false); inputRef.current?.focus(); }}
                  className="text-2xl hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 pt-0 pb-20 lg:pb-4">
          <div className="flex items-center gap-2 glass-card px-3 py-2 rounded-2xl">
            <button
              onClick={() => setShowEmoji(!showEmoji)}
              className="text-white/40 hover:text-white/70 transition-colors flex-shrink-0"
            >
              <Smile className="w-5 h-5" />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Mesaj yazın..."
              className="flex-1 bg-transparent text-white placeholder-white/30 text-sm outline-none"
              style={{ fontFamily: 'Space Grotesk' }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || sending}
              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-30"
              style={{ background: input.trim() ? 'linear-gradient(135deg, oklch(0.45 0.22 260), oklch(0.40 0.20 280))' : 'oklch(0.25 0.05 265)' }}
            >
              {sending ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
            </button>
          </div>
        </div>

        {/* Split Bill FAB */}
        <button
          onClick={() => setShowSplitBill(true)}
          className="fixed bottom-24 lg:bottom-6 right-4 lg:right-6 w-12 h-12 rounded-full shadow-lg flex items-center justify-center z-40 transition-transform hover:scale-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 150), oklch(0.45 0.20 170))' }}
          title="Hesap Böl"
        >
          <DollarSign className="w-5 h-5 text-white" />
        </button>

        {/* Split Bill Modal */}
        {showSplitBill && (
          <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'oklch(0.05 0.02 265 / 0.80)', backdropFilter: 'blur(8px)' }}>
            <div className="w-full max-w-md glass-card rounded-t-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-bold text-lg" style={{ fontFamily: 'Space Grotesk' }}>Hesap Böl</h3>
                <button onClick={() => setShowSplitBill(false)} className="text-white/40 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'oklch(0.20 0.05 265)' }}>
                  <span className="text-white/70 text-sm">Toplam Tutar</span>
                  <input
                    type="number"
                    placeholder="0.00 ₺"
                    className="bg-transparent text-white text-right outline-none w-24 text-sm"
                    style={{ fontFamily: 'Space Grotesk' }}
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'oklch(0.20 0.05 265)' }}>
                  <span className="text-white/70 text-sm">Kişi Sayısı</span>
                  <span className="text-white font-medium" style={{ fontFamily: 'Space Grotesk' }}>
                    {selectedEvent?.members?.length || 1} kişi
                  </span>
                </div>
                <div className="p-3 rounded-xl" style={{ background: 'oklch(0.55 0.22 150 / 0.15)', border: '1px solid oklch(0.55 0.22 150 / 0.3)' }}>
                  <p className="text-[oklch(0.70_0.18_160)] text-sm font-medium text-center" style={{ fontFamily: 'Space Grotesk' }}>
                    Kişi başı: hesaplanıyor...
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  handleSend('Hesabı eşit bölelim! 💰');
                  setShowSplitBill(false);
                }}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm"
                style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 150), oklch(0.45 0.20 170))' }}
              >
                Mesaj Olarak Gönder
              </button>
              <p className="text-center text-white/20 text-[10px]">
                © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
              </p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
