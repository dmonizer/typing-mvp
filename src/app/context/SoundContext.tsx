/**
 * Sound Context for React app
 * Provides global sound management with user persistence
 */

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { SoundConfig } from '@/lib/soundManager';
import { DEFAULT_USER_SETTINGS, updateSoundSettings } from '@/lib/settings';
import { getSoundManager } from '@/lib/soundManager';

interface SoundContextType {
  config: SoundConfig;
  toggleMute: () => boolean;
  setVolume: (volume: number) => void;
  setEnabled: (enabled: boolean) => void;
  userName: string | null;
  setUserName: (userName: string) => void;
}

const SoundContext = createContext<SoundContextType>({
  config: DEFAULT_USER_SETTINGS.sound,
  toggleMute: () => true,
  setVolume: () => {},
  setEnabled: () => {},
  userName: null,
  setUserName: () => {},
});

export const useSoundContext = () => useContext(SoundContext);

interface SoundProviderProps {
  children: React.ReactNode;
  defaultUserName?: string;
}

export const SoundProvider: React.FC<SoundProviderProps> = ({
  children,
  defaultUserName
}) => {
  const [userName, setUserNameState] = useState<string | null>(defaultUserName || null);
  const [config, setConfig] = useState<SoundConfig>(DEFAULT_USER_SETTINGS.sound);

  const soundManager = getSoundManager();

  useEffect(() => {
    if (userName) {
      // Set global userName for persistence
      if (typeof window !== 'undefined') {
        (window as any).currentUserName = userName;
      }

      // Load settings for this user
      try {
        const { sound, enabled } = window.localStorage.getItem('typing-mvp-user-settings')
          ? JSON.parse(window.localStorage.getItem('typing-mvp-user-settings')!)
          : { sound: DEFAULT_USER_SETTINGS.sound, enabled: true };

        const soundConfig = sound || DEFAULT_USER_SETTINGS.sound;
        setConfig(soundConfig);
        soundManager.updateConfig(soundConfig);
      } catch (error) {
        console.warn('Failed to load sound settings:', error);
        setConfig(DEFAULT_USER_SETTINGS.sound);
      }
    }
  }, [userName, soundManager]);

  const setUserName = (newUserName: string) => {
    setUserNameState(newUserName);
  };

  const toggleMute = () => {
    const newEnabled = !config.enabled;
    const newConfig = { ...config, enabled: newEnabled };
    setConfig(newConfig);
    soundManager.updateConfig({ enabled: newEnabled });

    if (userName) {
      updateSoundSettings(userName, { enabled: newEnabled });
    }

    return newEnabled;
  };

  const setVolume = (volume: number) => {
    const newConfig = { ...config, volume };
    setConfig(newConfig);
    soundManager.updateConfig({ volume });

    if (userName) {
      updateSoundSettings(userName, { volume });
    }
  };

  const setEnabled = (enabled: boolean) => {
    const newConfig = { ...config, enabled };
    setConfig(newConfig);
    soundManager.updateConfig({ enabled });

    if (userName) {
      updateSoundSettings(userName, { enabled });
    }
  };

  const value: SoundContextType = {
    config,
    toggleMute,
    setVolume,
    setEnabled,
    userName,
    setUserName,
  };

  return (
    <SoundContext.Provider value={value}>
      {children}
    </SoundContext.Provider>
  );
};