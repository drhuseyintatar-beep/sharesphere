# ShareSphere — Tasarım Fikirleri

## Üç Tasarım Yaklaşımı

### 1. Neon Futurist (Glassmorphism Dark)
Koyu arka plan üzerinde canlı neon vurgular, cam efektli kartlar, siber-punk esintili tipografi. Probability: 0.04

### 2. Sıcak Organik (Warm Earthy Minimal)
Krem ve toprak tonları, yumuşak köşeler, serif başlıklar, fotoğraf odaklı sade düzen. Probability: 0.03

### 3. Dinamik Gradyan (Deep Space Gradient) ← SEÇİLDİ
Derin lacivert-mor gradyanlar, parlak aksan renkleri (elektrik mavisi + pembe), asimetrik layout, bold sans-serif tipografi. Probability: 0.07

---

## Seçilen Yaklaşım: Dinamik Gradyan — "Deep Space Gradient"

### Design Movement
Neo-Brutalism meets Glassmorphism — Güçlü kontrast, cam efektli yüzeyler, canlı gradyanlar.

### Core Principles
1. **Derinlik ve Katman**: Her kart ve panel cam efektiyle (backdrop-blur) öne çıkar
2. **Canlı Renk Hiyerarşisi**: Elektrik mavisi (#0EA5E9) birincil aksan, mor (#8B5CF6) ikincil
3. **Asimetrik Güç**: Grid düzenleri eşit değil; önemli içerik daha geniş alan kaplar
4. **Hareket Dili**: Micro-animations her etkileşimi onaylar

### Color Philosophy
- Background: Derin lacivert-siyah gradyan (oklch(0.12 0.03 260) → oklch(0.08 0.02 280))
- Primary Accent: Elektrik mavisi — #0EA5E9 (güven, teknoloji, bağlantı)
- Secondary Accent: Canlı mor — #8B5CF6 (yaratıcılık, AI)
- Success: Zümrüt yeşili — #10B981
- Surface: Beyaz/10 opacity cam yüzeyler

### Layout Paradigm
- Mobile-first asimetrik layout
- Sol sidebar navigasyon (desktop), alt tab bar (mobile)
- Fotoğraf grid: masonry-style, farklı boyutlar
- Chat: WhatsApp benzeri bubble layout, AI chip'leri üstte

### Signature Elements
1. **Gradient Glow Buttons**: Hover'da parlayan gradyan butonlar
2. **Glass Cards**: backdrop-blur-xl ile şeffaf kart yüzeyleri
3. **Animated Status Dots**: Canlı kullanıcı durumu göstergeleri

### Interaction Philosophy
Her tıklama, hover ve geçiş kullanıcıya görsel geri bildirim verir. Smooth transitions (200-300ms), scale feedback on press.

### Animation
- Sayfa geçişleri: slide + fade, 250ms ease-out
- Kart hover: translateY(-4px) + glow shadow, 200ms
- Yeni mesaj: slide-in-bottom, 180ms
- AI analiz: pulse animation + progress bar

### Typography System
- Display: "Space Grotesk" — bold, geometric, modern
- Body: "Inter" — okunabilir, nötr
- Mono: "JetBrains Mono" — kod ve ID'ler için

### Brand Essence
ShareSphere: Anıları paylaşmanın en akıllı yolu — etkinlik grupları için. Adjectives: Dinamik, Bağlantılı, Akıllı.

### Brand Voice
Headlines: Kısa, güçlü, eylem odaklı ("Anılarını Paylaş", "Grubu Oluştur")
CTAs: Net ve davetkar ("Etkinlik Başlat", "Katıl")

### Signature Brand Color
Elektrik Mavisi #0EA5E9 — ShareSphere'in kimliği
