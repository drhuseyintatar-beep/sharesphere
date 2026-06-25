import React, { createContext, useContext, useState, useCallback } from 'react';
import { MOCK_USERS, MOCK_EVENTS, User, Event } from '@/lib/store';

interface AppContextType {
  currentUser: User | null;
  isLoggedIn: boolean;
  events: Event[];
  selectedEventId: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  loginAnonymous: () => void;
  logout: () => void;
  setSelectedEventId: (id: string | null) => void;
  createEvent: (name: string, description: string, location: string) => Event;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [events, setEvents] = useState<Event[]>(MOCK_EVENTS);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const login = useCallback(async (email: string, _password: string): Promise<boolean> => {
    // Simulate Firebase Auth
    await new Promise(r => setTimeout(r, 800));
    const user = MOCK_USERS.find(u => u.email === email) || MOCK_USERS[0];
    setCurrentUser(user);
    setIsLoggedIn(true);
    return true;
  }, []);

  const loginAnonymous = useCallback(() => {
    const anonUser: User = {
      uid: 'anon_' + Date.now(),
      name: 'Misafir Kullanıcı',
      email: 'misafir@sharesphere.app',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
      created_at: new Date().toISOString(),
    };
    setCurrentUser(anonUser);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    setSelectedEventId(null);
  }, []);

  const createEvent = useCallback((name: string, description: string, location: string): Event => {
    const newEvent: Event = {
      event_id: 'e' + Date.now(),
      event_name: name,
      event_description: description,
      created_by: currentUser?.uid || 'u1',
      members: [currentUser?.uid || 'u1'],
      member_details: currentUser ? [currentUser] : [],
      created_at: new Date().toISOString(),
      location,
      cover_image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop',
      photo_count: 0,
      message_count: 0,
      qr_code_url: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sharesphere://join/${Date.now()}`,
      deep_link: `sharesphere://join/${Date.now()}`,
    };
    setEvents(prev => [newEvent, ...prev]);
    return newEvent;
  }, [currentUser]);

  return (
    <AppContext.Provider value={{
      currentUser,
      isLoggedIn,
      events,
      selectedEventId,
      login,
      loginAnonymous,
      logout,
      setSelectedEventId,
      createEvent,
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
