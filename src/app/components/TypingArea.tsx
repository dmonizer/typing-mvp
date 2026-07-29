import React, { useEffect, useCallback, useRef, useState } from 'react';
import { Lesson } from '@/types/lesson';
import { TypingMetrics } from '@/types/typing';
import { useTypingSession } from '@/lib/hooks/useTypingSession';
import { useMascotState } from '@/app/hooks/useMascotState';
import { useTypingSounds } from '@/hooks/useSoundEffect';
import { getUserSettings } from '@/lib/settings';
import { Mascot } from '@/app/components/Mascot';
import { SoundControls } from './SoundControls';
import styles from './TypingArea.module.css';
import VisualKeyboard from "@/app/components/VisualKeyboard";

interface TypingAreaProps {
  lesson: Lesson;
  onComplete: (metrics: TypingMetrics) => void;
  onStateChange?: (sessionState: any) => void;
}

const DEFAULT_USER = 'default';

const TypingArea: React.FC<TypingAreaProps> = ({
  lesson,
  onComplete,
  onStateChange
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [userSettings, setUserSettings] = useState(() => getUserSettings(DEFAULT_USER));

  const soundEffects = useTypingSounds({
    enabled: userSettings.sound.enabled,
    volume: userSettings.sound.volume
  });

  const { state, actions, focusInput, inputRef } = useTypingSession({
    lesson,
    onComplete,
  });

  const { mascotState, customMessage, typingMetrics, handlers } = useMascotState({
    autoMessages: true,
    messageDelay: 3500,
    encouragementThreshold: 0.8,
  });

  const {
    currentIndex,
    totalErrors,
    startTime,
    lessonText,
    currentMetrics,
    lessonPassed,
    errorPositions,
    isCompleted,
  } = state;

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    // Play keypress sound for all keys except Tab, Escape, etc.
    if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      soundEffects.playKeypress(userSettings.sound.keypressVariation);
    }

    actions.handleKeyPress(e.key);
  }, [actions, soundEffects, userSettings.sound.keypressVariation]);

  useEffect(() => {
    focusInput();

    // Handle focus on mount and when user clicks outside
    const handleFocus = () => focusInput();
    window.addEventListener('focus', handleFocus);
    window.addEventListener('click', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('click', handleFocus);
    };
  }, [focusInput]);

  useEffect(() => {
    onStateChange?.(state);
  }, [state, onStateChange]);

  // Mascot state synchronization and sound effects
  useEffect(() => {
    handlers.handleTypingProgress(
      currentMetrics.WPM || 0,
      currentMetrics.CPM || 0,
      currentMetrics.accuracy || 100,
      currentMetrics.errors || 0,
      currentIndex
    );

    if (isCompleted) {
      if (lessonPassed) {
        soundEffects.playCelebration();
      } else {
        soundEffects.playComplete();
      }
      handlers.handleLessonComplete();
    } else if (currentMetrics.errors > typingMetrics.errors) {
      if (!userSettings.sound.muteOnError) {
        soundEffects.playError('medium');
      }
      handlers.handleTypingError(currentMetrics.errors - typingMetrics.errors);
    } else if (currentIndex > typingMetrics.total && currentIndex > 0) {
      // Correct character typed
      if (currentIndex === 1) {
        soundEffects.playSuccess('soft'); // First character
      } else if (currentIndex % 10 === 0) {
        soundEffects.playSuccess('medium'); // Milestones
      }
    } else if (currentIndex > 0 && typingMetrics.total === 0) {
      handlers.handleTypingStart();
    }
  }, [
    currentMetrics,
    currentIndex,
    isCompleted,
    lessonPassed,
    typingMetrics,
    handlers,
    soundEffects,
    userSettings.sound.muteOnError
  ]);

  const getCharClass = (index: number): string => {
    let className = 'character';

    if (index < currentIndex) {
      className += ' completed';
    } else if (index === currentIndex) {
      className += ' current';
    } else {
      className += ' pending';
    }

    if (errorPositions.has(index)) {
      className += ' error';
    }

    return className;
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles['typing-area']}>
      <Mascot
        typingState={mascotState}
        accuracy={currentMetrics.accuracy || 100}
        wpm={currentMetrics.WPM || 0}
        showMessage={customMessage}
        position="bottom-left"
      />

      <SoundControls
        size="sm"
        showLabel={false}
        className="fixed top-4 right-4 z-10"
      />
      <div className={styles['metrics-panel']}>
        <div className={styles['metric'] + ' ' + styles['wpm']}>
          <span className={styles['metric-value']}>{currentMetrics.WPM || 0}</span>
          <span className={styles['metric-label']}>WPM</span>
        </div>

        <div className={styles['metric'] + ' ' + styles['cpm']}>
          <span className={styles['metric-value']}>{currentMetrics.CPM || 0}</span>
          <span className={styles['metric-label']}>CPM</span>
        </div>

        <div className={styles['metric'] + ' ' + styles['accuracy']}>
          <span className={styles['metric-value']}>{currentMetrics.accuracy || 100}%</span>
          <span className={styles['metric-label']}>Accuracy</span>
        </div>

        <div className={styles['metric'] + ' ' + styles['errors']}>
          <span className={styles['metric-value']}>{currentMetrics.errors}</span>
          <span className={styles['metric-label']}>Errors</span>
        </div>

        <div className={styles['metric'] + ' ' + styles['time']}>
          <span className={styles['metric-value']}>{formatTime(currentMetrics.timeElapsed || 0)}</span>
          <span className={styles['metric-label']}>Time</span>
        </div>

        <div className={styles['metric'] + ' ' + styles['progress']}>
          <span className={styles['metric-value']}>
            {Math.round((currentIndex / Math.max(lessonText.length, 1)) * 100)}%
          </span>
          <span className={styles['metric-label']}>Progress</span>
        </div>
      </div>

      <div className={styles['lesson-header']}>
        <h2>{lesson.title}</h2>
        <p className={styles['lesson-description']}>{lesson.description}</p>
        <div className={styles['lesson-target']}>
          <span className={styles['target-text']}>
            Target Accuracy: {lesson.minAccuracy}%
          </span>
        </div>
      </div>

      <div className={styles['typing-display']}>
        <div className={styles['text-container']}>
          <p className={styles['lesson-text']}>
            {lessonText.split('').map((char, index) => (
              <span
                key={`${lesson.id}-${index}`}
                className={getCharClass(index)}
              >
                {char}
                {index === currentIndex && (
                  <span className={styles['cursor']}></span>
                )}
              </span>
            ))}
          </p>

          {isCompleted && (
            <div
              className={`${styles['completion-status']} ${
                lessonPassed ? styles['success'] : styles['failure']
              }`}
            >
              <h3 className={styles['status-title']}>
                {lessonPassed ? '🎉 Lesson Completed!' : '💪 Practice Needed'}
              </h3>
              <div className={styles['status-details']}>
                <p>Accuracy: {currentMetrics.accuracy}%</p>
                <p>Required: {lesson.minAccuracy}%</p>
                <p>Final WPM: {currentMetrics.WPM}</p>
                <p>Time: {formatTime(currentMetrics.timeElapsed)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles['keyboard-container']}>
        <VisualKeyboard
          lesson={lesson}
          currentCharIndex={currentIndex}
          showFingerIndicators={true}
          showNextKey={true}
          showFingerLegends={true}
          pixelArt={userSettings.keyboard.style === 'pixel-art'}
          onKeyPress={(key, finger, isCurrent) => {
            if (!isCompleted) {
              actions.handleKeyPress(key);
            }
          }}
        />
      </div>

      <input
        ref={inputRef}
        type="text"
        className={styles['hidden-input']}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        readOnly={isCompleted}
        tabIndex={-1}
      />

      <button
        type="button"
        className={styles['reset-button']}
        onClick={actions.reset}
        aria-label="Reset lesson"
      >
        Reset Lesson
      </button>
    </div>
  );
};

export default TypingArea;
