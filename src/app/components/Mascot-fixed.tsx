import React, { useEffect, useState } from 'react';
import styles from './Mascot.module.css';

interface MascotProps {
  typingState: 'idle' | 'typing' | 'error' | 'success' | 'celebration';
  accuracy: number;
  wpm: number;
  showMessage?: string;
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
}

const Mascot: React.FC<MascotProps> = ({
  typingState,
  accuracy,
  wpm,
  showMessage,
  position = 'bottom-left'
}) => {
  const [currentMessage, setCurrentMessage] = useState('');
  const [animationClass, setAnimationClass] = useState('');

  useEffect(() => {
    let message = '';
    switch (typingState) {
      case 'idle':
        message = 'Welcome! Let\'s start typing! 🎯';
        setAnimationClass(styles.idle);
        break;
      case 'typing':
        if (wpm > 40) {
          message = '🦸‍♀️ You are typing like a superhero!';
        } else if (wpm > 25) {
          message = '⚡ Fantastic speed! Your fingers are dancing!';
        } else {
          message = '🎯 Perfect rhythm! Quality over speed!';
        }
        setAnimationClass(styles.typing);
        break;
      case 'error':
        message = '⚡ Keep going! You will learn from this! 🎯';
        setAnimationClass(styles.error);
        break;
      case 'success':
        message = '🎉 Great job! You are crushing it! 🎯';
        setAnimationClass(styles.success);
        break;
      case 'celebration':
        message = '🎉 Incredible achievement! You are a typing star! ⭐';
        setAnimationClass(styles.celebration);
        break;
    }

    if (showMessage) {
      setCurrentMessage(showMessage);
    } else {
      setCurrentMessage(message);
    }
  }, [typingState, accuracy, wpm, showMessage]);

  return (
    <div className={`${styles.mascot} ${styles[position]} ${animationClass}`}>
      <div className={styles.character}>
        <div className={styles.body}>
          <div className={styles.face}>
            <div className={styles.eyes}>
              <div className={styles.leftEye}></div>
              <div className={styles.rightEye}></div>
            </div>
            <div className={styles.mouth}></div>
          </div>
        </div>
        <div className={styles.hands}>
          <div className={styles.leftHand}></div>
          <div className={styles.rightHand}></div>
        </div>
      </div>
      <div className={styles.speechBubble}>
        <span className={styles.message}>{currentMessage}</span>
      </div>
    </div>
  );
};

export default Mascot;