// ShareSphere — Firebase Configuration & Services
// Project: sharesphere-prod | © Bu uygulama Dr.Hüseyin TATAR tarafından yapılmıştır.

import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
  type Timestamp,
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';

// Firebase configuration for sharesphere-prod
const firebaseConfig = {
  apiKey: "AIzaSyB2SNSndX2H6jjkq_j09cNOxsMf4eG6moE",
  authDomain: "sharesphere-prod.firebaseapp.com",
  projectId: "sharesphere-prod",
  storageBucket: "sharesphere-prod.firebasestorage.app",
  messagingSenderId: "76278144580",
  appId: "1:76278144580:web:a8245d3c76cc50b8ace611",
  measurementId: "G-F2TEWS9SWD"
};

// Initialize Firebase (prevent duplicate init)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// ─── AUTH SERVICES ──────────────────────────────────────────────────────────

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(email: string, password: string, displayName: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  // Create user document in Firestore
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid,
    name: displayName,
    email,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cred.user.uid}`,
    created_at: serverTimestamp(),
  });
  return cred;
}

export async function loginAnon() {
  return signInAnonymously(auth);
}

export async function logoutUser() {
  return signOut(auth);
}

export function onAuthChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// ─── USER SERVICES ───────────────────────────────────────────────────────────

export async function getUserProfile(uid: string) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function ensureUserProfile(user: FirebaseUser) {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      name: user.displayName || 'Misafir Kullanıcı',
      email: user.email || '',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
      created_at: serverTimestamp(),
    });
  }
  return (await getDoc(ref)).data();
}

// ─── EVENT SERVICES ──────────────────────────────────────────────────────────

export async function createEvent(data: {
  event_name: string;
  event_description: string;
  location: string;
  created_by: string;
  creator_name: string;
}) {
  const eventRef = await addDoc(collection(db, 'events'), {
    ...data,
    members: [data.created_by],
    member_details: [{
      uid: data.created_by,
      name: data.creator_name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.created_by}`,
    }],
    cover_image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop',
    photo_count: 0,
    message_count: 0,
    created_at: serverTimestamp(),
    deep_link: `sharesphere://join/`,
  });
  // Update deep_link with actual event ID
  await updateDoc(eventRef, { deep_link: `sharesphere://join/${eventRef.id}` });
  return eventRef.id;
}

export function subscribeToEvents(userId: string, callback: (events: any[]) => void) {
  const q = query(
    collection(db, 'events'),
    where('members', 'array-contains', userId)
  );
  return onSnapshot(q, (snap) => {
    // Sort client-side to avoid composite index requirement
    const events = snap.docs
      .map(d => ({ event_id: d.id, ...d.data() }))
      .sort((a: any, b: any) => {
        const aTime = a.created_at?.seconds || 0;
        const bTime = b.created_at?.seconds || 0;
        return bTime - aTime;
      });
    callback(events);
  });
}

export async function joinEvent(eventId: string, userId: string, userName: string) {
  const eventRef = doc(db, 'events', eventId);
  await updateDoc(eventRef, {
    members: arrayUnion(userId),
    member_details: arrayUnion({
      uid: userId,
      name: userName,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
    }),
  });
}

// ─── PHOTO SERVICES ──────────────────────────────────────────────────────────

export function subscribeToPhotos(eventId: string, callback: (photos: any[]) => void) {
  const q = query(
    collection(db, 'events', eventId, 'photos'),
    orderBy('uploaded_at', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const photos = snap.docs.map(d => ({ photo_id: d.id, ...d.data() }));
    callback(photos);
  });
}

export async function uploadPhoto(
  eventId: string,
  userId: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<string> {
  const ext = file.name.split('.').pop();
  const photoId = `${Date.now()}_${userId}`;
  const storageRef = ref(storage, `events/${eventId}/photos/${photoId}.${ext}`);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      customMetadata: { uploadedBy: userId },
    });

    task.on('state_changed',
      (snap) => {
        const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
        onProgress?.(Math.round(pct));
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        // Save photo metadata to Firestore
        await addDoc(collection(db, 'events', eventId, 'photos'), {
          storage_url: url,
          thumbnail_url: url,
          uploaded_by: userId,
          uploaded_at: serverTimestamp(),
          ai_tags: [],
          aesthetic_score: 0,
          likes: 0,
          liked_by: [],
          file_name: file.name,
          file_size: file.size,
        });
        // Increment photo count on event
        await updateDoc(doc(db, 'events', eventId), {
          photo_count: increment(1),
        });
        resolve(url);
      }
    );
  });
}

