import { Session } from '../types/data';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label: string;
}

export interface ErrorHeatmapData {
  key: string;
  frequency: number;
  errorRate: number;
}

export interface PerformanceMetrics {
  date: string;
  WPM: number;
  CPM: number;
  accuracy: number;
  errors: number;
  sessionCount: number;
}

export interface KeyErrorData {
  key: string;
  total: number;
  errors: number;
  errorRate: number;
}

/**
 * Filter sessions by date range and user
 */
export function filterSessionsByDateRange(
  sessions: Session[],
  dateRange: DateRange,
  user?: string
): Session[] {
  return sessions.filter(session => {
    const sessionDate = new Date(session.date);
    const isInDateRange = sessionDate >= dateRange.start && sessionDate <= dateRange.end;
    const isUserMatch = !user || session.user === user;

    return isInDateRange && isUserMatch;
  });
}

/**
 * Calculate daily performance metrics
 */
export function calculateDailyMetrics(sessions: Session[]): PerformanceMetrics[] {
  const dailyMap = new Map<string, PerformanceMetrics>();

  sessions.forEach(session => {
    const date = new Date(session.date).toISOString().split('T')[0];

    if (!dailyMap.has(date)) {
      dailyMap.set(date, {
        date,
        WPM: 0,
        CPM: 0,
        accuracy: 0,
        errors: 0,
        sessionCount: 0
      });
    }

    const day = dailyMap.get(date)!;
    day.WPM += session.WPM;
    day.CPM += session.CPM;
    day.accuracy += session.accuracy;
    day.errors += session.errors;
    day.sessionCount += 1;
  });

  return Array.from(dailyMap.values())
    .map(day => ({
      ...day,
      WPM: Math.round(day.WPM / day.sessionCount),
      CPM: Math.round(day.CPM / day.sessionCount),
      accuracy: Math.round((day.accuracy / day.sessionCount) * 100) / 100,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Calculate rolling averages for trends
 */
export function calculateRollingAverage(data: PerformanceMetrics[], windowSize: number = 7): PerformanceMetrics[] {
  const result: PerformanceMetrics[] = [];

  for (let i = 0; i < data.length; i++) {
    const windowStart = Math.max(0, i - windowSize + 1);
    const window = data.slice(windowStart, i + 1);

    const avg = {
      date: data[i].date,
      WPM: Math.round(window.reduce((sum, d) => sum + d.WPM, 0) / window.length),
      CPM: Math.round(window.reduce((sum, d) => sum + d.CPM, 0) / window.length),
      accuracy: Math.round((window.reduce((sum, d) => sum + d.accuracy, 0) / window.length) * 100) / 100,
      errors: Math.round(window.reduce((sum, d) => sum + d.errors, 0) / window.length),
      sessionCount: window.reduce((sum, d) => sum + d.sessionCount, 0)
    };

    result.push(avg);
  }

  return result;
}

/**
 * Calculate key-based error rates (stub for now - needs actual typed character data)
 */
export function calculateKeyErrorData(sessions: Session[]): KeyErrorData[] {
  // TODO: This will need to be updated once we have actual typed character data
  // For now, we'll create sample data based on common typing mistakes
  const commonKeys = ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'];
  const errorDistribution = {
    a: 0.15, s: 0.12, d: 0.18, f: 0.22, j: 0.19, k: 0.14, l: 0.16, ';': 0.25
  };

  return commonKeys.map(key => ({
    key,
    total: Math.floor(Math.random() * 1000) + 500,
    errors: Math.floor((errorDistribution[key as keyof typeof errorDistribution] || 0.1) * (Math.random() * 1000 + 500)),
    errorRate: (errorDistribution[key as keyof typeof errorDistribution] || 0.1) * 100
  }));
}

/**
 * Get default date range (last 30 days)
 */
export function getDefaultDateRange(): DateRange {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);

  return { start, end };
}

/**
 * Get date ranges for different periods
 */
export const dateRanges = {
  'week': (): DateRange => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    return { start, end };
  },
  'month': (): DateRange => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 1);
    return { start, end };
  },
  'quarter': (): DateRange => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 3);
    return { start, end };
  },
  'all': (): DateRange => {
    const end = new Date();
    const start = new Date();
    start.setFullYear(start.getFullYear() - 10);
    return { start, end };
  }
};

/**
 * Format date for display
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Calculate total statistics summary
 */
export function calculateStatsSummary(sessions: Session[]) {
  if (sessions.length === 0) {
    return {
      totalSessions: 0,
      averageWPM: 0,
      averageAccuracy: 0,
      totalTimeSpent: 0,
      bestWPM: 0,
      bestAccuracy: 0
    };
  }

  const totalWPM = sessions.reduce((sum, s) => sum + s.WPM, 0);
  const totalAccuracy = sessions.reduce((sum, s) => sum + s.accuracy, 0);

  return {
    totalSessions: sessions.length,
    averageWPM: Math.round(totalWPM / sessions.length),
    averageAccuracy: Math.round((totalAccuracy / sessions.length) * 100) / 100,
    totalTimeSpent: 0, // TODO: Calculate from actual session duration
    bestWPM: Math.max(...sessions.map(s => s.WPM)),
    bestAccuracy: Math.max(...sessions.map(s => s.accuracy))
  };
}