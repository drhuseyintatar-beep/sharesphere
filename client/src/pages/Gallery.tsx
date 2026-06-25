// ShareSphere — Gallery Page with Real Firebase Storage & Firestore
// © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.

import { useState, useEffect, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import { useApp } from '@/contexts/AppContext';
import { subscribeToPhotos, uploadPhoto, togglePhotoLike, analyzePhotoWithGemini, deletePhoto } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Download, X, Heart, Share2, Sparkles, Tag,
  Star, ChevronLeft, ChevronRight, Trash2, Camera, Loader2
} from 'lucide-react';

interface Photo {
  photo_id: string;
  storage_url: string;
  thumbnail_url: string;
  uploaded_by: string;
  uploaded_at: any;
  ai_tags: string[];
  aesthetic_score: number;
  likes: number;
  liked_by: string[];
  file_name?: string;
}

export default function Gallery() {
  const { events, selectedEventId, currentUser, geminiApiKey } = useApp();
  const selectedEvent = events.find(e => e.event_id === selectedEventId);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [filter, setFilter] = useState<'all' | 'highlights' | 'mine'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedEventId) { setLoading(false); return; }
    setLoading(true);
    const unsub = subscribeToPhotos(selectedEventId, (data) => {
      setPhotos(data as Photo[]);
      setLoading(false);
    });
    return () => unsub();
  }, [selectedEventId]);

  const displayedPhotos = photos.filter(p => {
    if (filter === 'highlights') return p.aesthetic_score >= 0.75;
    if (filter === 'mine') return p.uploaded_by === currentUser?.uid;
    return true;
  });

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

  const handleLike = async (photo: Photo, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!currentUser || !selectedEventId) return;
    const liked = photo.liked_by?.includes(currentUser.uid);
    try {
      await togglePhotoLike(selectedEventId, photo.photo_id, currentUser.uid, liked);
    } catch {
      toast.error('Beğeni güncellenemedi.');
    }
  };

  const handleDelete = async (photo: Photo, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedEventId) return;
    if (!confirm('Bu fotoğrafı silmek istediğinize emin misiniz?')) return;
    try {
      await deletePhoto(selectedEventId, photo.photo_id, photo.storage_url);
      toast.success('Fotoğraf silindi.');
      if (selectedPhoto?.photo_id === photo.photo_id) setSelectedPhoto(null);
    } catch {
      toast.error('Fotoğraf silinemedi.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !selectedEventId || !currentUser) return;

    const validFiles = files.filter(f => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} geçerli bir görsel değil.`); return false; }
      if (f.size > 20 * 1024 * 1024) { toast.error(`${f.name} 20MB'dan büyük olamaz.`); return false; }
      return true;
    });
    if (!validFiles.length) return;

    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      try {
        const url = await uploadPhoto(selectedEventId, currentUser.uid, file, (pct) => {
          setUploadProgress(Math.round(((i / validFiles.length) + (pct / 100 / validFiles.length)) * 100));
        });
        if (geminiApiKey) {
          try {
            await analyzePhotoWithGemini(url, geminiApiKey);
          } catch { /* silent */ }
        }
      } catch (err: any) {
        toast.error(`${file.name} yüklenemedi.`);
      }
    }

    setUploading(false);
    setUploadProgress(0);
    toast.success(`${validFiles.length} fotoğraf yüklendi! 🎉`);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadAll = () => {
    if (!photos.length) return;
    photos.forEach((photo, i) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = photo.storage_url;
        a.download = photo.file_name || `sharesphere_${i + 1}.jpg`;
        a.target = '_blank';
        a.click();
      }, i * 400);
    });
    toast.success(`${photos.length} fotoğraf indiriliyor...`);
  };

  if (!selectedEventId) {
    return (
      <AppLayout title="Galeri">
        <div className="flex flex-col items-center justify-center h-96 text-center p-8">
          <Camera className="w-16 h-16 text-white/20 mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Space Grotesk' }}>Etkinlik Seçilmedi</h3>
          <p className="text-white/50">Galeriyi görüntülemek için önce bir etkinlik seçin.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Galeri — ${selectedEvent?.event_name || ''}`}>
      <div className="p-4 lg:p-6 pb-24 lg:pb-6 space-y-4">
        {/* Header Actions */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            {(['all', 'highlights', 'mine'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === f ? 'btn-glow text-white' : 'text-white/50 hover:text-white bg-white/5'}`}
                style={{ fontFamily: 'Space Grotesk' }}
              >
                {f === 'all' ? `Tümü (${photos.length})` : f === 'highlights' ? '⭐ Öne Çıkanlar' : 'Benimkiler'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleDownloadAll}
              variant="outline"
              size="sm"
              disabled={!photos.length}
              className="border-white/15 text-white/60 hover:text-white hover:bg-white/10 text-xs"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Tümünü İndir
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              size="sm"
              className="btn-glow text-white text-xs font-semibold"
              style={{ fontFamily: 'Space Grotesk' }}
            >
              {uploading ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {uploadProgress}%
                </span>
              ) : (
                <><Upload className="w-3.5 h-3.5 mr-1.5" />Fotoğraf Ekle</>
              )}
            </Button>
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
          </div>
        </div>

        {/* Sync Status */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'oklch(0.70 0.18 160 / 0.1)', border: '1px solid oklch(0.70 0.18 160 / 0.2)' }}>
          <div className="status-dot" />
          <span className="text-xs text-[oklch(0.70_0.18_160)]" style={{ fontFamily: 'Space Grotesk' }}>
            Firebase Storage & Firestore — Gerçek zamanlı senkronizasyon aktif
          </span>
          <span className="ml-auto text-white/30 text-xs">{displayedPhotos.length} fotoğraf</span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="break-inside-avoid mb-3 rounded-xl bg-white/5 animate-pulse" style={{ height: `${120 + (i % 3) * 60}px` }} />
            ))}
          </div>
        ) : displayedPhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Camera className="w-12 h-12 text-white/20 mb-3" />
            <p className="text-white/50">
              {filter === 'all' ? 'Henüz fotoğraf yok. İlk fotoğrafı yükleyin!' : 'Bu filtrede fotoğraf bulunamadı.'}
            </p>
            {filter === 'all' && (
              <Button variant="outline" size="sm" className="mt-3 border-white/20 text-white/60 hover:text-white" onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-4 h-4 mr-2" />Fotoğraf Yükle
              </Button>
            )}
          </div>
        ) : (
          /* Masonry Grid */
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {displayedPhotos.map((photo, idx) => {
              const liked = photo.liked_by?.includes(currentUser?.uid || '');
              const isOwner = photo.uploaded_by === currentUser?.uid;
              return (
                <div
                  key={photo.photo_id}
                  className="photo-item break-inside-avoid mb-3"
                  onClick={() => openPhoto(photo, idx)}
                >
                  <img
                    src={photo.thumbnail_url || photo.storage_url}
                    alt={`Photo ${idx + 1}`}
                    className="w-full rounded-xl object-cover"
                    style={{ minHeight: '120px' }}
                    loading="lazy"
                  />
                  <div className="photo-overlay rounded-xl">
                    <div className="flex items-end justify-between w-full">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-1 mb-1">
                          {photo.ai_tags?.slice(0, 2).map(tag => (
                            <span key={tag} className="ai-chip text-[10px] px-1.5 py-0.5">{tag}</span>
                          ))}
                        </div>
                        {photo.aesthetic_score > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-400" />
                            <span className="text-white/70 text-[10px]">{(photo.aesthetic_score * 10).toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          onClick={e => handleLike(photo, e)}
                          className="flex items-center gap-1 text-white/70 hover:text-red-400 transition-colors"
                        >
                          <Heart className={`w-4 h-4 ${liked ? 'fill-red-400 text-red-400' : ''}`} />
                          <span className="text-[10px]">{photo.likes}</span>
                        </button>
                        {isOwner && (
                          <button
                            onClick={e => handleDelete(photo, e)}
                            className="text-white/40 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Lightbox */}
        {selectedPhoto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'oklch(0.05 0.02 265 / 0.97)', backdropFilter: 'blur(20px)' }}
            onClick={closePhoto}
          >
            <button onClick={closePhoto} className="absolute top-4 right-4 text-white/60 hover:text-white z-10">
              <X className="w-6 h-6" />
            </button>
            <button onClick={prevPhoto} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white z-10 p-2 rounded-full hover:bg-white/10">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button onClick={nextPhoto} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white z-10 p-2 rounded-full hover:bg-white/10">
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="max-w-3xl w-full mx-16 space-y-4" onClick={e => e.stopPropagation()}>
              <img
                src={selectedPhoto.storage_url}
                alt="Full size"
                className="w-full max-h-[60vh] object-contain rounded-2xl"
              />
              <div className="glass-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
                      {selectedPhoto.uploaded_by?.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium" style={{ fontFamily: 'Space Grotesk' }}>
                        {selectedPhoto.uploaded_by === currentUser?.uid ? currentUser?.name : 'Katılımcı'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleLike(selectedPhoto)} className="flex items-center gap-1.5 text-white/60 hover:text-red-400 transition-colors">
                      <Heart className={`w-5 h-5 ${selectedPhoto.liked_by?.includes(currentUser?.uid || '') ? 'fill-red-400 text-red-400' : ''}`} />
                      <span className="text-sm">{selectedPhoto.likes}</span>
                    </button>
                    <a href={selectedPhoto.storage_url} download target="_blank" rel="noreferrer" className="text-white/60 hover:text-white transition-colors">
                      <Download className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                {/* AI Analysis */}
                {(selectedPhoto.ai_tags?.length > 0 || selectedPhoto.aesthetic_score > 0) && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[oklch(0.55_0.20_290)]" />
                      <span className="text-white/70 text-xs font-medium" style={{ fontFamily: 'Space Grotesk' }}>Gemini AI Analizi</span>
                    </div>
                    {selectedPhoto.aesthetic_score > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-white/50 text-xs">Estetik Skor:</span>
                        <div className="flex-1 score-bar">
                          <div className="score-fill" style={{ width: `${selectedPhoto.aesthetic_score * 100}%` }} />
                        </div>
                        <span className="text-[oklch(0.65_0.22_230)] text-xs font-bold">{(selectedPhoto.aesthetic_score * 10).toFixed(1)}/10</span>
                      </div>
                    )}
                    {selectedPhoto.ai_tags?.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <Tag className="w-3.5 h-3.5 text-white/40" />
                        {selectedPhoto.ai_tags.map(tag => (
                          <span key={tag} className="ai-chip">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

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
