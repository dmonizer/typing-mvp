import { TypingMetrics } from '../../types/typing';

// Helper function to calculate typing metrics (this would normally be in a separate file)
function calculateTypingMetrics(
  typedChars: { char: string; timestamp: number; isCorrect: boolean; expected: string }[],
  startTime: number,
  endTime: number
): TypingMetrics {
  const totalChars = typedChars.length;
  const correctChars = typedChars.filter(c => c.isCorrect).length;
  const errors = totalChars - correctChars;

  const timeElapsed = (endTime - startTime) / 1000; // Convert to seconds
  const minutes = timeElapsed / 60;

  // Calculate WPM: (characters / 5) / minutes
  // Calculate CPM: characters / minutes
  const WPM = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
  const CPM = minutes > 0 ? Math.round(correctChars / minutes) : 0;

  const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 10000) / 100 : 100;
  const errorRate = minutes > 0 ? Math.round((errors / minutes) * 100) / 100 : 0;

  return {
    WPM,
    CPM,
    errors,
    accuracy,
    errorRate,
    totalChars,
    timeElapsed,
    completed: false,
    passed: false
  };
}

describe('Typing Metrics Calculation', () => {
  describe('WPM and CPM Calculations', () => {
    it('should calculate correct WPM and CPM for perfect typing', () => {
      const startTime = Date.now();
      const endTime = startTime + 60000; // 1 minute later

      const typedChars = [
        { char: 'h', timestamp: startTime + 100, isCorrect: true, expected: 'h' },
        { char: 'e', timestamp: startTime + 200, isCorrect: true, expected: 'e' },
        { char: 'l', timestamp: startTime + 300, isCorrect: true, expected: 'l' },
        { char: 'l', timestamp: startTime + 400, isCorrect: true, expected: 'l' },
        { char: 'o', timestamp: startTime + 500, isCorrect: true, expected: 'o' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      // 5 correct chars = 1 word (5/5) in 1 minute = 1 WPM
      expect(metrics.WPM).toBe(1);
      // 5 correct chars in 1 minute = 5 CPM
      expect(metrics.CPM).toBe(5);
      expect(metrics.totalChars).toBe(5);
      expect(metrics.errors).toBe(0);
      expect(metrics.accuracy).toBe(100);
    });

    it('should calculate correct WPM and CPM for imperfect typing', () => {
      const startTime = Date.now();
      const endTime = startTime + 30000; // 30 seconds later

      const typedChars = [
        { char: 'h', timestamp: startTime + 100, isCorrect: true, expected: 'h' },
        { char: 'e', timestamp: startTime + 200, isCorrect: true, expected: 'e' },
        { char: 'x', timestamp: startTime + 300, isCorrect: false, expected: 'l' },
        { char: 'l', timestamp: startTime + 400, isCorrect: true, expected: 'l' },
        { char: 'o', timestamp: startTime + 500, isCorrect: true, expected: 'o' },
        { char: 'o', timestamp: startTime + 600, isCorrect: false, expected: ' ' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      // 4 correct chars = 0.8 words in 0.5 minutes = 1.6 WPM ≈ 2 WPM (rounded)
      expect(metrics.WPM).toBe(2);
      // 4 correct chars in 0.5 minutes = 8 CPM
      expect(metrics.CPM).toBe(8);
      expect(metrics.totalChars).toBe(6);
      expect(metrics.errors).toBe(2);
      expect(metrics.accuracy).toBe(66.67); // 4/6 * 100
    });

    it('should handle zero time elapsed', () => {
      const startTime = Date.now();
      const endTime = startTime; // Same time

      const typedChars = [
        { char: 'h', timestamp: startTime, isCorrect: true, expected: 'h' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.WPM).toBe(0);
      expect(metrics.CPM).toBe(0);
      expect(metrics.timeElapsed).toBe(0);
    });

    it('should handle empty character array', () => {
      const startTime = Date.now();
      const endTime = startTime + 60000;

      const typedChars: any[] = [];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.WPM).toBe(0);
      expect(metrics.CPM).toBe(0);
      expect(metrics.totalChars).toBe(0);
      expect(metrics.errors).toBe(0);
      expect(metrics.accuracy).toBe(100); // Perfect accuracy when no chars typed
    });
  });

  describe('Accuracy and Error Rate Calculations', () => {
    it('should calculate accuracy correctly with mixed results', () => {
      const startTime = Date.now();
      const endTime = startTime + 60000;

      const typedChars = [
        { char: 'a', timestamp: startTime + 100, isCorrect: true, expected: 'a' },
        { char: 'b', timestamp: startTime + 200, isCorrect: false, expected: 'c' },
        { char: 'c', timestamp: startTime + 300, isCorrect: true, expected: 'c' },
        { char: 'd', timestamp: startTime + 400, isCorrect: true, expected: 'd' },
        { char: 'e', timestamp: startTime + 500, isCorrect: false, expected: 'f' },
        { char: 'f', timestamp: startTime + 600, isCorrect: true, expected: 'f' },
        { char: 'g', timestamp: startTime + 700, isCorrect: true, expected: 'g' },
        { char: 'h', timestamp: startTime + 800, isCorrect: false, expected: 'i' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      // 5 correct out of 8 = 62.5% accuracy
      expect(metrics.accuracy).toBe(62.5);
      expect(metrics.errors).toBe(3);
      // 3 errors in 1 minute = 3 errors per minute
      expect(metrics.errorRate).toBe(3);
    });

    it('should calculate 100% accuracy for perfect typing', () => {
      const startTime = Date.now();
      const endTime = startTime + 60000;

      const typedChars = [
        { char: 'h', timestamp: startTime + 100, isCorrect: true, expected: 'h' },
        { char: 'e', timestamp: startTime + 200, isCorrect: true, expected: 'e' },
        { char: 'l', timestamp: startTime + 300, isCorrect: true, expected: 'l' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.accuracy).toBe(100);
      expect(metrics.errors).toBe(0);
      expect(metrics.errorRate).toBe(0);
    });
  });

  describe('Time-based Calculations', () => {
    it('should calculate time elapsed correctly', () => {
      const startTime = Date.now();
      const endTime = startTime + 90000; // 90 seconds later

      const typedChars = [
        { char: 't', timestamp: startTime + 1000, isCorrect: true, expected: 't' },
        { char: 'e', timestamp: startTime + 2000, isCorrect: true, expected: 'e' },
        { char: 's', timestamp: startTime + 3000, isCorrect: true, expected: 's' },
        { char: 't', timestamp: startTime + 4000, isCorrect: true, expected: 't' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.timeElapsed).toBe(90); // 90 seconds
      // 4 correct chars = 0.8 words in 1.5 minutes = 0.53 WPM ≈ 1 WPM
      expect(metrics.WPM).toBe(1);
      // 4 correct chars in 1.5 minutes = 2.67 CPM ≈ 3 CPM
      expect(metrics.CPM).toBe(3);
    });

    it('should calculate metrics for very short time periods', () => {
      const startTime = Date.now();
      const endTime = startTime + 5000; // 5 seconds

      const typedChars = [
        { char: 'q', timestamp: startTime + 1000, isCorrect: true, expected: 'q' },
        { char: 'u', timestamp: startTime + 2000, isCorrect: true, expected: 'u' },
        { char: 'i', timestamp: startTime + 3000, isCorrect: true, expected: 'i' },
        { char: 'c', timestamp: startTime + 4000, isCorrect: true, expected: 'c' },
        { char: 'k', timestamp: startTime + 5000, isCorrect: true, expected: 'k' }
      ];

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.timeElapsed).toBe(5); // 5 seconds
      // 5 correct chars = 1 word in 5/60 = 0.083 minutes = 12 WPM
      expect(metrics.WPM).toBe(12);
      // 5 correct chars in 0.083 minutes = 60 CPM
      expect(metrics.CPM).toBe(60);
    });
  });

  describe('Edge Cases', () => {
    it('should handle all incorrect characters', () => {
      const startTime = Date.now();
      const endTime = startTime + 60000;

      const typedChars = [
        { char: 'x', timestamp: startTime + 100, isCorrect: false, expected: 'a' },
        { char: 'y', timestamp: startTime + 200, isCorrect: false, expected: 'b' },
        { char: 'z', timestamp: startTime + 300, isCorrect: false, expected: 'c' }
      ];
      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.WPM).toBe(0); // 0 correct chars = 0 words
      expect(metrics.CPM).toBe(0); // 0 correct chars = 0 CPM
      expect(metrics.accuracy).toBe(0); // 0/3 = 0%
      expect(metrics.errors).toBe(3);
      expect(metrics.errorRate).toBe(3); // 3 errors in 1 minute
    });

    it('should handle large number of characters', () => {
      const startTime = Date.now();
      const endTime = startTime + 120000; // 2 minutes

      // Create 100 characters, 90 correct, 10 incorrect
      const typedChars = Array.from({ length: 100 }, (_, i) => ({
        char: String.fromCharCode(97 + (i % 26)), // a-z cycling
        timestamp: startTime + i * 1000,
        isCorrect: i % 10 !== 0, // Every 10th character is incorrect
        expected: String.fromCharCode(97 + (i % 26))
      }));

      const metrics = calculateTypingMetrics(typedChars, startTime, endTime);

      expect(metrics.totalChars).toBe(100);
      expect(metrics.errors).toBe(10);
      expect(metrics.accuracy).toBe(90); // 90/100 = 90%
      // 90 correct chars = 18 words in 2 minutes = 9 WPM
      expect(metrics.WPM).toBe(9);
      // 90 correct chars in 2 minutes = 45 CPM
      expect(metrics.CPM).toBe(45);
      expect(metrics.errorRate).toBe(5); // 10 errors in 2 minutes = 5 errors per minute
    });
  });
});