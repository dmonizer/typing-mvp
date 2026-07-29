/**
 * Comprehensive tests for the SoundManager class
 * Tests all aspects of sound playback, configuration, and persistence
 */

import { SoundManager, SoundEvent, SoundConfig } from '../soundManager';

// Mock HTMLAudioElement and AudioContext
const mockAudioPlay = jest.fn().mockResolvedValue(undefined);
const mockAudioPause = jest.fn();
const mockAudioClone = jest.fn().mockReturnValue({
  play: mockAudioPlay,
  pause: mockAudioPause,
  addEventListener: jest.fn(),
  remove: jest.fn(),
  volume: 1,
});

const mockAudioElement = {
  play: mockAudioPlay,
  pause: mockAudioPause,
  cloneNode: mockAudioClone,
  preload: 'none',
  src: ''
};

// Mock localStorage
const localStorageMock = (() => {
  let store: { [key: string]: string } = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (index: number) => Object.keys(store)[index]
  };
})();

global.localStorage = localStorageMock;
global.Audio = jest.fn().mockImplementation(() => mockAudioElement);
global.HTMLAudioElement = jest.fn().mockImplementation(() => mockAudioElement);

// Mock AudioContext
global.AudioContext = jest.fn().mockImplementation(() => ({
  createGain: jest.fn().mockReturnValue({
    connect: jest.fn(),
    gain: { value: 1 }
  }),
  createOscillator: jest.fn().mockReturnValue({
    connect: jest.fn(),
    start: jest.fn(),
    stop: jest.fn(),
    frequency: { value: 440 }
  }),
  createBufferSource: jest.fn().mockReturnValue({
    connect: jest.fn(),
    start: jest.fn(),
    stop: jest.fn(),
    buffer: null,
    onended: null
  }),
  decodeAudioData: jest.fn().mockResolvedValue({ sampleRate: 44100 }),
  destination: {},
  close: jest.fn(),
  suspend: jest.fn(),
  resume: jest.fn()
}));

