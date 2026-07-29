/**
 * Sound Manager for typing tutor with user settings persistence
 * Handles audio playback, volume control, and mute functionality
 * Integrates with browser-based user settings for persistence
 */

import { getUserSettings, updateSoundSettings } from './settings';

export interface SoundConfig {
  enabled: boolean;
  volume: number; // 0-1
}

export interface SoundEvent {
  type: 'success' | 'error' | 'keypress' | 'celebration' | 'complete';
  variation?: 'soft' | 'medium' | 'strong';
}

export interface SoundFile {
  name: string;
  path: string;
  variations?: string[];
}

export class SoundManager {
  private config: SoundConfig;
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private volume: number = 1.0;

  private soundLibrary: Record<SoundEvent['type'], SoundFile> = {
    success: {
      name: 'success',
      path: '/sounds/effects/success.wav',
      variations: [
        '/sounds/variations/correct/success-soft.wav',
        '/sounds/variations/correct/success-medium.wav',
        '/sounds/variations/correct/success-strong.wav'
      ]
    },
    error: {
      name: 'error',
      path: '/sounds/effects/error.wav',
      variations: [
        '/sounds/variations/incorrect/error-soft.wav',
        '/sounds/variations/incorrect/error-medium.wav',
        '/sounds/variations/incorrect/error-strong.wav'
      ]
    },
    keypress: {
      name: 'keypress',
      path: '/sounds/effects/keypress.wav',
      variations: [
        '/sounds/variations/typing/keypress-soft.wav',
        '/sounds/variations/typing/keypress-sharp.wav',
        '/sounds/variations/typing/keypress-resonant.wav'
      ]
    },
    celebration: {
      name: 'celebration',
      path: '/sounds/effects/celebration.wav'
    },
    complete: {
      name: 'complete',
      path: '/sounds/effects/complete.wav'
    }
  };

  constructor(initialConfig?: SoundConfig, userName?: string) {
    if (typeof window !== 'undefined' && userName) {
      // Load from user settings if running in browser
      const userSettings = getUserSettings(userName);
      this.config = {
        enabled: userSettings.sound.enabled,
        volume: userSettings.sound.volume
      };
    } else {
      // Use provided config or default
      this.config = initialConfig || { enabled: true, volume: 0.5 };
    }
    this.volume = this.config.volume;
    this.initializeAudioContext();
    this.preloadSounds();
  }

  /**
   * Initialize Web Audio API if supported
   */
  private initializeAudioContext(): void {
    if (typeof window !== 'undefined' && window.AudioContext) {
      this.audioContext = new AudioContext();
    }
  }

  /**
   * Preload sound files for better performance
   */
  private preloadSounds(): void {
    if (typeof window === 'undefined') return;

    Object.values(this.soundLibrary).forEach(soundFile => {
      // Load main sound
      const audio = new Audio(soundFile.path);
      audio.preload = 'auto';
      this.sounds.set(soundFile.name, audio);

      // Load variations
      if (soundFile.variations) {
        soundFile.variations.forEach((variationPath, index) => {
          const variationAudio = new Audio(variationPath);
          variationAudio.preload = 'auto';
          const variationKey = `${soundFile.name}-variation-${index}`;
          this.sounds.set(variationKey, variationAudio);
        });
      }
    });
  }

  /**
   * Play a sound with the configured volume
   */
  playSound(event: SoundEvent): Promise<void> {
    return new Promise((resolve) => {
      if (!this.config.enabled || this.config.volume === 0) {
        resolve();
        return;
      }

      const soundFile = this.soundLibrary[event.type];
      if (!soundFile) {
        console.warn(`Sound not found for event: ${event.type}`);
        resolve();
        return;
      }

      let audioKey: string;
      let audioPath: string;

      // Select appropriate variation
      if (event.variation && soundFile.variations) {
        const variationIndex = this.selectVariationIndex(event.variation);
        audioKey = `${soundFile.name}-variation-${variationIndex}`;
        audioPath = soundFile.variations[variationIndex];
      } else {
        audioKey = soundFile.name;
        audioPath = soundFile.path;
      }

      let audio = this.sounds.get(audioKey);
      if (!audio) {
        audio = new Audio(audioPath);
        this.sounds.set(audioKey, audio);
      }

      // Create new audio instance for overlapping playback
      const audioInstance = audio.cloneNode() as HTMLAudioElement;
      audioInstance.volume = this.volume;
      audioInstance.play().catch(error => {
        console.warn('Failed to play sound:', error);
      });

      // Clean up after playback
      audioInstance.addEventListener('ended', () => {
        audioInstance.remove();
        resolve();
      });
    });
  }

  /**
   * Select variation index based on variation type
   */
  private selectVariationIndex(variation: NonNullable<SoundEvent['variation']>): number {
    switch (variation) {
      case 'soft': return 0;
      case 'medium': return 1;
      case 'strong': return 2;
      default: return 0;
    }
  }

  /**
   * Update sound configuration
   */
  updateConfig(newConfig: Partial<SoundConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.volume = this.config.volume;

    // Persist to user settings if userName is available
    if (typeof window !== 'undefined' && (window as any).currentUserName) {
      try {
        updateSoundSettings((window as any).currentUserName, {
          enabled: this.config.enabled,
          volume: this.config.volume
        });
      } catch (error) {
        console.warn('Failed to persist sound settings:', error);
      }
    }

    // Notify listeners of config change
    this.emitConfigChange();
  }

  /**
   * Get current configuration
   */
  getConfig(): SoundConfig {
    return { ...this.config };
  }

  /**
   * Toggle mute/unmute
   */
  toggleMute(): boolean {
    this.config.enabled = !this.config.enabled;
    this.emitConfigChange();
    return this.config.enabled;
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume: number): void {
    if (volume < 0 || volume > 1) {
      console.warn('Volume must be between 0 and 1');
      return;
    }
    this.config.volume = volume;
    this.volume = volume;
    this.emitConfigChange();
  }

  /**
   * Event emitter for configuration changes
   */
  private listeners: Array<(config: SoundConfig) => void> = [];

  onConfigChange(callback: (config: SoundConfig) => void): () => void {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private emitConfigChange(): void {
    this.listeners.forEach(callback => callback(this.config));
  }

  /**
   * Test if sounds are working
   */
  async testSound(): Promise<void> {
    await this.playSound({ type: 'keypress', variation: 'medium' });
  }

  /**
   * Dispose resources
   */
  dispose(): void {
    this.sounds.forEach(audio => {
      audio.pause();
      if (audio.parentNode) {
        audio.parentNode.removeChild(audio);
      }
    });
    this.sounds.clear();
    this.listeners.length = 0;

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Global instance for the application
let soundManagerInstance: SoundManager | null = null;

export function getSoundManager(): SoundManager {
  if (!soundManagerInstance) {
    soundManagerInstance = new SoundManager();
  }
  return soundManagerInstance;
}

export function resetSoundManager(newConfig?: SoundConfig): SoundManager {
  if (soundManagerInstance) {
    soundManagerInstance.dispose();
  }
  soundManagerInstance = new SoundManager(newConfig);
  return soundManagerInstance;
}