import { Lesson } from '@/types/lesson';
import { TypingMetrics } from '@/types/typing';

export interface DifficultyAdjustment {
  nextLevel: number;
  recommendedLessons: string[];
  performanceCategory: 'poor' | 'fair' | 'good' | 'excellent';
  feedback: string;
}

export interface PerformanceHistory {
  lessonId: string;
  accuracy: number;
  wpm: number;
  errorRate: number;
  timestamp: number;
}

export class AdaptiveDifficultySystem {
  private static readonly ACCURACY_THRESHOLDS = {
    poor: 60,
    fair: 75,
    good: 85,
    excellent: 95,
  };

  private static readonly WPM_THRESHOLDS = {
    poor: 20,
    fair: 30,
    good: 40,
    excellent: 50,
  };

  private static readonly REQUIRED_LESSONS = 3; // Number of lessons to consider for trend

  /**
   * Analyze recent performance and provide difficulty adjustment recommendations
   */
  static analyzePerformance(
    currentLesson: Lesson,
    metrics: TypingMetrics,
    history: PerformanceHistory[]
  ): DifficultyAdjustment {
    const relevantHistory = this.getRelevantHistory(history, currentLesson.level);
    const current = {
      lessonId: currentLesson.id,
      accuracy: metrics.accuracy,
      wpm: metrics.WPM,
      errorRate: metrics.errorRate,
      timestamp: Date.now(),
    };

    // Weight recent performance more heavily
    const recentHistory = [...relevantHistory, current];
    const weightedMetrics = this.calculateWeightedMetrics(recentHistory);

    const category = this.categorizePerformance(
      weightedMetrics.accuracy,
      weightedMetrics.wpm,
      weightedMetrics.errorRate
    );

    const nextLevel = this.calculateNextLevel(currentLesson.level, category);
    const recommendedLessons = this.getRecommendedLessons(nextLevel, weightedMetrics);

    return {
      nextLevel,
      recommendedLessons,
      performanceCategory: category,
      feedback: this.generateFeedback(category, weightedMetrics, currentLesson),
    };
  }

  /**
   * Get relevant performance history for the given level
   */
  private static getRelevantHistory(
    history: PerformanceHistory[],
    currentLevel: number
  ): PerformanceHistory[] {
    return history
      .filter(h => Math.abs(h.accuracy) > 0) // Filter out incomplete attempts
      .slice(-this.REQUIRED_LESSONS) // Get recent lessons
      .filter(h => h.accuracy >= 50); // Filter out obvious invalid attempts
  }

  /**
   * Calculate weighted metrics from history (more recent = more weight)
   */
  private static calculateWeightedMetrics(
    history: PerformanceHistory[]
  ): { accuracy: number; wpm: number; errorRate: number } {
    if (history.length === 0) {
      return { accuracy: 0, wpm: 0, errorRate: 0 };
    }

    let totalWeight = 0;
    let weightedAccuracy = 0;
    let weightedWPM = 0;
    let weightedErrorRate = 0;

    history.forEach((item, index) => {
      const weight = index + 1; // More recent items have higher weight
      totalWeight += weight;
      weightedAccuracy += item.accuracy * weight;
      weightedWPM += item.wpm * weight;
      weightedErrorRate += item.errorRate * weight;
    });

    return {
      accuracy: weightedAccuracy / totalWeight,
      wpm: weightedWPM / totalWeight,
      errorRate: weightedErrorRate / totalWeight,
    };
  }

  /**
   * Categorize performance based on accuracy, WPM, and error rate
   */
  private static categorizePerformance(
    accuracy: number,
    wpm: number,
    errorRate: number
  ): 'poor' | 'fair' | 'good' | 'excellent' {
    const accuracyScore = this.getAccuracyScore(accuracy);
    const wpmScore = this.getWPMScore(wpm);
    const errorScore = this.getErrorScore(errorRate);

    const overallScore = (accuracyScore * 0.5 + wpmScore * 0.3 + errorScore * 0.2);

    if (overallScore >= 4) return 'excellent';
    if (overallScore >= 3) return 'good';
    if (overallScore >= 2) return 'fair';
    return 'poor';
  }

  private static getAccuracyScore(accuracy: number): number {
    if (accuracy >= this.ACCURACY_THRESHOLDS.excellent) return 5;
    if (accuracy >= this.ACCURACY_THRESHOLDS.good) return 4;
    if (accuracy >= this.ACCURACY_THRESHOLDS.fair) return 3;
    if (accuracy >= this.ACCURACY_THRESHOLDS.poor) return 2;
    return 1;
  }

  private static getWPMScore(wpm: number): number {
    if (wpm >= this.WPM_THRESHOLDS.excellent) return 5;
    if (wpm >= this.WPM_THRESHOLDS.good) return 4;
    if (wpm >= this.WPM_THRESHOLDS.fair) return 3;
    if (wpm >= this.WPM_THRESHOLDS.poor) return 2;
    return 1;
  }

  private static getErrorScore(errorRate: number): number {
    // Lower is better for error rate
    if (errorRate <= 1) return 5;
    if (errorRate <= 3) return 4;
    if (errorRate <= 5) return 3;
    if (errorRate <= 8) return 2;
    return 1;
  }

  /**
   * Calculate next level based on performance category
   */
  private static calculateNextLevel(
    currentLevel: number,
    category: 'poor' | 'fair' | 'good' | 'excellent'
  ): number {
    const adjustments = {
      excellent: 2, // Skip a level
      good: 1,      // Next level
      fair: 0,      // Repeat current level
      poor: -1,     // Go back a level
    };

    return Math.max(1, currentLevel + adjustments[category]);
  }

  /**
   * Get recommended lessons based on performance
   */
  private static getRecommendedLessons(
    nextLevel: number,
    metrics: { accuracy: number; wpm: number; errorRate: number }
  ): string[] {
    // This would typically fetch from lesson API
    // For now, return placeholder lesson IDs
    const potentialLessons = [
      `lesson${nextLevel}_basic`,
      `lesson${nextLevel}_practice`,
      `lesson${nextLevel}_advanced`,
    ];

    return potentialLessons;
  }

  /**
   * Generate contextual feedback for the user
   */
  private static generateFeedback(
    category: 'poor' | 'fair' | 'good' | 'excellent',
    metrics: { accuracy: number; wpm: number; errorRate: number },
    currentLesson: Lesson
  ): string {
    switch (category) {
      case 'excellent':
        return `Excellent work! ${Math.round(metrics.accuracy)}% accuracy at ${Math.round(metrics.wpm)} WPM. You're ready for the next challenge!`;

      case 'good':
        return `Good progress! ${Math.round(metrics.accuracy)}% accuracy, ${Math.round(metrics.wpm)} WPM. Moving to the next level.`;

      case 'fair':
        if (metrics.accuracy < currentLesson.minAccuracy) {
          return `Focus on accuracy - you need ${currentLesson.minAccuracy}%. Current: ${Math.round(metrics.accuracy)}%. Practice makes perfect!`;
        }
        return `You're at the right level. Keep practicing to improve your speed and accuracy!`;

      case 'poor':
        if (metrics.wpm < 20) {
          return `Slow down and focus on accuracy. Take your time with each keystroke!`;
        }
        if (metrics.accuracy < 50) {
          return `Accuracy is key. Pay close attention to each character. Are you using the correct fingers?`;
        }
        return `Let's step back a level to build stronger fundamentals.`;

      default:
        return 'Keep practicing - every session makes you better!';
    }
  }
}