export async function togglePhotoLike(eventId: string, photoId: string, userId: string, liked: boolean) {
  const photoRef = doc(db, 'events', eventId, 'photos', photoId);
  if (liked) {
    await updateDoc(photoRef, {
      liked_by: arrayRemove(userId),
      likes: increment(-1),
    });
  } else {
    await updateDoc(photoRef, {
      liked_by: arrayUnion(userId),
      likes: increment(1),
    });
  }
}

export async function deletePhoto(eventId: string, photoId: string, storageUrl: string) {
  // Delete from Firestore
  await deleteDoc(doc(db, 'events', eventId, 'photos', photoId));
  // Delete from Storage
  try {
    const storageRef = ref(storage, storageUrl);
    await deleteObject(storageRef);
  } catch (e) {
    // Ignore storage delete errors (file may not exist)
  }
  await updateDoc(doc(db, 'events', eventId), {
    photo_count: increment(-1),
  });
}

// ─── MESSAGE SERVICES ────────────────────────────────────────────────────────

export function subscribeToMessages(eventId: string, callback: (messages: any[]) => void) {
  const q = query(
    collection(db, 'events', eventId, 'messages'),
    orderBy('timestamp', 'asc')
  );
  return onSnapshot(q, (snap) => {
    const messages = snap.docs.map(d => ({ message_id: d.id, ...d.data() }));
    callback(messages);
  });
}

export async function sendMessage(eventId: string, data: {
  sender_id: string;
  sender_name: string;
  sender_avatar: string;
  content: string;
  message_type?: 'text' | 'image';
}) {
  const msgRef = await addDoc(collection(db, 'events', eventId, 'messages'), {
    ...data,
    message_type: data.message_type || 'text',
    timestamp: serverTimestamp(),
    reactions: [],
  });
  await updateDoc(doc(db, 'events', eventId), {
    message_count: increment(1),
  });
  return msgRef.id;
}

export async function addReaction(eventId: string, messageId: string, emoji: string, userId: string) {
  const msgRef = doc(db, 'events', eventId, 'messages', messageId);
  const snap = await getDoc(msgRef);
  if (!snap.exists()) return;
  const data = snap.data();
  const reactions = data.reactions || [];
  const existing = reactions.find((r: any) => r.emoji === emoji);
  if (existing) {
    const updated = reactions.map((r: any) =>
      r.emoji === emoji ? { ...r, count: r.count + 1, users: [...(r.users || []), userId] } : r
    );
    await updateDoc(msgRef, { reactions: updated });
  } else {
    await updateDoc(msgRef, {
      reactions: arrayUnion({ emoji, count: 1, users: [userId] }),
    });
  }
}

// ─── GEMINI AI SERVICES ──────────────────────────────────────────────────────

export async function analyzePhotoWithGemini(imageUrl: string, apiKey: string): Promise<{
  tags: string[];
  aesthetic_score: number;
  description: string;
  is_safe: boolean;
}> {
  try {
    // Fetch image as base64
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const base64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(blob);
    });

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inline_data: {
                  mime_type: blob.type || 'image/jpeg',
                  data: base64,
                },
              },
              {
                text: `Analyze this photo and respond ONLY with valid JSON (no markdown, no code blocks):
{
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "aesthetic_score": 0.85,
  "description": "Brief description in Turkish",
  "is_safe": true
}
Tags should be in Turkish. Aesthetic score between 0-1. is_safe: false only for inappropriate content.`,
              },
            ],
          }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 300,
          },
        }),
      }
    );

    if (!geminiRes.ok) throw new Error('Gemini API error');
    const geminiData = await geminiRes.json();
    const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    // Clean potential markdown code blocks
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    return {
      tags: ['fotoğraf', 'anı', 'etkinlik'],
      aesthetic_score: 0.7,
      description: 'Fotoğraf analiz edildi.',
      is_safe: true,
    };
  }
}

export async function detectChatIntent(message: string, apiKey: string): Promise<{
  intent: string;
  confidence: number;
  suggestion?: string;
}> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Analyze this chat message and detect intent. Respond ONLY with valid JSON:
Message: "${message}"
{
  "intent": "expense_splitting|location_sharing|event_planning|photo_request|general",
  "confidence": 0.9,
  "suggestion": "Optional helpful suggestion in Turkish"
}`,
            }],
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 150 },
        }),
      }
    );
    if (!res.ok) throw new Error('Gemini error');
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanText);
  } catch {
    return { intent: 'general', confidence: 0.5 };
  }
}

export { serverTimestamp, type Timestamp };
