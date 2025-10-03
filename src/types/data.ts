export interface User {
  name: string;
  createdAt: string;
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
}
