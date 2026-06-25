// ShareSphere — Intelligent Chat Screen
// Features: Real-time messages, AI intent detection, quick reply chips, Split Bill FAB
import { useState, useRef, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { MOCK_MESSAGES, Message, formatTimeShort } from '@/lib/store';
import { toast } from 'sonner';
import {
  Send, Image, Smile, Sparkles, DollarSign, MapPin, Calendar,
  X, ChevronDown, Zap, Bot
} from 'lucide-react';

// Simulated AI intent detection based on keywords
function detectIntent(messages: Message[]): {
  intent: string | null;
  quickReplies: string[];
  suggestion: string | null;
} {
  const lastMessages = messages.slice(-5).map(m => m.content.toLowerCase()).join(' ');

  if (lastMessages.includes('hesap') || lastMessages.includes('ödeme') || lastMessages.includes('para') || lastMessages.includes('tl') || lastMessages.includes('böl')) {
    return {
      intent: 'expense_splitting',
      quickReplies: ['Eşit bölelim', 'Ben ödedim', 'Hesabı gör'],
      suggestion: 'Hesap bölme talebi algılandı',
    };
  }
  if (lastMessages.includes('konum') || lastMessages.includes('nerede') || lastMessages.includes('kaybol') || lastMessages.includes('adres')) {
    return {
      intent: 'location_sharing',
      quickReplies: ['Konumumu paylaş', 'Haritada göster', 'Buluşma noktası'],
      suggestion: 'Konum paylaşma talebi algılandı',
    };
  }
  if (lastMessages.includes('tarih') || lastMessages.includes('cumartesi') || lastMessages.includes('pazar') || lastMessages.includes('buluşma') || lastMessages.includes('uygun')) {
    return {
      intent: 'scheduling',
      quickReplies: ['Bu hafta sonu', 'Gelecek hafta', 'Takvim aç'],
      suggestion: 'Planlama talebi algılandı',
    };
  }
  return {
    intent: null,
    quickReplies: ['👍 Harika!', '😄 Katılıyorum', '📸 Fotoğraf ekle', '❤️ Süper'],
    suggestion: null,
  };
}

const EMOJI_LIST = ['❤️', '😂', '🎉', '👍', '🔥', '😍', '🙏', '✨'];

export default function Chat() {
  const { events, selectedEventId, currentUser } = useApp();
  const selectedEvent = events.find(e => e.event_id === selectedEventId) || events[0];
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [showSplitBill, setShowSplitBill] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { intent, quickReplies, suggestion } = detectIntent(messages);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Simulate AI analysis on new messages
  useEffect(() => {
    if (intent === 'expense_splitting') setShowSplitBill(true);
    else setShowSplitBill(false);
  }, [intent]);

  const sendMessage = (text?: string) => {
    const content = text || input.trim();
    if (!content) return;

    const newMsg: Message = {
      message_id: 'm' + Date.now(),
      sender_id: currentUser?.uid || 'u1',
      sender_name: currentUser?.name || 'Kullanıcı',
      sender_avatar: currentUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
      message_type: 'text',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setShowEmoji(false);

    // Simulate AI analysis
    setAiAnalyzing(true);
    setTimeout(() => setAiAnalyzing(false), 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const addReaction = (msgId: string, emoji: string) => {
    setMessages(prev => prev.map(m => {
      if (m.message_id !== msgId) return m;
      const existing = m.reactions?.find(r => r.emoji === emoji);
      if (existing) {
        return { ...m, reactions: m.reactions?.map(r => r.emoji === emoji ? { ...r, count: r.count + 1 } : r) };
      }
      return { ...m, reactions: [...(m.reactions || []), { emoji, count: 1 }] };
    }));
  };

  const isMyMessage = (senderId: string) => senderId === (currentUser?.uid || 'u1');

  return (
    <AppLayout title={`Sohbet — ${selectedEvent?.event_name || ''}`}>
      <div className="flex flex-col h-[calc(100vh-64px)] pb-16 lg:pb-0">
        {/* Members Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/8 flex-shrink-0"
          style={{ background: 'oklch(0.11 0.025 265 / 0.6)' }}>
          <div className="flex -space-x-2">
            {selectedEvent?.member_details.slice(0, 5).map(m => (
              <img key={m.uid} src={m.avatar} alt={m.name}
                className="w-7 h-7 rounded-full border-2 border-[oklch(0.10_0.025_265)]"
              />
            ))}
          </div>
          <div>
            <span className="text-white/70 text-xs" style={{ fontFamily: 'Space Grotesk' }}>
              {selectedEvent?.members.length} üye
            </span>
            <div className="flex items-center gap-1.5">
              <div className="status-dot" style={{ width: 6, height: 6 }} />
              <span className="text-[oklch(0.70_0.18_160)] text-[10px]">Canlı</span>
            </div>
          </div>

          {/* AI Status */}
          <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'oklch(0.55 0.20 290 / 0.15)', border: '1px solid oklch(0.55 0.20 290 / 0.25)' }}>
            {aiAnalyzing ? (
              <span className="w-3 h-3 border-2 border-[oklch(0.55_0.20_290/0.4)] border-t-[oklch(0.55_0.20_290)] rounded-full animate-spin" />
            ) : (
              <Bot className="w-3 h-3 text-[oklch(0.55_0.20_290)]" />
            )}
            <span className="text-[oklch(0.65_0.15_290)] text-[10px] font-medium" style={{ fontFamily: 'Space Grotesk' }}>
              {aiAnalyzing ? 'Analiz ediliyor...' : 'Gemini AI Aktif'}
            </span>
          </div>
        </div>

        {/* AI Intent Banner */}
        {suggestion && (
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/8 flex-shrink-0"
            style={{ background: 'oklch(0.55 0.20 290 / 0.12)' }}>
            <Sparkles className="w-4 h-4 text-[oklch(0.55_0.20_290)] flex-shrink-0" />
            <span className="text-[oklch(0.70_0.15_290)] text-xs flex-1" style={{ fontFamily: 'Space Grotesk' }}>
              🤖 AI: {suggestion}
            </span>
            <div className="flex items-center gap-1.5">
              {intent === 'expense_splitting' && <DollarSign className="w-3.5 h-3.5 text-[oklch(0.55_0.20_290)]" />}
              {intent === 'location_sharing' && <MapPin className="w-3.5 h-3.5 text-[oklch(0.55_0.20_290)]" />}
              {intent === 'scheduling' && <Calendar className="w-3.5 h-3.5 text-[oklch(0.55_0.20_290)]" />}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => {
            const isMine = isMyMessage(msg.sender_id);
            return (
              <div key={msg.message_id} className={`flex gap-3 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                {!isMine && (
                  <img src={msg.sender_avatar} alt={msg.sender_name}
                    className="w-8 h-8 rounded-full flex-shrink-0 mt-1"
                  />
                )}
                <div className={`flex flex-col gap-1 max-w-[75%] ${isMine ? 'items-end' : 'items-start'}`}>
                  {!isMine && (
                    <span className="text-white/40 text-[10px] px-1" style={{ fontFamily: 'Space Grotesk' }}>
                      {msg.sender_name}
                    </span>
                  )}
                  <div className={isMine ? 'chat-bubble-out' : 'chat-bubble-in'}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                  <div className={`flex items-center gap-2 px-1 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                    <span className="text-white/25 text-[10px]">{formatTimeShort(msg.timestamp)}</span>
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex gap-1">
                        {msg.reactions.map(r => (
                          <button
                            key={r.emoji}
                            onClick={() => addReaction(msg.message_id, r.emoji)}
                            className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs transition-all hover:scale-110"
                            style={{ background: 'oklch(1 0 0 / 0.08)', border: '1px solid oklch(1 0 0 / 0.12)' }}
                          >
                            {r.emoji} <span className="text-white/50 text-[10px]">{r.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {/* Quick reaction */}
                    <button
                      onClick={() => addReaction(msg.message_id, '❤️')}
                      className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 text-xs"
                    >
                      ❤️
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Chips */}
        <div className="px-4 py-2 flex gap-2 overflow-x-auto flex-shrink-0 border-t border-white/8"
          style={{ scrollbarWidth: 'none' }}>
          {quickReplies.map(reply => (
            <button
              key={reply}
              onClick={() => sendMessage(reply)}
              className="ai-chip whitespace-nowrap flex-shrink-0 hover:scale-105 transition-transform"
            >
              {reply}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="px-4 py-3 border-t border-white/8 flex-shrink-0"
          style={{ background: 'oklch(0.11 0.025 265 / 0.8)', backdropFilter: 'blur(10px)' }}>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEmoji(!showEmoji)}
              className="text-white/40 hover:text-white/70 transition-colors p-2 rounded-xl hover:bg-white/5"
            >
              <Smile className="w-5 h-5" />
            </button>
            <button
              onClick={() => toast.info('Fotoğraf paylaşımı galeriye kaydedilir')}
              className="text-white/40 hover:text-white/70 transition-colors p-2 rounded-xl hover:bg-white/5"
            >
              <Image className="w-5 h-5" />
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Mesaj yaz..."
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[oklch(0.65_0.22_230/0.5)] transition-colors"
            />

            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                input.trim()
                  ? 'btn-glow text-white'
                  : 'text-white/20 bg-white/5 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Emoji Picker */}
          {showEmoji && (
            <div className="mt-2 flex gap-2 flex-wrap">
              {EMOJI_LIST.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setInput(prev => prev + emoji)}
                  className="text-xl hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Split Bill FAB */}
        {showSplitBill && (
          <button
            onClick={() => { toast.success('Hesap bölme özelliği açılıyor... 💰'); setShowSplitBill(false); }}
            className="fixed bottom-24 lg:bottom-8 right-6 z-20 flex items-center gap-2 px-4 py-3 rounded-2xl text-white font-semibold text-sm shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, oklch(0.70 0.18 160), oklch(0.65 0.22 230))',
              boxShadow: '0 8px 32px oklch(0.70 0.18 160 / 0.4)',
              fontFamily: 'Space Grotesk',
              animation: 'pageEnter 0.3s ease-out',
            }}
          >
            <DollarSign className="w-4 h-4" />
            Hesabı Böl
            <button
              onClick={e => { e.stopPropagation(); setShowSplitBill(false); }}
              className="ml-1 text-white/60 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </button>
        )}
      </div>
    </AppLayout>
  );
}
