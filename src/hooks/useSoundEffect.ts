/**
 * React hook for sound effects in typing tutor
 * Provides easy integration with the sound manager
 */

import { useCallback, useEffect, useState, useRef } from 'react';
import { getSoundManager, SoundEvent, SoundConfig } from '@/lib/soundManager';

export interface UseSoundEffectOptions {
  enabled?: boolean;
  volume?: number;
  debounce?: number; // milliseconds
}

export interface UseSoundEffectReturn {
  playSound: (event: SoundEvent) => Promise<void>;
  toggleMute: () => boolean;
  setVolume: (volume: number) => void;
  setEnabled: (enabled: boolean) => void;
  config: SoundConfig;
  testSound: () => Promise<void>;
}

/**
 * React hook for sound effects
 * Manages sound playback and configuration in React components
 */
export function useSoundEffect(options: UseSoundEffectOptions = {}): UseSoundEffectReturn {
  const soundManager = useRef(getSoundManager());
  const audioPool = useRef<HTMLAudioElement[]>([]);
  const debounceTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const [config, setConfig] = useState<SoundConfig>(() => {
    const managerConfig = soundManager.current.getConfig();
    return {
      ...managerConfig,
      ...options
    };
  });

  // Update configuration when external options change
  useEffect(() => {
    const newConfig: Partial<SoundConfig> = {};
    if (options.enabled !== undefined) newConfig.enabled = options.enabled;
    if (options.volume !== undefined) newConfig.volume = options.volume;

    if (Object.keys(newConfig).length > 0) {
      soundManager.current.updateConfig(newConfig);
    }
  }, [options.enabled, options.volume]);

  // Listen for configuration changes from the sound manager
  useEffect(() => {
    const unsubscribe = soundManager.current.onConfigChange((newConfig) => {
      setConfig(newConfig);
    });

    return unsubscribe;
  }, []);

  /**
   * Play a sound effect with optional debounce
   */
  const playSound = useCallback(async (event: SoundEvent) => {
    if (!config.enabled) return;

    // Debounce logic
    if (options.debounce && options.debounce > 0) {
      const debounceKey = `${event.type}-${event.variation || 'default'}`;

      // Clear existing timer for this sound type
      const existingTimer = debounceTimers.current.get(debounceKey);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      // Set new timer
      return new Promise<void>((resolve) => {
        const timer = setTimeout(async () => {
          await soundManager.current.playSound(event);
          debounceTimers.current.delete(debounceKey);
          resolve();
        }, options.debounce);

        debounceTimers.current.set(debounceKey, timer);
      });
    }

    // Play immediately if no debounce
    await soundManager.current.playSound(event);
  }, [config.enabled, options.debounce]);

  /**
   * Toggle mute state
   */
  const toggleMute = useCallback(() => {
    const isEnabled = soundManager.current.toggleMute();
    return isEnabled;
  }, []);

  /**
   * Set volume (0-1)
   */
  const setVolume = useCallback((volume: number) => {
    soundManager.current.setVolume(volume);
  }, []);

  /**
   * Enable/disable sound effects
   */
  const setEnabled = useCallback((enabled: boolean) => {
    soundManager.current.updateConfig({ enabled });
  }, []);

  /**
   * Test if sounds are working
   */
  const testSound = useCallback(async () => {
    return soundManager.current.testSound();
  }, []);

  // Clean up debounce timers on unmount
  useEffect(() => {
    return () => {
      debounceTimers.current.forEach(timer => clearTimeout(timer));
      debounceTimers.current.clear();
    };
  }, []);

  return {
    playSound,
    toggleMute,
    setVolume,
    setEnabled,
    config,
    testSound,
  };
}

/**
 * Hook specifically for typing-related sound effects
 * Optimized for keyboard input with debounce
 */
export function useTypingSounds(options: Omit<UseSoundEffectOptions, 'debounce'> = {}) {
  const soundEffects = useSoundEffect({ ...options, debounce: 30 }); // 30ms debounce for typing

  const playKeypress = useCallback(async (variation?: 'soft' | 'medium' | 'strong' = 'medium') => {
    await soundEffects.playSound({ type: 'keypress', variation });
  }, [soundEffects.playSound]);

  const playSuccess = useCallback(async (variation?: 'soft' | 'medium' | 'strong' = 'medium') => {
    await soundEffects.playSound({ type: 'success', variation });
  }, [soundEffects.playSound]);

  const playError = useCallback(async (variation?: 'soft' | 'medium' | 'strong' = 'medium') => {
    await soundEffects.playSound({ type: 'error', variation });
  }, [soundEffects.playSound]);

  const playCelebration = useCallback(async () => {
    await soundEffects.playSound({ type: 'celebration' });
  }, [soundEffects.playSound]);

  const playComplete = useCallback(async () => {
    await soundEffects.playSound({ type: 'complete' });
  }, [soundEffects.playSound]);

  return {
    ...soundEffects,
    playKeypress,
    playSuccess,
    playError,
    playCelebration,
    playComplete,
  };
}

/**
 * Hook for reactive sound configuration
 * Returns configuration and methods to update it
 */
export function useSoundConfig() {
  const soundManager = useRef(getSoundManager());
  const [config, setConfig] = useState<SoundConfig>(soundManager.current.getConfig());

  useEffect(() => {
    const unsubscribe = soundManager.current.onConfigChange(setConfig);
    return unsubscribe;
  }, []);

  const updateConfig = useCallback((updates: Partial<SoundConfig>) => {
    soundManager.current.updateConfig(updates);
  }, []);

  return {
    config,
    updateConfig,
    toggleMute: soundManager.current.toggleMute.bind(soundManager.current),
    setVolume: soundManager.current.setVolume.bind(soundManager.current),
  };
}