import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  MascotState,
  getAnimationFrames,
  getMotivationalMessage,
  getBackgroundColor,
  getBorderColor,
  MascotMessage as MascotMsg
} from '@/lib/mascotUtils';
import styles from './Mascot.module.css';

interface MascotContext {
  wpm: number;
  accuracy: number;
  errors: number;
  totalTyped: number;
  lessonProgress: number;
  char?: string;
}


interface EnhancedMascotProps {
  typingState: MascotState;
  context: MascotContext;
  showMessage?: MascotMessage;
  position?: 'bottom-left' | 'bottom-right' | 'bottom-center';
  onStateChange?: (newState: MascotState) => void;
}

export const EnhancedMascot: React.FC<EnhancedMascotProps> = ({
  typingState,
  context,
  showMessage,
  position = 'bottom-left',
  onStateChange
}) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [messageVisible, setMessageVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#fef3c7');
  const [borderColor, setBorderColor] = useState('#fbbf24');

  const previousState = useRef(typingState);
  const messageTimeoutRef = useRef<NodeJS.Timeout>();

  const animationFrames = getAnimationFrames();
  const currentFrames = animationFrames[typingState] || animationFrames.idle;
  const maxFrames = currentFrames.length;

  useEffect(() => {
    if (previousState.current !== typingState && onStateChange) {
      onStateChange(typingState);
      previousState.current = typingState;
    }
  }, [typingState, onStateChange]);

  useEffect(() => {
    setBackgroundColor(getBackgroundColor(typingState));
    setBorderColor(getBorderColor(typingState));
  }, [typingState]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % maxFrames);
    }, 500);

    return () => clearInterval(interval);
  }, [typingState, maxFrames]);

  const showMessageContent = useCallback(() => {
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }

    let messageObj: MascotMsg;

    if (showMessage) {
      messageObj = showMessage;
    } else {
      messageObj = getMotivationalMessage(typingState, context);
    }

    setCurrentMessage(messageObj.text);
    setMessageVisible(true);

    messageTimeoutRef.current = setTimeout(() => {
      setMessageVisible(false);
    }, messageObj.duration);
  }, [typingState, context, showMessage]);

  useEffect(() => {
    showMessageContent();

    return () => {
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, [showMessageContent]);

  const getPositionClass = () => {
    switch (position) {
      case 'bottom-right':
        return styles.bottomRight;
      case 'bottom-center':
        return styles.bottomCenter;
      default:
        return styles.bottomLeft;
    }
  };

  const getStateClass = () => {
    switch (typingState) {
      case 'success':
        return styles.successState;
      case 'celebration':
        return styles.celebrationState;
      case 'error':
        return styles.errorState;
      case 'typing':
        return styles.typingState;
      case 'thinking':
        return styles.thinkingState;
      case 'encouraging':
        return styles.encouragingState;
      default:
        return styles.idleState;
    }
  };

  const renderSprite = () => {
    const frame = currentFrames[Math.min(currentFrame, currentFrames.length - 1)];
    if (!frame) return null;

    return (
      <div className={styles.enhancedSprite}>
        {frame.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.spriteRow}>
            {row.map((cell, cellIndex) => (
              <span key={cellIndex} className={styles.pixel}>
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  };

  const mascotStyle = {
    backgroundColor,
    border: `3px solid ${borderColor}`,
    transition: 'all 0.3s ease'
  };

  return (
    <div className={`${styles.mascotContainer} ${getPositionClass()}`}>
      <div
        className={`${styles.mascot} ${getStateClass()} ${styles.enhancedMascot}`}
        style={mascotStyle}
      >
        <div className={styles.spriteContainer}>
          <div className={styles.sprite}>
            {renderSprite()}
          </div>
          {messageVisible && (
            <div
              className={`${styles.messageBubble} ${
                messageVisible ? styles.show : styles.hide
              }`}
            >
              <div className={styles.messageTail} />
              <p className={styles.messageText}>{currentMessage}</p>
            </div>
          )}
        </div>

        {/* Animated particles */}
        <div className={styles.particles}>
          {typingState === 'celebration' && (
            <>
              <span className={styles.sparkle1}>✨</span>
              <span className={styles.sparkle2}>⭐</span>
              <span className={styles.sparkle3}>🎉</span>
            </>
          )}
          {typingState === 'typing' && (
            <>
              <span className={styles.keyIndicator}>⌨️</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Backward compatibility component
export const Mascot: React.FC<{
  typingState: MascotState;
  accuracy?: number;
  wpm?: number;
  showMessage?: MascotMessage;
  position?: 'bottom-left' | 'bottom-right' | 'bottom-center';
}> = ({
  typingState,
  accuracy = 0,
  wpm = 0,
  showMessage,
  position = 'bottom-left'
}) => {
  const context: MascotContext = {
    wpm: wpm || 0,
    accuracy: accuracy || 0,
    errors: 0,
    totalTyped: 0,
    lessonProgress: 0
  };

  return (
    <EnhancedMascot
      typingState={typingState}
      context={context}
      showMessage={showMessage}
      position={position}
    />
  );
};