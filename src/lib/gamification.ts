import { Progress, Session, Achievement } from '../types/data';
import { getSessions, getProgress, setProgress } from './data';

// Star rating system based on performance
export interface StarRating {
  stars: number;
  wpmTarget: number;
  accuracyTarget: number;
}

// Calculate star rating for a lesson based on WPM and accuracy
export function calculateStars(wpm: number, accuracy: number): number {
  const thresholds = [
    { stars: 1, wpmMin: 20, accuracyMin: 85 },
    { stars: 2, wpmMin: 40, accuracyMin: 90 },
    { stars: 3, wpmMin: 60, accuracyMin: 95 }
  ];

  for (let i = thresholds.length - 1; i >= 0; i--) {
    const threshold = thresholds[i];
    if (wpm >= threshold.wpmMin && accuracy >= threshold.accuracyMin) {
      return threshold.stars;
    }
  }

  return 0; // 0 stars if performance is below minimum
}

// Achievement definitions
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-lesson',
    name: 'First Steps',
    description: 'Complete your first typing lesson',
    icon: '🎯',
    category: 'exploration',
    condition: (progress) => progress.sessionsCompleted >= 1,
    points: 10,
    order: 1
  },
  {
    id: 'consistent-learner',
    name: 'Consistent Learner',
    description: 'Complete 5 lessons',
    icon: '📚',
    category: 'consistency',
    condition: (progress) => progress.sessionsCompleted >= 5,
    points: 25,
    order: 2
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Achieve 80+ WPM in any lesson',
    icon: '⚡',
    category: 'performance',
    condition: (progress, sessions) =>
      sessions.some(session => session.WPM >= 80),
    points: 50,
    order: 3
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: 'Achieve 100% accuracy in any lesson',
    icon: '💎',
    category: 'mastery',
    condition: (progress, sessions) =>
      sessions.some(session => session.accuracy === 100),
    points: 75,
    order: 4
  },
  {
    id: 'three-star-master',
    name: 'Three-Star Master',
    description: 'Earn 3 stars on 5 different lessons',
    icon: '⭐',
    category: 'mastery',
    condition: (progress) => {
      const lessonStars = Object.values(progress.lessonStars);
      return lessonStars.filter(stars => stars === 3).length >= 5;
    },
    points: 100,
    order: 5
  },
  {
    id: 'progress-maker',
    name: 'Progress Maker',
    description: 'Unlock 3 new levels',
    icon: '🏆',
    category: 'exploration',
    condition: (progress) => progress.unlockedLevels.length >= 3,
    points: 40,
    order: 6
  },
  {
    id: 'time-investor',
    name: 'Time Investor',
    description: 'Spend 30 minutes total practicing',
    icon: '⏰',
    category: 'consistency',
    condition: (progress) => progress.totalTimeSpent >= 30,
    points: 30,
    order: 7
  },
  {
    id: 'speed-improver',
    name: 'Speed Improver',
    description: 'Improve average WPM by 20 from first session',
    category: 'performance',
    icon: '📈',
    condition: (progress, sessions) => {
      if (sessions.length < 2) return false;
      const firstWPM = sessions[0].WPM;
      const currentAverage = progress.totalWPM / Math.max(1, progress.sessionsCompleted);
      return currentAverage >= firstWPM + 20;
    },
    points: 60,
    order: 8
  },
  {
    id: 'accuracy-expert',
    name: 'Accuracy Expert',
    description: 'Maintain 95%+ accuracy across 10 sessions',
    icon: '🎯',
    category: 'mastery',
    condition: (progress, sessions) => {
      if (sessions.length < 10) return false;
      const recent10 = sessions.slice(-10);
      return recent10.every(session => session.accuracy >= 95);
    },
    points: 80,
    order: 9
  },
  {
    id: 'lesson-completer',
    name: 'Lesson Master',
    description: 'Complete all available lessons',
    icon: '🏅',
    category: 'exploration',
    condition: (progress, sessions, totalLessons = 10) =>
      Object.keys(progress.lessonStars).length >= totalLessons,
    points: 150,
    order: 10
  }
];

// Check for new achievements based on current progress
export function checkAchievements(progress: Progress, sessions: Session[]): string[] {
  const newAchievements: string[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (!progress.achievements.includes(achievement.id) &&
        achievement.condition(progress, sessions)) {
      newAchievements.push(achievement.id);
    }
  }

  return newAchievements;
}

// Level unlocking system
export function getUnlockedLevelCount(progress: Progress): number {
  return Math.max(1, progress.totalStars + 1);
}

