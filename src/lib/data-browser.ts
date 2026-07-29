import { User, Session, Progress } from '../types/data';

// Browser-compatible JSON data utilities using static imports
const dataSources = {
  'users.json': '/data/users.json',
  'sessions.json': '/data/sessions.json',
  'progress.json': '/data/progress.json'
};

// Local storage for session persistence
const LOCAL_STORAGE_KEY = 'typing-mvp-data';

interface StorageData {
  users: User[];
  sessions: Session[];
  progress: Progress[];
}

// Initialize with default data if local storage is empty
export function initializeData(): void {
  if (typeof window === 'undefined') return;

  const existingData = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!existingData) {
    const defaultData: StorageData = {
      users: [],
      sessions: [],
      progress: []
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultData));
  }
}

// Get all users
export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
  return data.users || [];
}

// Add or update user
export function saveUser(user: User): void {
  if (typeof window === 'undefined') return;
  const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
  const existing = (data.users || []).find((u: User) => u.name === user.name);

  if (existing) {
    Object.assign(existing, user);
  } else {
    data.users = [...(data.users || []), user];
  }

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

// Get all sessions
export function getSessions(user?: string): Session[] {
  if (typeof window === 'undefined') return [];
  const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
  const sessions = data.sessions || [];
  return user ? sessions.filter((s: Session) => s.user === user) : sessions;
}

// Add session
export function saveSession(session: Session): void {
  if (typeof window === 'undefined') return;
  const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
  data.sessions = [...(data.sessions || []), { ...session, date: new Date().toISOString() }];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

// Get progress
export function getProgress(user?: string): Progress[] {
  if (typeof window === 'undefined') return [];
  const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
  const progress = data.progress || [];
  return user ? progress.filter((p: Progress) => p.user === user) : progress;
}

// Save progress
export function saveProgress(progress: Progress): void {
  if (typeof window === 'undefined') return;
  const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
  const existing = (data.progress || []).find((p: Progress) => p.user === progress.user);

  if (existing) {
    Object.assign(existing, progress);
  } else {
    data.progress = [...(data.progress || []), progress];
  }

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

// Load static data from predefined files for SSR compatibility
export async function loadStaticData<T>(filename: keyof typeof dataSources): Promise<T[]> {
  try {
    const response = await fetch(dataSources[filename]);
    if (response.ok) {
      const data = await response.json();
      return data as T[];
    }
  } catch (error) {
    console.warn(`Could not load ${filename}:`, error);
  }
  return [];
}

// Export all static data
export const staticData = {
  getUsers: () => loadStaticData<User>('users.json'),
  getSessions: () => loadStaticData<Session>('sessions.json'),
  getProgress: () => loadStaticData<Progress>('progress.json')
};