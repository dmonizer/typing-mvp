import { addUser, getUsers, addSession, getSessions, setProgress, getProgress } from './data';
import { User, Session, Progress, UserSettings } from '../types/data';

const defaultSettings: UserSettings = {
  sound: {
    enabled: true,
    volume: 0.7,
    muteOnError: false,
    keypressVariation: 'medium'
  }
};

const user: User = {
  name: 'Jack',
  createdAt: new Date().toISOString(),
  settings: defaultSettings
};
addUser(user);

console.log('Users:', getUsers());

const session: Session = { user: 'Jack', lessonId: 'lesson1', date: new Date().toISOString(), WPM: 25, CPM: 100, errors: 3, accuracy: 90 };
addSession(session);

console.log('Sessions:', getSessions());

const progress: Progress = { user: 'Jack', currentLevel: 1, stars: 3, achievements: [] };
setProgress(progress);

console.log('Progress:', getProgress());
