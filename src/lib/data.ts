import fs from 'fs';
import path from 'path';
import { User, Session, Progress } from '../types/data';

const dataDir = path.join(process.cwd(), 'src/data');

// Helper to read JSON
function readJSON<T>(file: string): T[] {
  const filePath = path.join(dataDir, file);
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, '[]');
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content) as T[];
}

// Helper to write JSON
function writeJSON<T>(file: string, data: T[]) {
  const filePath = path.join(dataDir, file);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Users
export function getUsers(): User[] {
  return readJSON<User>('users.json');
}

export function addUser(user: User) {
  const users = getUsers();
  users.push(user);
  writeJSON<User>('users.json', users);
}

// Sessions
export function getSessions(): Session[] {
  return readJSON<Session>('sessions.json');
}

export function addSession(session: Session) {
  const sessions = getSessions();
  sessions.push(session);
  writeJSON<Session>('sessions.json', sessions);
}

// Progress
export function getProgress(): Progress[] {
  return readJSON<Progress>('progress.json');
}

export function setProgress(progress: Progress) {
  const allProgress = getProgress();
  const index = allProgress.findIndex(p => p.user === progress.user);
  if (index >= 0) allProgress[index] = progress;
  else allProgress.push(progress);
  writeJSON<Progress>('progress.json', allProgress);
}
