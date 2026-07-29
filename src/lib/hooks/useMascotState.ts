import { useState, useCallback, useEffect } from 'react';
import { MascotState, shouldChangeState, getMotivationalMessage } from '@/lib/mascotUtils';

interface UseMascotStateOptions {
  initialState?: MascotState;
  context?: {
    wpm: number;
    accuracy: number;
    errors: number;
    totalTyped: number;
    lessonProgress: number;
    streak?: number;
    combo?: number;
  };
}

interface UseMascotStateReturn {
  mascotState: MascotState;
  mascotContext: {
    wpm: number;
    accuracy: number;
    errors: number;
    totalTyped: number;
    lessonProgress: number;
    streak: number;
    combo: number;
  };
  updateContext: (context: Partial<{
    wpm: number;
    accuracy: number;
    errors: number;
    totalTyped: number;
    lessonProgress: number;
    streak: number;
    combo: number;
  }>) => void;
  triggerEvent: (eventType: 'keyPress' | 'error' | 'success' | 'lessonComplete' | 'speedIncrease' | 'accuracyDrop') => void;
  lastMessage: string;
  lastStateUpdate: MascotState;
}

export const useMascotState = (options: UseMascotStateOptions = {}): UseMascotStateReturn => {
  const [mascotState, setMascotState] = useState<MascotState>(options.initialState || 'idle');
  const [mascotContext, setMascotContext] = useState({
    wpm: options.context?.wpm || 0,
    accuracy: options.context?.accuracy || 0,
    errors: options.context?.errors || 0,
    totalTyped: options.context?.totalTyped || 0,
    lessonProgress: options.context?.lessonProgress || 0,
    streak: options.context?.streak || 0,
    combo: options.context?.combo || 0,
  });
  const [lastMessage, setLastMessage] = useState('');
  const [lastStateUpdate, setLastStateUpdate] = useState<MascotState>(mascotState);

  const updateContext = useCallback((newContext: Partial<typeof mascotContext>) => {
    setMascotContext(prev => ({ ...prev, ...newContext }));
  }, []);

  const triggerEvent = useCallback((eventType: 'keyPress' | 'error' | 'success' | 'lessonComplete' | 'speedIncrease' | 'accuracyDrop') => {
    const typingEvent = {
      type: eventType,
      context: mascotContext
    };

    const result = shouldChangeState(mascotState, typingEvent);

    if (result.shouldChange) {
      setMascotState(result.newState);
      setLastStateUpdate(result.newState);

      // Update streak and combo based on event
      if (eventType === 'success') {
        setMascotContext(prev => ({
          ...prev,
          streak: prev.streak + 1,
          combo: prev.combo + 1,
          errors: prev.errors // Keep errors when successful
        }));
      } else if (eventType === 'error') {
        setMascotContext(prev => ({
          ...prev,
          combo: 0, // Reset combo on error
          errors: prev.errors + 1
        }));
      } else if (eventType === 'keyPress') {
        setMascotContext(prev => ({
          ...prev,
          totalTyped: prev.totalTyped + 1
        }));
      }
    }
  }, [mascotState, mascotContext]);

  useEffect(() => {
    const message = getMotivationalMessage(mascotState, {
      type: 'success',
      context: mascotContext
    });
    setLastMessage(message.text);
  }, [mascotState, mascotContext]);

  return {
    mascotState,
    mascotContext,
    updateContext,
    triggerEvent,
    lastMessage,
    lastStateUpdate,
  };
};

export default useMascotState;