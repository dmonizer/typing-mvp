import { useState, useEffect, useRef, useCallback } from 'react';
import { Lesson } from '@/types/lesson';
import { TypingMetrics, TypedChar, TypingSession } from '@/types/typing';

interface TypingSessionConfig {
  lesson: Lesson;
  onComplete?: (metrics: TypingMetrics) => void;
}

interface TypingState {
  currentIndex: number;
  totalErrors: number;
  currentErrors: number;
  startTime: number | null;
  typedChars: TypedChar[];
  isCompleted: boolean;
  isPaused: boolean;
  sessionDuration: number;
}

interface TypingActions {
  handleKeyPress: (key: string) => void;
  reset: () => void;
  pause: () => void;
  resume: () => void;
}

interface TypingSessionReturn {
  state: TypingState & {
    lessonText: string;
    currentMetrics: TypingMetrics;
    lessonPassed: boolean;
    errorPositions: Set<number>;
  };
  actions: TypingActions;
  focusInput: () => void;
  inputRef: React.RefObject<HTMLInputElement>;
}

export const useTypingSession = (config: TypingSessionConfig): TypingSessionReturn => {
  const { lesson, onComplete } = config;
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<TypingState>({
    currentIndex: 0,
    totalErrors: 0,
    currentErrors: 0,
    startTime: null,
    typedChars: [],
    isCompleted: false,
    isPaused: false,
    sessionDuration: 0,
  });

  const lessonText = lesson.text;

  // Calculate real-time metrics
  const calculateMetrics = useCallback((): TypingMetrics => {
    const { startTime, currentIndex, totalErrors, typedChars } = state;

    if (!startTime || typedChars.length === 0) {
      return {
        WPM: 0,
        CPM: 0,
        errors: 0,
        accuracy: 100,
        errorRate: 0,
        totalChars: 0,
        timeElapsed: 0,
        completed: false,
        passed: false,
      };
    }

    const currentTime = Date.now();
    const timeElapsedMs = currentTime - startTime;
    const timeElapsed = Math.max(timeElapsedMs / 1000, 1); // Ensure at least 1 second to avoid division by zero

    const correctChars = typedChars.filter(char => char.isCorrect).length;
    const totalChars = typedChars.length;

    // Standard WPM calculation: (characters / 5) / minutes
    const wpm = Math.round((correctChars / 5) / (timeElapsed / 60));
    const cpm = Math.round(correctChars / (timeElapsed / 60));
    const accuracy = Math.round((correctChars / Math.max(totalChars, 1)) * 100);
    const errorRate = Math.round((totalErrors / (timeElapsed / 60)) * 100) / 100;

    const passed = accuracy >= lesson.minAccuracy;

    return {
      WPM: wpm,
      CPM: cpm,
      errors: totalErrors,
      accuracy,
      errorRate,
      totalChars: totalChars,
      timeElapsed: Math.round(timeElapsed),
      completed: false,
      passed,
    };
  }, [state, lesson.minAccuracy]);

  const currentMetrics = calculateMetrics();

  // Update session duration
  useEffect(() => {
    if (!state.startTime || state.isPaused || state.isCompleted) {
      return;
    }

    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        sessionDuration: Date.now() - prev.startTime!
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [state.startTime, state.isPaused, state.isCompleted]);

  const handleKeyPress = useCallback((key: string) => {
    if (state.isCompleted || state.isPaused) {
      return;
    }

    setState(prev => {
      const newState = { ...prev };

      if (!newState.startTime) {
        newState.startTime = Date.now();
      }

      const expectedChar = lessonText[newState.currentIndex];
      const isCorrect = key === expectedChar;

      if (!isCorrect) {
        newState.totalErrors += 1;
        newState.currentErrors += 1;
      } else {
        newState.currentErrors = 0;
      }

      const typedChar: TypedChar = {
        char: key,
        timestamp: Date.now(),
        isCorrect,
        expected: expectedChar,
        position: newState.currentIndex,
      };

      newState.typedChars = [...newState.typedChars, typedChar];
      newState.currentIndex += 1;

      // Check if lesson is completed
      if (newState.currentIndex >= lessonText.length) {
        newState.isCompleted = true;
        const finalMetrics = calculateMetrics();
        finalMetrics.completed = true;

        // Calculate final metrics based on complete lesson
        const completeTime = (Date.now() - newState.startTime!) / 1000;
        const completeWpm = Math.round((lessonText.length / 5) / (completeTime / 60));
        const completeCpm = Math.round(lessonText.length / (completeTime / 60));
        const completeAccuracy = Math.round(((lessonText.length - newState.totalErrors) / lessonText.length) * 100);

        const finalCompleteMetrics: TypingMetrics = {
          WPM: completeWpm,
          CPM: completeCpm,
          errors: newState.totalErrors,
          accuracy: completeAccuracy,
          errorRate: 0,
          totalChars: lessonText.length,
          timeElapsed: Math.round(completeTime),
          completed: true,
          passed: completeAccuracy >= lesson.minAccuracy,
        };

        onComplete?.(finalCompleteMetrics);
      }

      return newState;
    });
  }, [state.isCompleted, state.isPaused, lessonText, lesson.minAccuracy, onComplete, calculateMetrics]);

  const reset = useCallback(() => {
    setState({
      currentIndex: 0,
      totalErrors: 0,
      currentErrors: 0,
      startTime: null,
      typedChars: [],
      isCompleted: false,
      isPaused: false,
      sessionDuration: 0,
    });
  }, []);

  const pause = useCallback(() => {
    setState(prev => ({ ...prev, isPaused: true }));
  }, []);

  const resume = useCallback(() => {
    setState(prev => ({ ...prev, isPaused: false }));
  }, []);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  // Build error positions set for visual feedback
  const errorPositions = new Set<number>();
  state.typedChars.forEach(char => {
    if (!char.isCorrect) {
      errorPositions.add(char.position);
    }
  });

  return {
    state: {
      ...state,
      lessonText,
      currentMetrics,
      lessonPassed: currentMetrics.passed,
      errorPositions,
    },
    actions: {
      handleKeyPress,
      reset,
      pause,
      resume,
    },
    focusInput,
    inputRef,
  };
};