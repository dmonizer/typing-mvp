import { AdaptiveDifficultySystem } from './adaptiveDifficulty';
import { Lesson } from '@/types/lesson';
import { TypingMetrics } from '@/types/typing';

const mockLesson: Lesson = {
  id: 'lesson-test',
  title: 'Test Lesson',
  description: 'Test description',
  level: 2,
  text: 'test',
  targetKeys: [],
  minAccuracy: 80,
  unlockConditions: [],
  fingerMapping: {},
};

describe('AdaptiveDifficultySystem', () => {
  describe('analyzePerformance', () => {
    it('returns excellent performance for high scores', () => {
      const history = [
        { accuracy: 98, wpm: 55, errorRate: 0.5, lessonId: 'prev1', timestamp: Date.now() },
        { accuracy: 96, wpm: 52, errorRate: 0.8, lessonId: 'prev2', timestamp: Date.now() },
      ];

      const metrics: TypingMetrics = {
        WPM: 58,
        CPM: 290,
        accuracy: 99,
        errors: 1,
        errorRate: 0.3,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        history
      );

      expect(result.performanceCategory).toBe('excellent');
      expect(result.nextLevel).toBe(4); // Level 2 + 2 (skip ahead)
      expect(result.feedback).toContain('Excellent work');
    });

    it('returns good performance for medium-high scores', () => {
      const history = [
        { accuracy: 88, wpm: 42, errorRate: 1.5, lessonId: 'prev1', timestamp: Date.now() },
        { accuracy: 87, wpm: 45, errorRate: 2.0, lessonId: 'prev2', timestamp: Date.now() },
      ];

      const metrics: TypingMetrics = {
        WPM: 43,
        CPM: 215,
        accuracy: 90,
        errors: 2,
        errorRate: 1.2,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        history
      );

      expect(result.performanceCategory).toBe('good');
      expect(result.nextLevel).toBe(3); // Level 2 + 1
      expect(result.feedback).toContain('Good progress');
    });

    it('returns fair performance for medium scores', () => {
      const history = [
        { accuracy: 78, wpm: 35, errorRate: 3.5, lessonId: 'prev1', timestamp: Date.now() },
        { accuracy: 80, wpm: 32, errorRate: 4.0, lessonId: 'prev2', timestamp: Date.now() },
      ];

      const metrics: TypingMetrics = {
        WPM: 34,
        CPM: 170,
        accuracy: 82,
        errors: 3,
        errorRate: 3.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        history
      );

      expect(result.performanceCategory).toBe('fair');
      expect(result.nextLevel).toBe(2); // Level 2 + 0 (repeat)
      expect(result.feedback).toContain('at the right level');
    });

    it('returns poor performance for low scores', () => {
      const history = [
        { accuracy: 65, wpm: 18, errorRate: 6.5, lessonId: 'prev1', timestamp: Date.now() },
        { accuracy: 68, wpm: 15, errorRate: 7.0, lessonId: 'prev2', timestamp: Date.now() },
      ];

      const metrics: TypingMetrics = {
        WPM: 16,
        CPM: 80,
        accuracy: 60,
        errors: 8,
        errorRate: 8.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: false, // Below 80% threshold
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        history
      );

      expect(result.performanceCategory).toBe('poor');
      expect(result.nextLevel).toBe(1); // Level 2 - 1 (go back)
      expect(result.feedback).toContain('step back');
    });

    it('handles insufficient accuracy feedback', () => {
      const lessonWithLowerAccuracy: Lesson = {
        ...mockLesson,
        minAccuracy: 85,
      };

      const metrics: TypingMetrics = {
        WPM: 30,
        CPM: 150,
        accuracy: 75, // Below lesson's 85% requirement
        errors: 5,
        errorRate: 5.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: false,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        lessonWithLowerAccuracy,
        metrics,
        []
      );

      expect(result.feedback).toContain('Focus on accuracy');
      expect(result.feedback).toContain('85%');
    });

    it('handles low WPM with good accuracy', () => {
      const metrics: TypingMetrics = {
        WPM: 18, // Below 20 threshold
        CPM: 90,
        accuracy: 92,
        errors: 1,
        errorRate: 1.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        []
      );

      expect(result.performanceCategory).toBe('poor');
      expect(result.feedback).toContain('Slow down');
    });

    it('handles empty history', () => {
      const metrics: TypingMetrics = {
        WPM: 35,
        CPM: 175,
        accuracy: 85,
        errors: 2,
        errorRate: 2.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        []
      );

      expect(result.performanceCategory).toBe('fair');
      expect(result.nextLevel).toBe(2);
    });

    it('weights recent performance more heavily', () => {
      const history = [
        { accuracy: 50, wpm: 20, errorRate: 8.0, lessonId: 'old', timestamp: Date.now() - 10 },
        { accuracy: 95, wpm: 50, errorRate: 0.5, lessonId: 'recent', timestamp: Date.now() },
      ];

      const metrics: TypingMetrics = {
        WPM: 48,
        CPM: 240,
        accuracy: 93,
        errors: 1,
        errorRate: 1.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        history
      );

      // Should be good despite poor old performance
      expect(result.performanceCategory).toBe('good');
    });

    it('returns recommended lessons array', () => {
      const metrics: TypingMetrics = {
        WPM: 42,
        CPM: 210,
        accuracy: 90,
        errors: 1,
        errorRate: 1.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: true,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        metrics,
        []
      );

      expect(result.recommendedLessons).toBeDefined();
      expect(result.recommendedLessons).toHaveLength(3);
      expect(result.recommendedLessons[0]).toBe('lesson2_basic');
    });

    it('never goes below level 1', () => {
      const lowLevelLesson: Lesson = {
        ...mockLesson,
        level: 1,
      };

      const metrics: TypingMetrics = {
        WPM: 10,
        CPM: 50,
        accuracy: 45,
        errors: 12,
        errorRate: 15.0,
        totalChars: 50,
        timeElapsed: 60,
        completed: true,
        passed: false,
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        lowLevelLesson,
        metrics,
        []
      );

      expect(result.nextLevel).toBe(1); // Not below 1
    });
  });
});