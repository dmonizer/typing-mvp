import { AdaptiveDifficultySystem } from '../../lib/adaptiveDifficulty';
import { Lesson } from '../../types/lesson';
import { TypingMetrics } from '../../types/typing';

describe('Adaptive Difficulty System', () => {
  const mockLesson: Lesson = {
    id: 'test-lesson',
    title: 'Test Lesson',
    description: 'A test lesson',
    level: 2,
    text: 'test text',
    targetKeys: ['t', 'e', 's'],
    minAccuracy: 80,
    unlockConditions: [],
    fingerMapping: {
      t: 'leftPinky',
      e: 'leftMiddle',
      s: 'leftRing'
    }
  };

  const mockMetrics: TypingMetrics = {
    WPM: 45,
    CPM: 225,
    errors: 3,
    accuracy: 92,
    errorRate: 6,
    totalChars: 50,
    timeElapsed: 60,
    completed: true,
    passed: true
  };

  const mockHistory = [
    {
      lessonId: 'lesson1',
      accuracy: 85,
      wpm: 35,
      errorRate: 8,
      timestamp: Date.now() - 86400000 // 1 day ago
    },
    {
      lessonId: 'lesson2',
      accuracy: 90,
      wpm: 40,
      errorRate: 6,
      timestamp: Date.now() - 43200000 // 12 hours ago
    }
  ];

  describe('Performance Analysis', () => {
    it('should analyze performance correctly for excellent results', () => {
      const excellentMetrics: TypingMetrics = {
        ...mockMetrics,
        WPM: 65,
        accuracy: 98,
        errorRate: 2
      };

      const excellentHistory = [
        {
          lessonId: 'prev1',
          accuracy: 95,
          wpm: 60,
          errorRate: 3,
          timestamp: Date.now() - 86400000
        },
        {
          lessonId: 'prev2',
          accuracy: 96,
          wpm: 62,
          errorRate: 2,
          timestamp: Date.now() - 43200000
        }
      ];

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        excellentMetrics,
        excellentHistory
      );

      expect(result.performanceCategory).toBe('excellent');
      expect(result.nextLevel).toBe(4); // Current level 2 + 2 for excellent
      expect(result.recommendedLessons).toHaveLength(3);
      expect(result.feedback).toContain('Excellent work');
    });

    it('should analyze performance correctly for good results', () => {
      const goodMetrics: TypingMetrics = {
        ...mockMetrics,
        WPM: 45,
        accuracy: 90,
        errorRate: 5
      };

      const goodHistory = [
        {
          lessonId: 'prev1',
          accuracy: 85,
          wpm: 40,
          errorRate: 6,
          timestamp: Date.now() - 86400000
        }
      ];

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        goodMetrics,
        goodHistory
      );

      expect(result.performanceCategory).toBe('good');
      expect(result.nextLevel).toBe(3); // Current level 2 + 1 for good
      expect(result.feedback).toContain('Good progress');
    });

    it('should analyze performance correctly for fair results', () => {
      const fairMetrics: TypingMetrics = {
        ...mockMetrics,
        WPM: 32,
        accuracy: 82,
        errorRate: 8
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        fairMetrics,
        mockHistory
      );

      expect(result.performanceCategory).toBe('fair');
      expect(result.nextLevel).toBe(2); // Current level 2 + 0 for fair
      expect(result.feedback).toContain('You\'re at the right level');
    });

    it('should analyze performance correctly for poor results', () => {
      const poorMetrics: TypingMetrics = {
        ...mockMetrics,
        WPM: 15,
        accuracy: 65,
        errorRate: 15
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        poorMetrics,
        mockHistory
      );

      expect(result.performanceCategory).toBe('poor');
      expect(result.nextLevel).toBe(1); // Current level 2 - 1 for poor (min 1)
      expect(result.feedback).toContain('slow down');
    });
  });

  describe('Performance Categorization', () => {
    it('should categorize excellent performance', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 70,
          accuracy: 99,
          errorRate: 1
        },
        mockHistory
      );

      expect(result.performanceCategory).toBe('excellent');
    });

    it('should categorize good performance', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 50,
          accuracy: 92,
          errorRate: 4
        },
        mockHistory
      );

      expect(result.performanceCategory).toBe('good');
    });

    it('should categorize fair performance', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 35,
          accuracy: 85,
          errorRate: 7
        },
        mockHistory
      );

      expect(result.performanceCategory).toBe('fair');
    });

    it('should categorize poor performance', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 18,
          accuracy: 68,
          errorRate: 12
        },
        mockHistory
      );

      expect(result.performanceCategory).toBe('poor');
    });
  });

  describe('Feedback Generation', () => {
    it('should generate excellent feedback', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 60,
          accuracy: 97
        },
        mockHistory
      );

      expect(result.feedback).toContain('Excellent work');
      expect(result.feedback).toContain('97% accuracy');
      expect(result.feedback).toContain('60 WPM');
      expect(result.feedback).toContain('next challenge');
    });

    it('should generate poor feedback for low speed', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 12,
          accuracy: 85
        },
        mockHistory
      );

      expect(result.feedback).toContain('Slow down');
      expect(result.feedback).toContain('focus on accuracy');
    });

    it('should generate poor feedback for low accuracy', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 40,
          accuracy: 45
        },
        mockHistory
      );

      expect(result.feedback).toContain('Accuracy is key');
    });

    it('should generate fair feedback with accuracy below minimum', () => {
      const lowAccuracyLesson = {
        ...mockLesson,
        minAccuracy: 90
      };

      const result = AdaptiveDifficultySystem.analyzePerformance(
        lowAccuracyLesson,
        {
          ...mockMetrics,
          WPM: 40,
          accuracy: 85
        },
        mockHistory
      );

      expect(result.feedback).toContain('Focus on accuracy');
      expect(result.feedback).toContain('90%. Current: 85%');
    });
  });

  describe('History Processing', () => {
    it('should filter relevant history correctly', () => {
      const historyWithInvalid = [
        ...mockHistory,
        {
          lessonId: 'invalid1',
          accuracy: 0, // Should be filtered out
          wpm: 0,
          errorRate: 0,
          timestamp: Date.now() - 21600000
        },
        {
          lessonId: 'invalid2',
          accuracy: 30, // Should be filtered out (too low)
          wpm: 10,
          errorRate: 20,
          timestamp: Date.now() - 10800000
        }
      ];

      // We can't directly test the private method, but we can test the overall behavior
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        mockMetrics,
        historyWithInvalid
      );

      // Should still work correctly with filtered history
      expect(result.nextLevel).toBeGreaterThan(0);
    });

    it('should handle empty history', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        mockMetrics,
        []
      );

      expect(result.performanceCategory).toBeDefined();
      expect(result.nextLevel).toBeGreaterThan(0);
    });
  });

  describe('Weighted Metrics Calculation', () => {
    it('should weight recent performance more heavily', () => {
      const historyWithTrend = [
        {
          lessonId: 'old1',
          accuracy: 70,
          wpm: 25,
          errorRate: 15,
          timestamp: Date.now() - 172800000 // 2 days ago
        },
        {
          lessonId: 'old2',
          accuracy: 75,
          wpm: 30,
          errorRate: 12,
          timestamp: Date.now() - 86400000 // 1 day ago
        },
        {
          lessonId: 'recent',
          accuracy: 90,
          wpm: 50,
          errorRate: 5,
          timestamp: Date.now() - 3600000 // 1 hour ago
        }
      ];

      const result = AdaptiveDifficultySystem.analyzePerformance(
        mockLesson,
        {
          ...mockMetrics,
          WPM: 55,
          accuracy: 92
        },
        historyWithTrend
      );

      // With improving trend, should recommend next level
      expect(result.nextLevel).toBeGreaterThanOrEqual(mockLesson.level);
    });
  });

  describe('Level Calculation', () => {
    it('should not go below level 1', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        {
          ...mockLesson,
          level: 1
        },
        {
          ...mockMetrics,
          WPM: 10,
          accuracy: 50,
          errorRate: 20
        },
        mockHistory
      );

      expect(result.nextLevel).toBe(1); // Should not go below 1
    });

    it('should handle excellent performance on high level', () => {
      const result = AdaptiveDifficultySystem.analyzePerformance(
        {
          ...mockLesson,
          level: 10
        },
        {
          ...mockMetrics,
          WPM: 80,
          accuracy: 98
        },
        mockHistory
      );

      expect(result.nextLevel).toBe(12); // Level 10 + 2 for excellent
    });
  });
});