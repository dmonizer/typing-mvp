/**
 * Volume Slider Component
 * Advanced volume control with visual feedback
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useSoundConfig } from '@/hooks/useSoundEffect';

interface VolumeSliderProps {
  size?: 'sm' | 'md' | 'lg';
  showNumbers?: boolean;
  showIcons?: boolean;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const VolumeSlider: React.FC<VolumeSliderProps> = ({
  size = 'md',
  showNumbers = true,
  showIcons = true,
  orientation = 'horizontal',
  className = ''
}) => {
  const { config, setVolume } = useSoundConfig();
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    if (isDragging) {
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging]);

  const sizes = {
    sm: {
      track: 'h-1',
      knob: 'w-3 h-3',
      icon: 'w-4 h-4',
      text: 'text-xs'
    },
    md: {
      track: 'h-2',
      knob: 'w-4 h-4',
      icon: 'w-5 h-5',
      text: 'text-sm'
    },
    lg: {
      track: 'h-3',
      knob: 'w-5 h-5',
      icon: 'w-6 h-6',
      text: 'text-base'
    }
  };

  const currentSize = sizes[size];

  const getVolumeClass = () => {
    if (config.volume === 0) return 'bg-red-500';
    if (config.volume < 0.3) return 'bg-yellow-500';
    if (config.volume < 0.7) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const handleInteraction = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newVolume = Math.max(0, Math.min(1, clickX / width));
    setVolume(newVolume);
  };

  const containerClasses = `
    ${orientation === 'horizontal' ? 'w-full' : 'h-full'}
    ${orientation === 'vertical' ? 'flex flex-col items-center gap-2' : 'flex items-center gap-3'}
    ${className}
  `;

  const trackClasses = `
    ${currentSize.track} rounded-full bg-gray-700 relative cursor-pointer
    ${orientation === 'horizontal' ? 'flex-1' : 'w-full'}
    ${orientation === 'vertical' ? 'h-32' : ''}
  `;

  return (
    <div className={containerClasses}>
      {showIcons && (
        <div className={`${currentSize.icon} ${orientation === 'vertical' ? 'mb-2' : ''}`}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className={`text-${
              config.volume === 0 ? 'red' :
              config.volume < 0.3 ? 'yellow' :
              config.volume < 0.7 ? 'blue' : 'green'
            }-400`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d={
                config.volume === 0
                  ? 'M17.25 9.75 19.5 12l2.25-2.25M18.75 6.375A13.47 13.47 0 0 0 12 3C6.75 3 2.25 7.5 2.25 12s4.5 9 9.75 9a13.47 13.47 0 0 0 6.75-2.265M15.375 15.375L12 12m0 0L8.625 8.625m3.375 3.375L12 12m0 0L15.375 15.375m-3.375-3.375L8.625 8.625'
                  : config.volume < 0.1
                  ? 'M18.375 12.042c0-3.37-2.713-6.1-6.075-6.1S6.225 8.672 6.225 12.042m0 0c0 3.37-2.713 6.1-6.075 6.1S0 15.412 0 12.042m12.3 0c0 3.37 2.713 6.1 6.075 6.1s6.075-2.73 6.075-6.1m0 0c0-3.37-2.713-6.1-6.075-6.1s-6.075 2.73-6.075 6.1m1.05-2.362c-1.564-.609-3.444-.142-4.742 1.156-1.298 1.298-1.766 3.178-1.156 4.742'
                  : config.volume < 0.5
                  ? 'M5.625 8.25A2.625 2.625 0 0 1 8.25 5.625v12.75A2.625 2.625 0 0 1 5.625 15.75h-.375A2.625 2.625 0 0 1 2.625 13.125V10.875A2.625 2.625 0 0 1 5.625 8.25zM15 5.625v12.75c.345.148.661.352.938.605.523.503.812 1.283.812 2.32 0 1.166-.63 2.405-1.982 2.405S14 22.22 14 21.051c0-1.167.63-2.406 1.982-2.406s1.982 1.23 1.982 2.406c0-1.283-.289-2.442-.812-2.32A2.625 2.625 0 0 1 15 5.625z'
                  : 'M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a0.75 0.75 0 0 1 1.28 0.53v15.88a0.75 0.75 0 0 1-1.28 0.53l-4.72-4.72H4.51c-0.88 0-1.704-0.507-1.938-1.354L9 6.75V12c0 1.105-0.672 2-1.5 2S6 13.105 6 12V6.75L4.51 6.75Z 3.75 9l0.42 0.42-0.42-0.42ZM17.25 9l-0.42 0.42 0.42-0.42z'
              }
            />
          </svg>
        </div>
      )}

      <div
        className={`${trackClasses} ${getVolumeClass()}`}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onClick={handleInteraction}
      >
        <div
          className={`${currentSize.knob} bg-white rounded-full shadow-lg absolute transform -translate-y-1/2 cursor-pointer transition-all ${
            isDragging ? 'scale-110' : 'hover:scale-105'
          }`}
          style={{
            left: `${config.volume * 100}%`,
            top: '50%'
          }}
        />
        <div
          className={`absolute top-0 left-0 h-full bg-current rounded-full`}
          style={{ width: `${config.volume * 100}%` }}
        />
      </div>

      {showNumbers && (
        <span className={`${currentSize.text} text-gray-300 tabular-nums ${orientation === 'vertical' ? 'mt-2' : ''}`}>
          {Math.round(config.volume * 100)}%
        </span>
      )}
    </div>
  );
};