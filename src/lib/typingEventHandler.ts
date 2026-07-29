import { shouldChangeState, MascotState } from '@/lib/mascotUtils';

export interface TypingMetrics {
  wpm: number;
  accuracy: number;
  errors: number;
  totalTyped: number;
  correctKeystrokes: number;
  incorrectKeystrokes: number;
  lessonProgress: number; // 0-1
  startTime: number;
  duration: number;
}

export interface KeypressEvent {
  key: string;
  isCorrect: boolean;
  timestamp: number;
}

export interface MascotManager {
  getCurrentState: () => MascotState;
  handleKeypress: (event: KeypressEvent, currentText: string, expectedText: string) => void;
  handleLessonComplete: (metrics: TypingMetrics) => void;
  handleError: () => void;
  reset: () => void;
  setInitialState: (state: MascotState) => void;
  getTypingMetrics: () => TypingMetrics;
}

export class AdvancedMascotManager implements MascotManager {
  private currentState: MascotState = 'idle';
  private keypressHistory: KeypressEvent[] = [];
  private errorCount = 0;
  private consecutiveErrors = 0;
  private lastKeypressTime = 0;
  private startTime = Date.now();
  private keypressCount = 0;
  private correctKeystrokes = 0;
  private incorrectKeystrokes = 0;
  private stateChangeCallback?: (newState: MascotState) => void;
  private metricsCallback?: (metrics: TypingMetrics) => void;

  constructor(
    stateChangeCallback?: (newState: MascotState) => void,
    metricsCallback?: (metrics: TypingMetrics) => void
  ) {
    this.stateChangeCallback = stateChangeCallback;
    this.metricsCallback = metricsCallback;
  }

  public getCurrentState(): MascotState {
    return this.currentState;
  }

  public getTypingMetrics(): TypingMetrics {
    const duration = (Date.now() - this.startTime) / 1000 / 60; // minutes
    const totalTyped = this.keypressCount;
    const correctRatio = totalTyped > 0 ? this.correctKeystrokes / totalTyped : 0;
    const accuracy = Math.round(correctRatio * 100);
    const wpm = Math.round((totalTyped / 5) / duration) || 0;

    return {
      wpm,
      accuracy,
      errors: this.errorCount,
      totalTyped,
      correctKeystrokes: this.correctKeystrokes,
      incorrectKeystrokes: this.incorrectKeystrokes,
      lessonProgress: 0, // Will be calculated based on text completion
      startTime: this.startTime,
      duration
    };
  }

  public handleKeypress(event: KeypressEvent, currentText: string, expectedText: string): void {
    this.keypressCount++;
    this.keypressHistory.push(event);

    if (event.isCorrect) {
      this.correctKeystrokes++;
      this.consecutiveErrors = 0;
    } else {
      this.incorrectKeystrokes++;
      this.errorCount++;
      this.consecutiveErrors++;
      this.handleError();
    }

    // Calculate lesson progress
    const progress = this.calculateProgress(currentText, expectedText);
    const metrics = this.getTypingMetrics();

    // Determine new state based on typing patterns
    const context = {
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      errors: this.errorCount,
      totalTyped: this.keypressCount,
      lessonProgress: progress,
      char: event.key
    };

    let eventType: any = 'keyPress';

    if (event.isCorrect) {
      eventType = 'keyPress';
    } else if (this.consecutiveErrors >= 2) {
      eventType = 'error';
    }

    // Check for thinking state (long pause)
    const timeSinceLast = event.timestamp - this.lastKeypressTime;
    if (timeSinceLast > 3000 && this.currentState !== 'thinking') {
      const stateChange = shouldChangeState(this.currentState, {
        type: 'keyPress',
        context
      });
      if (stateChange.shouldChange) {
        this.changeState(stateChange.newState);
      }
    }

    this.lastKeypressTime = event.timestamp;

    if (this.metricsCallback) {
      this.metricsCallback({...metrics, lessonProgress: progress});
    }

    // Trigger state change based on event
    const stateChange = shouldChangeState(this.currentState, {
      type: eventType,
      context
    });

    if (stateChange.shouldChange) {
      this.changeState(stateChange.newState);
    }

    // Handle speed-based encouragement
    if (metrics.wpm > 40 && metrics.accuracy > 85) {
      if (this.currentState !== 'celebration') {
        const stateChange = shouldChangeState(this.currentState, {
          type: 'speedIncrease',
          context
        });
        if (stateChange.shouldChange) {
          this.changeState(stateChange.newState);
        }
      }
    }
  }

  public handleLessonComplete(metrics: TypingMetrics): void {
    const context = {
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      errors: metrics.errors,
      totalTyped: metrics.totalTyped,
      lessonProgress: 1.0
    };

    const stateChange = shouldChangeState(this.currentState, {
      type: 'lessonComplete',
      context
    });

    if (stateChange.shouldChange) {
      this.changeState(stateChange.newState);
    }
  }

  public handleError(): void {
    const metrics = this.getTypingMetrics();
    const context = {
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      errors: this.errorCount,
      totalTyped: this.keypressCount,
      lessonProgress: 0
    };

    const stateChange = shouldChangeState(this.currentState, {
      type: 'error',
      context
    });

    if (stateChange.shouldChange) {
      this.changeState(stateChange.newState);
    }
  }

  public reset(): void {
    this.currentState = 'idle';
    this.keypressHistory = [];
    this.errorCount = 0;
    this.consecutiveErrors = 0;
    this.keypressCount = 0;
    this.correctKeystrokes = 0;
    this.incorrectKeystrokes = 0;
    this.startTime = Date.now();
    this.lastKeypressTime = 0;
  }

  public setInitialState(state: MascotState): void {
    this.currentState = state;
  }

  private calculateProgress(currentText: string, expectedText: string): number {
    if (!expectedText) return 0;
    return Math.min(currentText.length / expectedText.length, 1);
  }

  private changeState(newState: MascotState): void {
    if (this.currentState !== newState) {
      this.currentState = newState;
      if (this.stateChangeCallback) {
        this.stateChangeCallback(newState);
      }
    }
  }
}

// Simple wrapper for the advanced system
export const createMascotManager = (
  onStateChange?: (newState: MascotState) => void,
  onMetricsUpdate?: (metrics: TypingMetrics) => void
): MascotManager => {
  return new AdvancedMascotManager(onStateChange, onMetricsUpdate);
};