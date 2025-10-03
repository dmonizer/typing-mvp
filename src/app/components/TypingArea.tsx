import React, { useState, useEffect, useRef } from 'react';
import { Lesson } from '@/types/lesson';
import { TypingMetrics } from '@/types/typing';
import styles from './TypingArea.module.css';
import VisualKeyboard from "@/app/components/VisualKeyboard";

interface TypingAreaProps {
  lesson: Lesson;
  onComplete: (metrics: TypingMetrics) => void;
}

const TypingArea: React.FC<TypingAreaProps> = ({ lesson, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [typedChars, setTypedChars] = useState<string[]>([]);

  const lessonText = lesson.text;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    if (!startTime) setStartTime(Date.now());

    const expectedChar = lessonText[currentIndex];
    const typedChar = e.key;

    setTypedChars([...typedChars, typedChar]);

    if (typedChar === expectedChar) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setErrors(errors + 1);
    }

    if (currentIndex + 1 === lessonText.length) {
      // Calculate metrics
      const elapsedMinutes = ((Date.now() - (startTime || Date.now())) / 1000) / 60;
      const charsTyped = lessonText.length;
      const WPM = Math.round((charsTyped / 5) / elapsedMinutes);
      const CPM = Math.round(charsTyped / elapsedMinutes);
      const accuracy = Math.round(((charsTyped - errors) / charsTyped) * 100);

      onComplete({ WPM, CPM, errors, accuracy, completed: true });
    }
  };

  return (
    <div className="typing-area">
      <p className="lesson-text">
        {lessonText.split('').map((char, idx) => {
          let className = '';
          if (idx < currentIndex) className = 'completed';
          else if (idx === currentIndex) className = 'current';
          return <span key={idx} className={className}>{char}</span>;
        })}
      </p>
      <VisualKeyboard lesson={lesson} currentCharIndex={currentIndex} />
      <input
        ref={inputRef}
        type="text"
        className="hidden-input"
        onKeyDown={handleKeyDown}
      />
    </div>
  );
};

export default TypingArea;
