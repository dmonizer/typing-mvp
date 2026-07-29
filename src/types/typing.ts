export interface TypingMetrics {
  WPM: number;
  CPM: number;
  errors: number;
  accuracy: number; // percentage
  errorRate: number; // errors per minute
  totalChars: number;
  timeElapsed: number; // seconds
  completed: boolean;
  passed: boolean; // based on minAccuracy threshold
}

export interface TypingSession {
  lessonId: string;
  startTime: number;
  endTime?: number;
  metrics: TypingMetrics;
  typedChars: TypedChar[];
  isCompleted: boolean;
}

export interface TypedChar {
  char: string;
  timestamp: number;
  isCorrect: boolean;
  expected: string;
  position: number;
}
