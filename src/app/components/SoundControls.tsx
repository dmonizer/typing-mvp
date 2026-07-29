/**
 * Sound Controls Component
 * Provides UI for mute/unmute and volume control
 */

'use client';

import React from 'react';
import { SpeakerWaveIcon, SpeakerXMarkIcon } from '@heroicons/react/24/outline';
import { useSoundConfig } from '@/hooks/useSoundEffect';

export interface SoundControlsProps {
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const SoundControls: React.FC<SoundControlsProps> = ({
  size = 'md',
  showLabel = true,
  className = ''
}) => {
  const { config, toggleMute, setVolume, testSound } = useSoundConfig();

  const sizeClasses = {
    sm: {
      button: 'w-6 h-6',
      icon: 'w-3 h-3',
      slider: 'h-2',
      text: 'text-xs'
    },
    md: {
      button: 'w-8 h-8',
      icon: 'w-4 h-4',
      slider: 'h-3',
      text: 'text-sm'
    },
    lg: {
      button: 'w-10 h-10',
      icon: 'w-5 h-5',
      slider: 'h-4',
      text: 'text-base'
    }
  };

  const currentSize = sizeClasses[size];

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value);
    setVolume(volume);
  };

  return (
    <div className={`flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 ${className}`}>
      <button
        type="button"
        onClick={toggleMute}
        className={`${currentSize.button} flex items-center justify-center rounded-md hover:bg-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900`}
        aria-label={config.enabled ? 'Mute sounds' : 'Unmute sounds'}
        title="Toggle sound"
      >
        {config.enabled ? (
          <SpeakerWaveIcon className={`${currentSize.icon} text-green-400`} />
        ) : (
          <SpeakerXMarkIcon className={`${currentSize.icon} text-red-400`} />
        )}
      </button>

      <div className="flex-1 flex items-center gap-2">
        {showLabel && (
          <span className={`${currentSize.text} text-gray-300 whitespace-nowrap`}>
            Volume
          </span>
        )}
        <div className="flex-1 flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={config.volume}
            onChange={handleVolumeChange}
            disabled={!config.enabled}
            className={`flex-1 ${currentSize.slider} bg-gray-700 rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed range-thumb:${currentSize.slider}`}
            aria-label="Volume control"
          />
          <span className={`${currentSize.text} text-gray-400 tabular-nums w-8 text-right`}>
            {Math.round(config.volume * 100)}&percnt;
          </span>
        </div>
      </div>

      {process.env.NODE_ENV === 'development' && config.enabled && (
        <button
          type="button"
          onClick={testSound}
          className={`${currentSize.button} flex items-center justify-center rounded-md hover:bg-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900`}
          title="Test sound"
        >
          <span className="text-blue-400 font-bold">♪</span>
        </button>
      )}
    </div>
  );
};

/**
 * Small version for minimal UI
 */
export const SoundToggle: React.FC<Omit<SoundControlsProps, 'showLabel' | 'size'>> = ({
  className = ''
}) => {
  const { config, toggleMute } = useSoundConfig();

  return (
    <button
      type="button"
      onClick={toggleMute}
      className={`p-2 rounded-full hover:bg-white/20 transition-all duration-200 ${className}`}
      aria-label={config.enabled ? 'Mute sounds' : 'Unmute sounds'}
      title="Toggle sound"
    >
      {config.enabled ? (
        <SpeakerWaveIcon className="w-5 h-5 text-green-400" />
      ) : (
        <SpeakerXMarkIcon className="w-5 h-5 text-red-400" />
      )}
    </button>
  );
};

type ButtonVariant = 'ghost' | 'solid';

/**
 * Specialized component for sound settings pages
 */
export interface SoundSettingsProps {
  compact?: boolean;
}

export const SoundSettings: React.FC<SoundSettingsProps> = ({ compact = false }) => {
  const { config, toggleMute, setVolume, testSound } = useSoundConfig();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-100">Sound Effects</h3>
        <button
          onClick={toggleMute}
          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
            config.enabled
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          {config.enabled ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="volume-slider" className="text-sm text-gray-300">
            Volume Level
          </label>
          <span className="text-sm text-gray-400 tabular-nums">
            {Math.round(config.volume * 100)}%
          </span>
        </div>

        <input
          id="volume-slider"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={config.volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          disabled={!config.enabled}
          className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed range-thumb:h-2"
          aria-label="Volume level"
        />
      </div>

      <div className="pt-2">
        <button
          onClick={testSound}
          disabled={!config.enabled}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Play Test Sound
        </button>
      </div>
    </div>
  );
};