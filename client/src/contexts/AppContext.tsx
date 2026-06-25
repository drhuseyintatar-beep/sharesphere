// ShareSphere — AppContext with Real Firebase Integration
// © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import {
  loginWithEmail,
  loginAnon,
  logoutUser,
  onAuthChange,
  ensureUserProfile,
  createEvent as fbCreateEvent,
  subscribeToEvents,
  registerWithEmail,
} from '@/lib/firebase';

export interface User {
  uid: string;
  name: string;
  email: string;
  avatar: string;
  created_at: string;
}

export interface Event {
  event_id: string;
  event_name: string;
  event_description: string;
  created_by: string;
  members: string[];
  member_details: { uid: string; name: string; avatar: string }[];
  created_at: any;
  location?: string;
  cover_image: string;
  photo_count: number;
  message_count: number;
  deep_link: string;
}

interface AppContextType {
  currentUser: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  events: Event[];
  selectedEventId: string | null;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  loginAnonymous: () => Promise<void>;
  logout: () => void;
  setSelectedEventId: (id: string | null) => void;
  createEvent: (name: string, description: string, location: string) => Promise<Event | null>;
  refreshEvents: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Start false - Firebase auth runs in background
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState<string>(
    localStorage.getItem('sharesphere_gemini_key') || ''
  );
  const [eventsUnsubscribe, setEventsUnsubscribe] = useState<(() => void) | null>(null);

  // Persist Gemini API key
  const handleSetGeminiApiKey = useCallback((key: string) => {
    setGeminiApiKey(key);
    localStorage.setItem('sharesphere_gemini_key', key);
  }, []);

  // Subscribe to Firebase Auth state (runs in background)
  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await ensureUserProfile(firebaseUser);
          const user: User = {
            uid: firebaseUser.uid,
            name: profile?.name || firebaseUser.displayName || 'Kullanıcı',
            email: firebaseUser.email || '',
            avatar: profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
            created_at: profile?.created_at?.toDate?.()?.toISOString() || new Date().toISOString(),
          };
          setCurrentUser(user);
          setIsLoggedIn(true);

          // Subscribe to user's events
          const unsub = subscribeToEvents(firebaseUser.uid, (evts) => {
            setEvents(evts as Event[]);
          });
          setEventsUnsubscribe(() => unsub);
        } catch (err) {
          console.error('Profile error:', err);
          // Still allow login even if Firestore profile fails
          const user: User = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'Kullanıcı',
            email: firebaseUser.email || '',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
            created_at: new Date().toISOString(),
          };
          setCurrentUser(user);
          setIsLoggedIn(true);
        }
      } else {
        setCurrentUser(null);
        setIsLoggedIn(false);
        setEvents([]);
        eventsUnsubscribe?.();
        setEventsUnsubscribe(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      await loginWithEmail(email, password);
      return true;
    } catch (err: any) {
      const msg = err.code === 'auth/invalid-credential'
        ? 'E-posta veya şifre hatalı.'
        : err.code === 'auth/too-many-requests'
        ? 'Çok fazla deneme. Lütfen bekleyin.'
        : 'Giriş başarısız. Lütfen tekrar deneyin.';
      toast.error(msg);
      return false;
    }
  }, []);

  const register = useCallback(async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      await registerWithEmail(email, password, name);
      toast.success('Hesap oluşturuldu! Hoş geldiniz.');
      return true;
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'Bu e-posta zaten kullanımda.'
        : err.code === 'auth/weak-password'
        ? 'Şifre en az 6 karakter olmalı.'
        : 'Kayıt başarısız. Lütfen tekrar deneyin.';
      toast.error(msg);
      return false;
    }
  }, []);

  const loginAnonymous = useCallback(async () => {
    try {
      await loginAnon();
      toast.success('Misafir olarak giriş yapıldı.');
    } catch (err) {
      toast.error('Misafir girişi başarısız.');
    }
  }, []);

  const logout = useCallback(async () => {
    eventsUnsubscribe?.();
    await logoutUser();
    setSelectedEventId(null);
    toast.success('Çıkış yapıldı.');
  }, [eventsUnsubscribe]);

  const createEvent = useCallback(async (name: string, description: string, location: string): Promise<Event | null> => {
    if (!currentUser) return null;
    try {
      const eventId = await fbCreateEvent({
        event_name: name,
        event_description: description,
        location,
        created_by: currentUser.uid,
        creator_name: currentUser.name,
      });
      toast.success(`"${name}" etkinliği oluşturuldu!`);
      // Return a local event object immediately (Firestore subscription will update)
      const newEvent: Event = {
        event_id: eventId,
        event_name: name,
        event_description: description,
        created_by: currentUser.uid,
        members: [currentUser.uid],
        member_details: [{ uid: currentUser.uid, name: currentUser.name, avatar: currentUser.avatar }],
        created_at: new Date().toISOString(),
        location,
        cover_image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop',
        photo_count: 0,
        message_count: 0,
        deep_link: `sharesphere://join/${eventId}`,
      };
      return newEvent;
    } catch (err) {
      toast.error('Etkinlik oluşturulamadı.');
      return null;
    }
  }, [currentUser]);

  const refreshEvents = useCallback(() => {
    if (currentUser) {
      const unsub = subscribeToEvents(currentUser.uid, (evts) => {
        setEvents(evts as Event[]);
      });
      setEventsUnsubscribe(() => unsub);
    }
  }, [currentUser]);

  return (
    <AppContext.Provider value={{
      currentUser,
      isLoggedIn,
      isLoading,
      events,
      selectedEventId,
      geminiApiKey,
      setGeminiApiKey: handleSetGeminiApiKey,
      login,
      register,
      loginAnonymous,
      logout,
      setSelectedEventId,
      createEvent,
      refreshEvents,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
