// ShareSphere — Shared Gallery Grid View
// Features: Masonry grid, AI tags, aesthetic score, upload, download all
import { useState, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { MOCK_PHOTOS, MOCK_USERS, Photo, formatTime } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  Upload, Download, X, Heart, Share2, Sparkles, Tag,
  Star, Eye, ZoomIn, ChevronLeft, ChevronRight, Filter
} from 'lucide-react';

export default function Gallery() {
  const { events, selectedEventId } = useApp();
  const selectedEvent = events.find(e => e.event_id === selectedEventId) || events[0];
  const [photos, setPhotos] = useState<Photo[]>(MOCK_PHOTOS);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [filter, setFilter] = useState<'all' | 'highlights'>('all');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayedPhotos = filter === 'highlights'
    ? photos.filter(p => p.aesthetic_score >= 0.75)
    : photos;

  const openPhoto = (photo: Photo, idx: number) => {
    setSelectedPhoto(photo);
    setSelectedIdx(idx);
  };

  const closePhoto = () => setSelectedPhoto(null);

  const prevPhoto = () => {
    const newIdx = (selectedIdx - 1 + displayedPhotos.length) % displayedPhotos.length;
    setSelectedIdx(newIdx);
    setSelectedPhoto(displayedPhotos[newIdx]);
  };

  const nextPhoto = () => {
    const newIdx = (selectedIdx + 1) % displayedPhotos.length;
    setSelectedIdx(newIdx);
    setSelectedPhoto(displayedPhotos[newIdx]);
  };

  const toggleLike = (photoId: string) => {
    setPhotos(prev => prev.map(p =>
      p.photo_id === photoId
        ? { ...p, likes: p.liked_by.includes('u1') ? p.likes - 1 : p.likes + 1, liked_by: p.liked_by.includes('u1') ? p.liked_by.filter(id => id !== 'u1') : [...p.liked_by, 'u1'] }
        : p
    ));
  };

  const handleUpload = async () => {
    setUploading(true);
    await new Promise(r => setTimeout(r, 1500));
    toast.success('Fotoğraf yüklendi! AI analiz başlatıldı 🤖');
    setUploading(false);
  };

  const handleDownloadAll = () => {
    toast.success('Tüm fotoğraflar ZIP olarak hazırlanıyor... 📦');
  };

  const getUploaderName = (uid: string) => MOCK_USERS.find(u => u.uid === uid)?.name || 'Bilinmiyor';

  return (
    <AppLayout title={`Galeri — ${selectedEvent?.event_name || ''}`}>
      <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-4">
        {/* Header Actions */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === 'all' ? 'btn-glow text-white' : 'text-white/50 hover:text-white bg-white/5'}`}
              style={{ fontFamily: 'Space Grotesk' }}
            >
              Tümü ({photos.length})
            </button>
            <button
              onClick={() => setFilter('highlights')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${filter === 'highlights' ? 'btn-glow text-white' : 'text-white/50 hover:text-white bg-white/5'}`}
              style={{ fontFamily: 'Space Grotesk' }}
            >
              <Star className="w-3 h-3" />
              Öne Çıkanlar
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handleDownloadAll}
              variant="outline"
              size="sm"
              className="border-white/15 text-white/60 hover:text-white hover:bg-white/10 text-xs"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Tümünü İndir
            </Button>
            <Button
              onClick={handleUpload}
              disabled={uploading}
              size="sm"
              className="btn-glow text-white text-xs font-semibold"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              {uploading ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Yükleniyor...
                </span>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  Fotoğraf Ekle
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Offline sync indicator */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'oklch(0.70 0.18 160 / 0.1)', border: '1px solid oklch(0.70 0.18 160 / 0.2)' }}>
          <div className="status-dot" />
          <span className="text-xs text-[oklch(0.70_0.18_160)]" style={{ fontFamily: 'Space Grotesk' }}>
            Firebase Firestore — Gerçek zamanlı senkronizasyon aktif
          </span>
          <span className="ml-auto text-white/30 text-xs">{displayedPhotos.length} fotoğraf</span>
        </div>

        {/* Masonry Grid */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
          {displayedPhotos.map((photo, idx) => (
            <div
              key={photo.photo_id}
              className="photo-item break-inside-avoid mb-3"
              onClick={() => openPhoto(photo, idx)}
            >
              <img
                src={photo.thumbnail_url}
                alt={`Photo ${photo.photo_id}`}
                className="w-full rounded-xl object-cover"
                style={{ minHeight: '120px' }}
                loading="lazy"
              />
              <div className="photo-overlay rounded-xl">
                <div className="flex items-end justify-between w-full">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-1 mb-1">
                      {photo.ai_tags.slice(0, 2).map(tag => (
                        <span key={tag} className="ai-chip text-[10px] px-1.5 py-0.5">{tag}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-400" />
                      <span className="text-white/70 text-[10px]">{(photo.aesthetic_score * 10).toFixed(1)}</span>
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); toggleLike(photo.photo_id); }}
                    className="flex items-center gap-1 text-white/70 hover:text-red-400 transition-colors"
                  >
                    <Heart className={`w-4 h-4 ${photo.liked_by.includes('u1') ? 'fill-red-400 text-red-400' : ''}`} />
                    <span className="text-[10px]">{photo.likes}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox */}
        {selectedPhoto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'oklch(0.05 0.02 265 / 0.97)', backdropFilter: 'blur(20px)' }}
          >
            <button onClick={closePhoto} className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10">
              <X className="w-6 h-6" />
            </button>
            <button onClick={prevPhoto} className="absolute left-4 text-white/60 hover:text-white transition-colors z-10 p-2 rounded-full hover:bg-white/10">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button onClick={nextPhoto} className="absolute right-4 text-white/60 hover:text-white transition-colors z-10 p-2 rounded-full hover:bg-white/10">
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="max-w-3xl w-full mx-8 space-y-4">
              <img
                src={selectedPhoto.storage_url}
                alt="Full size"
                className="w-full max-h-[60vh] object-contain rounded-2xl"
              />

              {/* Photo Info */}
              <div className="glass-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={MOCK_USERS.find(u => u.uid === selectedPhoto.uploaded_by)?.avatar}
                      alt="Uploader"
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="text-white text-sm font-medium" style={{ fontFamily: 'Space Grotesk' }}>
                        {getUploaderName(selectedPhoto.uploaded_by)}
                      </p>
                      <p className="text-white/40 text-xs">{formatTime(selectedPhoto.uploaded_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleLike(selectedPhoto.photo_id)}
                      className="flex items-center gap-1.5 text-white/60 hover:text-red-400 transition-colors"
                    >
                      <Heart className={`w-5 h-5 ${selectedPhoto.liked_by.includes('u1') ? 'fill-red-400 text-red-400' : ''}`} />
                      <span className="text-sm">{selectedPhoto.likes}</span>
                    </button>
                    <button className="text-white/60 hover:text-white transition-colors">
                      <Share2 className="w-5 h-5" />
                    </button>
                    <button className="text-white/60 hover:text-white transition-colors">
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* AI Analysis */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[oklch(0.55_0.20_290)]" />
                    <span className="text-white/70 text-xs font-medium" style={{ fontFamily: 'Space Grotesk' }}>Gemini AI Analizi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white/50 text-xs">Estetik Skor:</span>
                    <div className="flex-1 score-bar">
                      <div className="score-fill" style={{ width: `${selectedPhoto.aesthetic_score * 100}%` }} />
                    </div>
                    <span className="text-[oklch(0.65_0.22_230)] text-xs font-bold">{(selectedPhoto.aesthetic_score * 10).toFixed(1)}/10</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Tag className="w-3.5 h-3.5 text-white/40" />
                    {selectedPhoto.ai_tags.map(tag => (
                      <span key={tag} className="ai-chip">{tag}</span>
                    ))}
                  </div>
                </div>

                <p className="text-center text-white/20 text-[10px]">
                  © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
