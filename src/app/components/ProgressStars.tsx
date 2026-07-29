'use client';

import React from 'react';

interface ProgressStarsProps {
  stars: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function ProgressStars({
  stars,
  maxStars = 3,
  size = 'md',
  className = ''
}: ProgressStarsProps) {
  const starSize = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }[size];

  return (
    <div className={`flex gap-1 ${className}`}>
      {[...Array(maxStars)].map((_, index) => (
        <svg
          key={index}
          className={`${starSize} ${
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
  );
}