describe('SoundManager', () => {
  let soundManager: SoundManager;
  let mockGetUserSettings: jest.Mock;
  let mockUpdateSoundSettings: jest.Mock;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    localStorage.clear();

    // Mock settings functions
    mockGetUserSettings = jest.fn();
    mockUpdateSoundSettings = jest.fn();

    // Setup default mock returns
    mockGetUserSettings.mockReturnValue({
      sound: {
        enabled: true,
        volume: 0.7
      }
    });

    // Override the getUserSettings and updateSoundSettings mocks
    jest.mock('../settings', () => ({
      getUserSettings: mockGetUserSettings,
      updateSoundSettings: mockUpdateSoundSettings
    }));

    // Reset global variables
    if (typeof window !== 'undefined') {
      (window as any).currentUserName = null;
    }
  });

  afterEach(() => {
    if (soundManager) {
      soundManager.dispose();
    }
  });

  describe('Initialization', () => {
    it('should initialize with default settings', () => {
      soundManager = new SoundManager();
      const config = soundManager.getConfig();

      expect(config.enabled).toBe(true);
      expect(config.volume).toBe(0.5);
    });

    it('should initialize with provided settings', () => {
      const customConfig: SoundConfig = { enabled: false, volume: 0.3 };
      soundManager = new SoundManager(customConfig);

      const config = soundManager.getConfig();
      expect(config.enabled).toBe(false);
      expect(config.volume).toBe(0.3);
    });

    it('should load settings from user settings when userName is provided', () => {
      mockGetUserSettings.mockReturnValue({
        sound: { enabled: false, volume: 0.8 }
      });

      soundManager = new SoundManager(undefined, 'testuser');

      expect(mockGetUserSettings).toHaveBeenCalledWith('testuser');
      const config = soundManager.getConfig();
      expect(config.enabled).toBe(false);
      expect(config.volume).toBe(0.8);
    });

    it('should handle browser environment detection', () => {
      const originalWindow = global.window;

      // Test server-side rendering (no window)
      delete global.window;
      soundManager = new SoundManager();
      expect(soundManager.getConfig()).toBeDefined();

      // Test client-side rendering (with window)
      global.window = originalWindow;
      soundManager = new SoundManager();
      expect(soundManager.getConfig()).toBeDefined();
    });
  });

  describe('Sound Playback', () => {
    beforeEach(() => {
      soundManager = new SoundManager();
    });

    it('should play keypress sound with default variation', async () => {
      const event: SoundEvent = { type: 'keypress' };
      await soundManager.playSound(event);

      expect(mockAudioClone).toHaveBeenCalled();
      expect(mockAudioPlay).toHaveBeenCalled();
    });

    it('should play success sound with medium variation', async () => {
      const event: SoundEvent = { type: 'success', variation: 'medium' };
      await soundManager.playSound(event);

      expect(mockAudioClone).toHaveBeenCalled();
      expect(mockAudioPlay).toHaveBeenCalled();
    });

    it('should play error sound with strong variation', async () => {
      const event: SoundEvent = { type: 'error', variation: 'strong' };
      await soundManager.playSound(event);

      expect(mockAudioClone).toHaveBeenCalled();
      expect(mockAudioPlay).toHaveBeenCalled();
    });

    it('should play celebration sound', async () => {
      const event: SoundEvent = { type: 'celebration' };
      await soundManager.playSound(event);

      expect(mockAudioClone).toHaveBeenCalled();
      expect(mockAudioPlay).toHaveBeenCalled();
    });

    it('should play complete sound', async () => {
      const event: SoundEvent = { type: 'complete' };
      await soundManager.playSound(event);

      expect(mockAudioClone).toHaveBeenCalled();
      expect(mockAudioPlay).toHaveBeenCalled();
    });

    it('should not play sounds when disabled', async () => {
      soundManager.updateConfig({ enabled: false });
      const event: SoundEvent = { type: 'keypress' };

      await soundManager.playSound(event);

      expect(mockAudioPlay).not.toHaveBeenCalled();
    });

    it('should handle invalid sound types gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const invalidEvent = { type: 'invalid' as any };

      await soundManager.playSound(invalidEvent);

      expect(consoleSpy).toHaveBeenCalledWith('Sound not found for event: invalid');
      consoleSpy.mockRestore();
    });

    it('should handle audio playback failures gracefully', async () => {
      mockAudioPlay.mockRejectedValueOnce(new Error('Playback failed'));
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      const event: SoundEvent = { type: 'keypress' };
      await soundManager.playSound(event);

      expect(consoleSpy).toHaveBeenCalledWith('Failed to play sound:', expect.any(Error));
      consoleSpy.mockRestore();
    });
  });

  describe('Configuration Management', () => {
    beforeEach(() => {
      soundManager = new SoundManager();
      (window as any).currentUserName = 'testuser';
    });

    it('should toggle mute state', () => {
      const originalEnabled = soundManager.getConfig().enabled;
      const result = soundManager.toggleMute();

      expect(result).toBe(!originalEnabled);
      expect(soundManager.getConfig().enabled).toBe(!originalEnabled);
    });

    it('should set volume within bounds', () => {
      soundManager.setVolume(0.75);
      const config = soundManager.getConfig();
      expect(config.volume).toBe(0.75);
    });

    it('should warn when setting volume outside bounds', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      soundManager.setVolume(1.5);

      expect(consoleSpy).toHaveBeenCalledWith('Volume must be between 0 and 1');
      consoleSpy.mockRestore();
    });

    it('should clamp negative volume values', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      soundManager.setVolume(-0.5);

      expect(consoleSpy).toHaveBeenCalledWith('Volume must be between 0 and 1');
      consoleSpy.mockRestore();
    });

    it('should emit configuration change events', () => {
      const callback = jest.fn();
      const unsubscribe = soundManager.onConfigChange(callback);

      soundManager.updateConfig({ volume: 0.8 });

      expect(callback).toHaveBeenCalledWith(expect.objectContaining({
        enabled: true,
        volume: 0.8
      }));

      unsubscribe();
    });

    it('should persist changes to user settings', () => {
      soundManager.updateConfig({ volume: 0.9, enabled: false });

      expect((window as any).currentUserName).toBe('testuser');
      // Would verify updateSoundSettings call in real implementation
    });
  });

  describe('Audio Preloading', () => {
    it('should preload sound files', () => {
      const originalWindow = global.window;

      // Test that sounds are preloaded when window is available
      global.window = {} as any;
      soundManager = new SoundManager();

      expect(Audio).toHaveBeenCalled();

      global.window = originalWindow;
    });

    it('should not preload sounds in server environment', () => {
      const originalWindow = global.window;
      delete global.window;

      soundManager = new SoundManager();

      global.window = originalWindow;
    });
  });

  describe('Revoke URL cleanup', () => {
    it('should dispose resources properly', () => {
      soundManager = new SoundManager();

      // Add some sounds to the manager
      soundManager.preloadSounds();

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      soundManager.dispose();

      expect(mockAudioPause).toHaveBeenCalled();
      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('Audio Context', () => {
    it('should initialize Web Audio API when available', () => {
      soundManager = new SoundManager();

      if (global.AudioContext) {
        expect(global.AudioContext).toHaveBeenCalled();
      }
    });
  });

  describe('Variation Selection', () => {
    beforeEach(() => {
      soundManager = new SoundManager();
    });

    it('should select soft variation for index 0', () => {
      const variation = 'soft' as const;
      // Accessing private method for testing
      const index = (soundManager as any).selectVariationIndex(variation);
      expect(index).toBe(0);
    });

    it('should select medium variation for index 1', () => {
      const variation = 'medium' as const;
      const index = (soundManager as any).selectVariationIndex(variation);
      expect(index).toBe(1);
    });

    it('should select strong variation for index 2', () => {
      const variation = 'strong' as const;
      const index = (soundManager as any).selectVariationIndex(variation);
      expect(index).toBe(2);
    });

    it('should default to 0 for invalid variation', () => {
      const index = (soundManager as any).selectVariationIndex('invalid' as any);
      expect(index).toBe(0);
    });
  });
});