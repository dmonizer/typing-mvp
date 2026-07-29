'use client';

import React from 'react';

interface ProgressBarProps {
  current: number;
  max: number;
  label?: string;
  showLabel?: boolean;
  color?: 'blue' | 'green' | 'purple' | 'yellow';
  className?: string;
  height?: 'sm' | 'md' | 'lg';
}

export default function ProgressBar({
  current,
  max,
  label,
  showLabel = true,
  color = 'blue',
  className = '',
  height = 'md'
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (current / max) * 100));

  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    yellow: 'bg-yellow-500'
  }[color];

  const heightClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  }[height];

  return (
    <div className={`w-full ${className}`}>
      {label && showLabel && (
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>{label}</span>
          <span>{current} / {max}</span>
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${heightClasses} overflow-hidden`}>
        <div
          className={`${colorClasses} ${heightClasses} rounded-full transition-all duration-300 ease-in-out`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={current}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  );
}