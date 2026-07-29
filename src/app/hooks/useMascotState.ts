import { useState, useCallback, useEffect } from 'react';
import { MascotState, MascotMessage } from '../components/Mascot';

interface TypingMetrics {
  wpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  total: number;
}

interface MascotStateConfig {
  autoMessages?: boolean;
  messageDelay?: number;
  encouragementThreshold?: number;
}

export const useMascotState = (config: MascotStateConfig = {}) => {
  const {
    autoMessages = true,
    messageDelay = 3000,
    encouragementThreshold = 0.7,
  } = config;

  const [mascotState, setMascotState] = useState<MascotState>('idle');
  const [customMessage, setCustomMessage] = useState<MascotMessage | undefined>();
  const [typingMetrics, setTypingMetrics] = useState<TypingMetrics>({
    wpm: 0,
    cpm: 0,
    accuracy: 100,
    errors: 0,
    total: 0,
  });

  // State transition rules based on typing events
  const determineState = useCallback((
    currentState: string,
    newState: MascotState,
    metrics?: TypingMetrics
  ): MascotState => {
    if (metrics) {
      const { accuracy, errors, wpm } = metrics;

      // Special cases for low/high performance
      if (accuracy >= 95 && wpm >= 60 && newState === 'success') {
        return 'celebration';
      }

      if (errors > 5 && accuracy < 50 && newState === 'error') {
        return 'error';
      }

      if (wpm < 20 && newState === 'typing') {
        return 'thinking';
      }

      if (accuracy > 80 && errors === 0 && newState === 'success') {
        return 'celebration';
      }
    }

    return newState;
  }, []);

  const handleTypingStart = useCallback(() => {
    const state = determineState(mascotState, 'typing', typingMetrics);
    setMascotState(state);

    if (autoMessages && state === 'thinking') {
      setCustomMessage({
        text: "Take your time... You've got this!",
        duration: 2000
      });
    }
  }, [mascotState, typingMetrics, determineState, autoMessages]);

  const handleTypingSuccess = useCallback(() => {
    const state = determineState(mascotState, 'success', typingMetrics);
    setMascotState(state);

    if (autoMessages) {
      let message = "";
      if (typingMetrics.accuracy >= 95 && typingMetrics.wpm >= 60) {
        message = "🎉 Incredible! You're a typing superstar!";
      } else if (typingMetrics.accuracy >= 90) {
        message = "Fantastic work! Nearly perfect!";
      } else if (typingMetrics.accuracy >= 80) {
        message = "Great job! Keep practicing for perfection!";
      } else {
        message = "Good completion! Focus on accuracy next time!";
      }

      setCustomMessage({
        text: message,
        duration: 4000
      });
    }
  }, [mascotState, typingMetrics, determineState, autoMessages]);

  const handleTypingError = useCallback((errorCount: number) => {
    const state = determineState(mascotState, 'error', typingMetrics);
    setMascotState(state);

    if (autoMessages) {
      let message = "";
      if (errorCount >= 10) {
        message = "Don't worry! Mistakes help us learn. Try again!";
      } else if (errorCount >= 5) {
        message = "A few mistakes are okay! Keep going!";
      } else {
        message = "Just a small hiccup. You've got this!";
      }

      setCustomMessage({
        text: message,
        duration: 3000
      });
    }
  }, [mascotState, typingMetrics, determineState, autoMessages]);

  const handleTypingProgress = useCallback((
    wpm: number,
    cpm: number,
    accuracy: number,
    errors: number,
    total: number
  ) => {
    setTypingMetrics({ wpm, cpm, accuracy, errors, total });

    // Encouragement based on progress
    if (autoMessages && wpm > 0 && errors === 0) {
      const randomEncouragement = Math.random() > 0.7;
      if (randomEncouragement) {
        setCustomMessage({
          text: "Perfect typing! You're improving! ✨",
          duration: 1500
        });
      }
    }
  }, [autoMessages]);

  const handleLessonComplete = useCallback(() => {
    const state = determineState(mascotState, 'celebration', typingMetrics);
    setMascotState(state);

    if (autoMessages) {
      setCustomMessage({
        text: "🏆 Lesson complete! You're becoming a typing champion!",
        duration: 5000
      });
    }
  }, [mascotState, typingMetrics, determineState, autoMessages]);

  const handleIdle = useCallback(() => {
    setMascotState('idle');
    setCustomMessage(undefined);
  }, []);

  const handleEncourage = useCallback(() => {
    setMascotState('encouraging');

    const encouragementMessages = [
      "Every expert was once a beginner!",
      "Your fingers are getting smarter every day!",
      "Keep going! You're building muscle memory!",
      "Practice makes perfect! You're doing great!",
      "You're typing like a pro already!",
      "The more you practice, the faster you'll get!",
      "Remember: slow and accurate beats fast and sloppy!",
    ];

    if (autoMessages) {
      const randomMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
      setCustomMessage({
        text: randomMessage,
        duration: 2000
      });
    }
  }, [autoMessages]);

  // Cleanup function for performance
  const reset = useCallback(() => {
    setMascotState('idle');
    setCustomMessage(undefined);
    setTypingMetrics({
      wpm: 0,
      cpm: 0,
      accuracy: 100,
      errors: 0,
      total: 0,
    });
  }, []);

  // Encouragement timer for low progress
  useEffect(() => {
    if (mascotState === 'typing' && typingMetrics.wpm < 15 && typingMetrics.total > 20) {
      const timer = setTimeout(() => {
        handleEncourage();
      }, messageDelay);

      return () => clearTimeout(timer);
    }
  }, [mascotState, typingMetrics, messageDelay, handleEncourage]);

  return {
    mascotState,
    customMessage,
    typingMetrics,
    handlers: {
      handleTypingStart,
      handleTypingSuccess,
      handleTypingError,
      handleTypingProgress,
      handleLessonComplete,
      handleIdle,
      handleEncourage,
      reset,
    },
  };
};