import {
  filterSessionsByDateRange,
  calculateDailyMetrics,
  calculateRollingAverage,
  calculateKeyErrorData,
  getDefaultDateRange,
  dateRanges,
  formatDate,
  calculateStatsSummary
} from '../../lib/analytics';
import { Session } from '../../types/data';

describe('Analytics System', () => {
  const mockSessions: Session[] = [
    {
      user: 'test-user',
      lessonId: 'lesson1',
      date: '2023-01-01T10:00:00Z',
      WPM: 30,
      CPM: 150,
      errors: 5,
      accuracy: 90
    },
    {
      user: 'test-user',
      lessonId: 'lesson2',
      date: '2023-01-01T11:00:00Z',
      WPM: 35,
      CPM: 175,
      errors: 3,
      accuracy: 94
    },
    {
      user: 'test-user',
      lessonId: 'lesson3',
      date: '2023-01-02T10:00:00Z',
      WPM: 40,
      CPM: 200,
      errors: 2,
      accuracy: 96
    },
    {
      user: 'test-user',
      lessonId: 'lesson4',
      date: '2023-01-03T10:00:00Z',
      WPM: 45,
      CPM: 225,
      errors: 1,
      accuracy: 98
    },
    {
      user: 'other-user',
      lessonId: 'lesson1',
      date: '2023-01-01T10:00:00Z',
      WPM: 25,
      CPM: 125,
      errors: 8,
      accuracy: 84
    }
  ];

  describe('Session Filtering', () => {
    it('should filter sessions by date range', () => {
      const dateRange = {
        start: new Date('2023-01-01T00:00:00Z'),
        end: new Date('2023-01-02T23:59:59Z')
      };

      const filtered = filterSessionsByDateRange(mockSessions, dateRange);

      // Should include sessions from 2023-01-01 and 2023-01-02
      expect(filtered).toHaveLength(4);
      expect(filtered.every(s =>
        new Date(s.date) >= dateRange.start && new Date(s.date) <= dateRange.end
      )).toBe(true);
    });

    it('should filter sessions by user', () => {
      const dateRange = {
        start: new Date('2023-01-01T00:00:00Z'),
        end: new Date('2023-01-03T23:59:59Z')
      };

      const filtered = filterSessionsByDateRange(mockSessions, dateRange, 'test-user');

      // Should only include sessions for test-user
      expect(filtered).toHaveLength(4);
      expect(filtered.every(s => s.user === 'test-user')).toBe(true);
    });

    it('should handle empty date range', () => {
      const dateRange = {
        start: new Date('2023-01-05T00:00:00Z'),
        end: new Date('2023-01-06T23:59:59Z')
      };

      const filtered = filterSessionsByDateRange(mockSessions, dateRange);

      expect(filtered).toHaveLength(0);
    });
  });

  describe('Daily Metrics Calculation', () => {
    it('should calculate daily metrics correctly', () => {
      const userSessions = mockSessions.filter(s => s.user === 'test-user');
      const dailyMetrics = calculateDailyMetrics(userSessions);

      expect(dailyMetrics).toHaveLength(3); // 3 different dates

      // Check first day (2023-01-01)
      const day1 = dailyMetrics.find(d => d.date === '2023-01-01');
      expect(day1).toBeDefined();
      expect(day1?.sessionCount).toBe(2);
      expect(day1?.WPM).toBe(33); // (30 + 35) / 2 = 32.5 ≈ 33
      expect(day1?.CPM).toBe(163); // (150 + 175) / 2 = 162.5 ≈ 163
      expect(day1?.accuracy).toBe(92); // (90 + 94) / 2 = 92

      // Check second day (2023-01-02)
      const day2 = dailyMetrics.find(d => d.date === '2023-01-02');
      expect(day2).toBeDefined();
      expect(day2?.sessionCount).toBe(1);
      expect(day2?.WPM).toBe(40);
      expect(day2?.CPM).toBe(200);
      expect(day2?.accuracy).toBe(96);

      // Check that results are sorted by date
      const dates = dailyMetrics.map(d => d.date);
      expect(dates).toEqual(['2023-01-01', '2023-01-02', '2023-01-03']);
    });

    it('should handle empty sessions', () => {
      const dailyMetrics = calculateDailyMetrics([]);
      expect(dailyMetrics).toHaveLength(0);
    });

    it('should handle single session', () => {
      const singleSession = [mockSessions[0]];
      const dailyMetrics = calculateDailyMetrics(singleSession);

      expect(dailyMetrics).toHaveLength(1);
      expect(dailyMetrics[0].sessionCount).toBe(1);
      expect(dailyMetrics[0].WPM).toBe(30);
      expect(dailyMetrics[0].accuracy).toBe(90);
    });
  });

  describe('Rolling Average Calculation', () => {
    it('should calculate 7-day rolling average', () => {
      const userSessions = mockSessions.filter(s => s.user === 'test-user');
      const dailyMetrics = calculateDailyMetrics(userSessions);
      const rollingAverage = calculateRollingAverage(dailyMetrics, 2); // 2-day window for testing

      expect(rollingAverage).toHaveLength(3);

      // First day has only itself
      expect(rollingAverage[0].WPM).toBe(33);
      expect(rollingAverage[0].sessionCount).toBe(2);

      // Second day averages with first
      expect(rollingAverage[1].WPM).toBe(37); // (33 + 40) / 2 = 36.5 ≈ 37

      // Third day averages with second (2-day window)
      expect(rollingAverage[2].WPM).toBe(43); // (40 + 45) / 2 = 42.5 ≈ 43
    });

    it('should handle window larger than data size', () => {
      const userSessions = [mockSessions[0]]; // Single session
      const dailyMetrics = calculateDailyMetrics(userSessions);
      const rollingAverage = calculateRollingAverage(dailyMetrics, 5); // 5-day window

      expect(rollingAverage).toHaveLength(1);
      expect(rollingAverage[0].WPM).toBe(30); // Just the single value
    });

    it('should calculate metrics correctly for rolling average', () => {
      const userSessions = mockSessions.filter(s => s.user === 'test-user');
      const dailyMetrics = calculateDailyMetrics(userSessions);
      const rollingAverage = calculateRollingAverage(dailyMetrics, 2);

      // Check that all metrics are calculated
      rollingAverage.forEach(day => {
        expect(day).toHaveProperty('date');
        expect(day).toHaveProperty('WPM');
        expect(day).toHaveProperty('CPM');
        expect(day).toHaveProperty('accuracy');
        expect(day).toHaveProperty('errors');
        expect(day).toHaveProperty('sessionCount');
      });
    });
  });

  describe('Key Error Data Calculation', () => {
    it('should calculate key error data', () => {
      const keyErrorData = calculateKeyErrorData(mockSessions);

      expect(keyErrorData).toHaveLength(8); // 8 common keys

      keyErrorData.forEach(keyData => {
        expect(keyData).toHaveProperty('key');
        expect(keyData).toHaveProperty('total');
        expect(keyData).toHaveProperty('errors');
        expect(keyData).toHaveProperty('errorRate');
        expect(typeof keyData.total).toBe('number');
        expect(typeof keyData.errors).toBe('number');
        expect(typeof keyData.errorRate).toBe('number');
      });
    });

    it('should generate realistic error distributions', () => {
      const keyErrorData = calculateKeyErrorData(mockSessions);

      // All error rates should be between 0 and 100
      keyErrorData.forEach(keyData => {
        expect(keyData.errorRate).toBeGreaterThanOrEqual(0);
        expect(keyData.errorRate).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Date Range Utilities', () => {
    it('should provide default date range', () => {
      const defaultRange = getDefaultDateRange();

      expect(defaultRange.start).toBeInstanceOf(Date);
      expect(defaultRange.end).toBeInstanceOf(Date);
      expect(defaultRange.start.getTime()).toBeLessThan(defaultRange.end.getTime());

      // Should be approximately 30 days apart
      const diffTime = Math.abs(defaultRange.end.getTime() - defaultRange.start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      expect(diffDays).toBeCloseTo(30, -1); // Within 10 days of 30
    });

    it('should provide predefined date ranges', () => {
      const now = new Date();

      // Week range
      const weekRange = dateRanges.week();
      expect(weekRange.start).toBeInstanceOf(Date);
      expect(weekRange.end).toBeInstanceOf(Date);

      // Month range
      const monthRange = dateRanges.month();
      expect(monthRange.start).toBeInstanceOf(Date);
      expect(monthRange.end).toBeInstanceOf(Date);

      // Quarter range
      const quarterRange = dateRanges.quarter();
      expect(quarterRange.start).toBeInstanceOf(Date);
      expect(quarterRange.end).toBeInstanceOf(Date);

      // All time range
      const allRange = dateRanges.all();
      expect(allRange.start).toBeInstanceOf(Date);
      expect(allRange.end).toBeInstanceOf(Date);
    });
  });

  describe('Date Formatting', () => {
    it('should format dates correctly', () => {
      const date = '2023-01-15T10:00:00Z';
      const formatted = formatDate(date);

      // Should be in format like "Jan 15"
      expect(formatted).toMatch(/^[A-Za-z]{3} \d{1,2}$/);
    });

    it('should handle Date objects', () => {
      const date = new Date('2023-01-15T10:00:00Z');
      const formatted = formatDate(date);

      expect(formatted).toMatch(/^[A-Za-z]{3} \d{1,2}$/);
    });
  });

  describe('Stats Summary Calculation', () => {
    it('should calculate comprehensive stats summary', () => {
      const userSessions = mockSessions.filter(s => s.user === 'test-user');
      const summary = calculateStatsSummary(userSessions);

      expect(summary.totalSessions).toBe(4);
      expect(summary.averageWPM).toBe(38); // (30 + 35 + 40 + 45) / 4 = 37.5 ≈ 38
      expect(summary.averageAccuracy).toBe(92); // (90 + 94 + 96 + 98) / 4 = 94.5 ≈ 94.5
      expect(summary.bestWPM).toBe(45);
      expect(summary.bestAccuracy).toBe(98);
    });

    it('should handle empty sessions', () => {
      const summary = calculateStatsSummary([]);

      expect(summary.totalSessions).toBe(0);
      expect(summary.averageWPM).toBe(0);
      expect(summary.averageAccuracy).toBe(0);
      expect(summary.bestWPM).toBe(0);
      expect(summary.bestAccuracy).toBe(0);
    });

    it('should handle single session', () => {
      const singleSession = [mockSessions[0]];
      const summary = calculateStatsSummary(singleSession);

      expect(summary.totalSessions).toBe(1);
      expect(summary.averageWPM).toBe(30);
      expect(summary.averageAccuracy).toBe(90);
      expect(summary.bestWPM).toBe(30);
      expect(summary.bestAccuracy).toBe(90);
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid dates gracefully', () => {
      const invalidSessions = [
        ...mockSessions,
        {
          user: 'test-user',
          lessonId: 'invalid-date',
          date: 'invalid-date', // Invalid date
          WPM: 30,
          CPM: 150,
          errors: 5,
          accuracy: 90
        } as any
      ];

      // Should not throw errors
      expect(() => {
        const dailyMetrics = calculateDailyMetrics(invalidSessions.filter(s => s.user === 'test-user'));
        expect(dailyMetrics).toBeDefined();
      }).not.toThrow();
    });

    it('should handle sessions with zero values', () => {
      const zeroSessions = [
        {
          user: 'test-user',
          lessonId: 'zero-test',
          date: '2023-01-05T10:00:00Z',
          WPM: 0,
          CPM: 0,
          errors: 0,
          accuracy: 0
        }
      ];

      const summary = calculateStatsSummary(zeroSessions);
      expect(summary.averageWPM).toBe(0);
      expect(summary.averageAccuracy).toBe(0);
    });
  });
});