export interface UserSettings {
  sound: {
    enabled: boolean;
    volume: number; // 0-1
    muteOnError: boolean;
    keypressVariation: 'soft' | 'medium' | 'strong';
  };
  keyboard: {
    style: 'classic' | 'pixel-art' | 'minimal';
    showFingerLegends: boolean;
    showFingerIndicators: boolean;
    showNextKey: boolean;
  };
}

export interface User {
  name: string;
  createdAt: string;
  settings: UserSettings;
}

export interface Session {
  user: string;
  lessonId: string;
  date: string;
  WPM: number;
  CPM: number;
  errors: number;
  accuracy: number;
}

export interface Progress {
  user: string;
  currentLevel: number;
  stars: number;
  achievements: string[];
  lessonStars: { [lessonId: string]: number };
  unlockedLevels: number[];
  totalWPM: number;
  totalAccuracy: number;
  sessionsCompleted: number;
  totalTimeSpent: number; // in minutes
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'performance' | 'consistency' | 'mastery' | 'streak' | 'exploration';
  condition: (progress: Progress, sessions: Session[]) => boolean;
  points: number;
  order: number;
}
