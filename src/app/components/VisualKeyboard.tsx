import React from 'react';
import { Lesson } from '../../types/lesson';
import styles from './VisualKeyboard.module.css';

interface VisualKeyboardProps {
  lesson: Lesson;
  currentCharIndex: number;
}

const KEYBOARD_ROWS = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l',';'],
  ['z','x','c','v','b','n','m',',','.','/']
];

const VisualKeyboard: React.FC<VisualKeyboardProps> = ({ lesson, currentCharIndex }) => {
  const currentChar = lesson.text[currentCharIndex];

  return (
    <div className={styles.keyboard}>
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className={styles.row}>
          {row.map(key => {
            const isNext = key === currentChar;
            const finger = lesson.fingerMapping[key] || 'unknown';
            return (
              <div key={key} className={`${styles.key} ${isNext ? styles.next : ''}`}>
                <span>{key}</span>
                <span className={styles.finger}>{finger}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default VisualKeyboard;