export function getLevelUnlockCondition(level: number, progress: Progress): {
  unlocked: boolean;
  requiredStars: number;
  currentStars: number;
} {
  const requiredStars = Math.max(0, level - 1);
  const unlocked = progress.totalStars >= requiredStars;

  return {
    unlocked,
    requiredStars,
    currentStars: progress.totalStars
  };
}

// Progress calculation utilities
export function calculateProgressMetrics(user: string) {
  const sessions = getSessions().filter(s => s.user === user);
  const progress = getProgress().find(p => p.user === user) || createDefaultProgress(user);

  if (sessions.length === 0) {
    return { ...progress, sessions };
  }

  // Calculate average metrics
  const totalWPM = sessions.reduce((sum, s) => sum + s.WPM, 0);
  const totalAccuracy = sessions.reduce((sum, s) => sum + s.accuracy, 0);
  const totalTimeSpent = sessions.reduce((sum, s) => {
    // Estimate time from WPM: words = characters / 5, time = words / WPM in minutes
    const words = s.CPM / 5;
    return sum + (words / s.WPM);
  }, 0);

  const updatedProgress: Progress = {
    ...progress,
    totalWPM: totalWPM,
    totalAccuracy: totalAccuracy,
    sessionsCompleted: sessions.length,
    totalTimeSpent: Math.round(totalTimeSpent || 0)
  };

  return { progress: updatedProgress, sessions };
}

// Update progress after lesson completion
export function updateProgressAfterLesson(
  user: string,
  lessonId: string,
  wpm: number,
  accuracy: number,
  recommendedNextLevel: number
) {
  const { progress, sessions } = calculateProgressMetrics(user);

  const stars = calculateStars(wpm, accuracy);
  const lessonStars = { ...progress.lessonStars };

  // Update stars for this lesson if better performance
  if (!lessonStars[lessonId] || stars > lessonStars[lessonId]) {
    lessonStars[lessonId] = stars;
  }

  const totalStars = Object.values(lessonStars).reduce((sum, stars) => sum + stars, 0);
  const currentLevel = Math.max(progress.currentLevel, recommendedNextLevel);

  // Determine unlocked levels based on total stars
  const unlockedLevels: number[] = [];
  for (let i = 1; i <= currentLevel + 5; i++) {
    const { unlocked } = getLevelUnlockCondition(i, { ...progress, totalStars });
    if (unlocked) {
      unlockedLevels.push(i);
    }
  }

  const updatedProgress: Progress = {
    ...progress,
    currentLevel,
    totalStars,
    lessonStars,
    unlockedLevels
  };

  // Check for new achievements
  const newAchievements = checkAchievements(updatedProgress, sessions);
  updatedProgress.achievements = [
    ...new Set([...progress.achievements, ...newAchievements])
  ];

  setProgress(updatedProgress);

  return {
    progress: updatedProgress,
    newAchievements,
    starsEarned: stars
  };
}

// Create default progress for new users
export function createDefaultProgress(user: string): Progress {
  return {
    user,
    currentLevel: 1,
    stars: 0,
    achievements: [],
    lessonStars: {},
    unlockedLevels: [1],
    totalWPM: 0,
    totalAccuracy: 0,
    sessionsCompleted: 0,
    totalTimeSpent: 0
  };
}

// Get performance trends
export function getPerformanceTrends(user: string) {
  const userSessions = getSessions().filter(s => s.user === user);

  if (userSessions.length < 3) {
    return {
      wpmTrend: 'neutral',
      accuracyTrend: 'neutral',
      recentAverageWPM: userSessions.length > 0 ? userSessions[userSessions.length - 1].WPM : 0,
      recentAverageAccuracy: userSessions.length > 0 ? userSessions[userSessions.length - 1].accuracy : 0
    };
  }

  const recent5 = userSessions.slice(-5);
  const previous5 = userSessions.slice(-10, -5);

  const recentWPM = recent5.reduce((sum, s) => sum + s.WPM, 0) / recent5.length;
  const previousWPM = previous5.reduce((sum, s) => sum + s.WPM, 0) / Math.max(1, previous5.length);

  const recentAccuracy = recent5.reduce((sum, s) => sum + s.accuracy, 0) / recent5.length;
  const previousAccuracy = previous5.reduce((sum, s) => sum + s.accuracy, 0) / Math.max(1, previous5.length);

  return {
    wpmTrend: recentWPM > previousWPM + 5 ? 'improving' : recentWPM < previousWPM - 5 ? 'declining' : 'stable',
    accuracyTrend: recentAccuracy > previousAccuracy + 3 ? 'improving' :
                   recentAccuracy < previousAccuracy - 3 ? 'declining' : 'stable',
    recentAverageWPM: Math.round(recentWPM),
    recentAverageAccuracy: Math.round(recentAccuracy)
  };
}