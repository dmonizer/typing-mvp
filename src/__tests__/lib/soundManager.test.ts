/**
 * @jest-environment jsdom
 */
import { SoundManager, SoundEvent } from '../../lib/soundManager';

// Mock HTMLAudioElement
class MockAudio {
  volume = 1;
  preload = '';
  cloneNode = jest.fn().mockReturnValue({
    volume: 1,
    play: jest.fn().mockResolvedValue(undefined),
    addEventListener: jest.fn((event, callback) => {
      if (event === 'ended') {
        setTimeout(() => callback(), 10);
      }
    }),
    remove: jest.fn()
  });
  play = jest.fn().mockResolvedValue(undefined);
  pause = jest.fn();
  addEventListener = jest.fn();
  removeEventListener = jest.fn();
  remove = jest.fn();

  static mockClear() {
    MockAudio.prototype.play.mockClear();
    MockAudio.prototype.pause.mockClear();
    MockAudio.prototype.addEventListener.mockClear();
    MockAudio.prototype.removeEventListener.mockClear();
    MockAudio.prototype.remove.mockClear();
    MockAudio.prototype.cloneNode.mockClear();
  }
}

describe('Sound System', () => {
  let soundManager: SoundManager;
  let originalAudio: typeof HTMLAudioElement;

  beforeAll(() => {
    // Mock HTMLAudioElement
    originalAudio = window.HTMLAudioElement;
    (window as any).HTMLAudioElement = MockAudio as any;

    // Mock AudioContext
    (window as any).AudioContext = jest.fn().mockImplementation(() => ({
      close: jest.fn()
    }));
  });

  afterAll(() => {
    // Restore original HTMLAudioElement
    window.HTMLAudioElement = originalAudio;
  });

  beforeEach(() => {
    MockAudio.mockClear();
    soundManager = new SoundManager({ enabled: true, volume: 0.5 });
  });

  afterEach(() => {
    soundManager.dispose();
  });

  describe('SoundManager Initialization', () => {
    it('should initialize with default configuration', () => {
      const manager = new SoundManager();

      expect(manager.getConfig()).toEqual({ enabled: true, volume: 0.5 });
    });

    it('should initialize with custom configuration', () => {
      const config = { enabled: false, volume: 0.8 };
      const manager = new SoundManager(config);

      expect(manager.getConfig()).toEqual(config);
    });

    it('should initialize audio context when available', () => {
      expect(soundManager).toBeDefined();
    });
  });

  describe('Sound Playback', () => {
    it('should play sound successfully', async () => {
      const event: SoundEvent = { type: 'keypress' };

      await soundManager.playSound(event);

      // Should create audio instance and play it
      expect(MockAudio.prototype.cloneNode).toHaveBeenCalled();
    });

    it('should not play sound when disabled', async () => {
      soundManager.updateConfig({ enabled: false });
      const event: SoundEvent = { type: 'success' };

      await soundManager.playSound(event);

      // Should resolve immediately without playing
      expect(MockAudio.prototype.cloneNode).not.toHaveBeenCalled();
    });

    it('should not play sound when volume is zero', async () => {
      soundManager.updateConfig({ volume: 0 });
      const event: SoundEvent = { type: 'error' };

      await soundManager.playSound(event);

      // Should resolve immediately without playing
      expect(MockAudio.prototype.cloneNode).not.toHaveBeenCalled();
    });

    it('should play sound with variations', async () => {
      const event: SoundEvent = { type: 'keypress', variation: 'medium' };

      await soundManager.playSound(event);

      expect(MockAudio.prototype.cloneNode).toHaveBeenCalled();
    });

    it('should handle missing sound files gracefully', async () => {
      const event: SoundEvent = { type: 'nonexistent' as any };

      await expect(soundManager.playSound(event)).resolves.toBeUndefined();
    });
  });

  describe('Configuration Management', () => {
    it('should update sound configuration', () => {
      const newConfig = { enabled: false, volume: 0.3 };

      soundManager.updateConfig(newConfig);

      expect(soundManager.getConfig()).toEqual(newConfig);
    });

    it('should toggle mute status', () => {
      const initialEnabled = soundManager.getConfig().enabled;

      const newEnabled = soundManager.toggleMute();

      expect(newEnabled).toBe(!initialEnabled);
      expect(soundManager.getConfig().enabled).toBe(!initialEnabled);
    });

    it('should set volume within valid range', () => {
      soundManager.setVolume(0.7);

      expect(soundManager.getConfig().volume).toBe(0.7);
    });

    it('should warn when setting volume outside valid range', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      soundManager.setVolume(1.5); // Above max
      soundManager.setVolume(-0.5); // Below min

      expect(consoleSpy).toHaveBeenCalledTimes(2);
      consoleSpy.mockRestore();
    });
  });

  describe('Event Handling', () => {
    it('should notify listeners of config changes', () => {
      const listener = jest.fn();
      const unsubscribe = soundManager.onConfigChange(listener);

      soundManager.setVolume(0.8);

      expect(listener).toHaveBeenCalledWith({ enabled: true, volume: 0.8 });

      unsubscribe();
    });

    it('should remove listeners properly', () => {
      const listener = jest.fn();
      const unsubscribe = soundManager.onConfigChange(listener);

      unsubscribe();
      soundManager.setVolume(0.6);

      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('Resource Management', () => {
    it('should dispose resources properly', () => {
      const mockAudioInstance = new MockAudio();
      jest.spyOn(soundManager as any, 'sounds', 'get').mockReturnValue(
        new Map([['test', mockAudioInstance as any]])
      );

      soundManager.dispose();

      expect(mockAudioInstance.pause).toHaveBeenCalled();
      expect(mockAudioInstance.remove).toHaveBeenCalled();
    });

    it('should close audio context on dispose', () => {
      const closeSpy = jest.fn();
      (soundManager as any).audioContext = { close: closeSpy };

      soundManager.dispose();

      expect(closeSpy).toHaveBeenCalled();
    });

    it('should reset sound manager with new config', () => {
      const oldManager = soundManager;
      const newConfig = { enabled: false, volume: 0.2 };

      const newManager = (soundManager.constructor as any).resetSoundManager(newConfig);

      expect(newManager).not.toBe(oldManager);
      expect(newManager.getConfig()).toEqual(newConfig);
    });
  });

  describe('Sound Preloading', () => {
    it('should preload sounds on initialization', () => {
      // Preloading happens in constructor, so we check if audio elements were created
      expect(MockAudio.prototype.addEventListener).toHaveBeenCalled();
    });
  });
});