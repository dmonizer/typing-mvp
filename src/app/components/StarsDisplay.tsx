'use client';

import React from 'react';
import { calculateStars } from '../../lib/gamification';

interface StarsDisplayProps {
  wpm: number;
  accuracy: number;
  className?: string;
  showCalculation?: boolean;
}

export default function StarsDisplay({
  wpm,
  accuracy,
  className = '',
  showCalculation = false
}: StarsDisplayProps) {
  const stars = calculateStars(wpm, accuracy);

  const starDescriptions = [
    'No stars - Keep practicing!',
    '{stars} ⭐ Done! Practice until you feel confident.',
    '{stars} ⭐ Great job! You\'re getting faster.',
    '{stars} ⭐ Excellent work! Perfect mastery!'
  ];

  const thresholds = [
    { stars: 1, wpmMin: 20, accuracyMin: 85, description: 'Good progress' },
    { stars: 2, wpmMin: 40, accuracyMin: 90, description: 'Great speed' },
    { stars: 3, wpmMin: 60, accuracyMin: 95, description: 'Perfect mastery' }
  ];

  const nextLevelInfo = stars < 3 ? thresholds.find(t => t.stars === stars + 1) : null;

  return (
    <div className={`text-center ${className}`}>
      <div className="flex justify-center mb-2">
        {[...Array(3)].map((_, index) => (
          <svg
            key={index}
            className={`w-8 h-8 ${
              index < stars
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300 fill-current'
            }`}
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-0.01L12 2z" />
          </svg>
        ))}
      </div>

      <div className="mb-2">
        <p className="text-lg font-semibold text-gray-900">
          {starDescriptions[stars].replace('{stars}', stars.toString())}
        </p>
      </div>

      {showCalculation && (
        <div className="text-sm text-gray-600 mt-2">
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{Math.round(wpm)}</div>
              <div className="text-xs text-gray-500">WPM</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{Math.round(accuracy)}%</div>
              <div className="text-xs text-gray-500">Accuracy</div>
            </div>
          </div>

          {nextLevelInfo && (
            <p className="text-xs text-gray-500">
              ⭐ Next star: {nextLevelInfo.wpmMin}+ WPM & {nextLevelInfo.accuracyMin}%+ accuracy
            </p>
          )}
        </div>
      )}
    </div>
  );
}