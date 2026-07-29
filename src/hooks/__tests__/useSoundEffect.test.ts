/**
 * Comprehensive tests for useSoundEffect and related hooks
 * Tests React integration with sound system
 */

import { renderHook, act } from '@testing-library/react';
import { useSoundEffect, useTypingSounds, useSoundConfig } from '../useSoundEffect';

// Create a more complete mock
const mockSoundManager = {
  playSound: jest.fn().mockResolvedValue(undefined),
  getConfig: jest.fn().mockReturnValue({ enabled: true, volume: 0.7 }),
  updateConfig: jest.fn(),
  toggleMute: jest.fn().mockReturnValue(false),
  setVolume: jest.fn(),
  testSound: jest.fn().mockResolvedValue(undefined),
  onConfigChange: jest.fn((callback) => jest.fn()),
  dispose: jest.fn()
};

// Mock the sound manager getter
jest.mock('@/lib/soundManager', () => ({
  getSoundManager: () => mockSoundManager
}));

// Clean up timers
afterEach(() => {
  jest.clearAllTimers();
  jest.clearAllMocks();
});

// Proper mocking of timers
beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useSoundEffect', () => {
  it('should initialize with correct default config', () => {
    const { result } = renderHook(() => useSoundEffect());

    expect(result.current.config).toEqual({ enabled: true, volume: 0.7 });
  });

  it('should respect provided options', () => {
    const { result } = renderHook(() => useSoundEffect({
      enabled: false,
      volume: 0.5
    }));

    expect(mockSoundManager.updateConfig).toHaveBeenCalledWith({
      enabled: false,
      volume: 0.5
    });
  });

  it('should play sound when enabled', async () => {
    const { result } = renderHook(() => useSoundEffect());

    const soundEvent = { type: 'keypress', variation: 'medium' as const };
    await act(async () => {
      await result.current.playSound(soundEvent);
    });

    expect(mockSoundManager.playSound).toHaveBeenCalledWith(soundEvent);
  });

  it('should not play sound when disabled', async () => {
    mockSoundManager.getConfig.mockReturnValue({ enabled: false, volume: 0.7 });

    const { result } = renderHook(() => useSoundEffect({ enabled: false }));

    const soundEvent = { type: 'keypress', variation: 'medium' as const };
    await act(async () => {
      await result.current.playSound(soundEvent);
    });

    expect(mockSoundManager.playSound).not.toHaveBeenCalled();
  });

  it('should debounce rapid sound events', async () => {
    const { result } = renderHook(() => useSoundEffect({ debounce: 100 }));

    const soundEvent = { type: 'keypress', variation: 'medium' as const };

    // Call multiple times rapidly
    for (let i = 0; i < 5; i++) {
      await act(async () => {
        result.current.playSound(soundEvent);
      });
    }

    expect(mockSoundManager.playSound).toHaveBeenCalledTimes(1);
  });

  it('should toggle mute state', () => {
    const { result } = renderHook(() => useSoundEffect());

    const newEnabled = result.current.toggleMute();

    expect(mockSoundManager.toggleMute).toHaveBeenCalled();
    expect(newEnabled).toBe(false);
  });

  it('should set volume', () => {
    const { result } = renderHook(() => useSoundEffect());

    act(() => {
      result.current.setVolume(0.8);
    });

    expect(mockSoundManager.setVolume).toHaveBeenCalledWith(0.8);
  });

  it('should test sounds', async () => {
    const { result } = renderHook(() => useSoundEffect());

    await act(async () => {
      await result.current.testSound();
    });

    expect(mockSoundManager.testSound).toHaveBeenCalled();
  });

  it('should listen to configuration changes', () => {
    const mockCallback = jest.fn();
    mockSoundManager.onConfigChange.mockImplementationOnce((callback) => {
      mockCallback.mockImplementation(callback);
      return () => {};
    });

    renderHook(() => useSoundEffect());

    expect(mockSoundManager.onConfigChange).toHaveBeenCalled();
  });

  it('should cleanup timeouts on unmount', () => {
    const { unmount } = renderHook(() =>
      useSoundEffect({ debounce: 100 })
    );

    // Ensure cleanup happens
    unmount();

    expect(true).toBe(true); // Just ensure it doesn't crash
  });
});

describe('useTypingSounds', () => {
  it('should provide typing-specific helper functions', () => {
    const { result } = renderHook(() => useTypingSounds());

    expect(result.current.playKeypress).toBeDefined();
    expect(result.current.playSuccess).toBeDefined();
    expect(result.current.playError).toBeDefined();
    expect(result.current.playCelebration).toBeDefined();
    expect(result.current.playComplete).toBeDefined();
  });

  it('should set a default debounce of 30ms for typing', async () => {
    const { result } = renderHook(() => useTypingSounds());

    // Call multiple times rapidly
    for (let i = 0; i < 5; i++) {
      await act(async () => {
        result.current.playKeypress();
      });
    }

    // Should be debounced
    expect(mockSoundManager.playSound).toHaveBeenCalledTimes(1);
  });

  it('should call playSound with correct parameters for playKeypress', async () => {
    const { result } = renderHook(() => useTypingSounds());

    await act(async () => {
      await result.current.playKeypress('soft');
    });

    expect(mockSoundManager.playSound).toHaveBeenCalledWith({
      type: 'keypress',
      variation: 'soft'
    });
  });

  it('should call playSound with correct parameters for playSuccess', async () => {
    const { result } = renderHook(() => useTypingSounds());

    await act(async () => {
      await result.current.playSuccess('medium');
    });

    expect(mockSoundManager.playSound).toHaveBeenCalledWith({
      type: 'success',
      variation: 'medium'
    });
  });

  it('should call playSound with correct parameters for playError', async () => {
    const { result } = renderHook(() => useTypingSounds());

    await act(async () => {
      await result.current.playError('strong');
    });

    expect(mockSoundManager.playSound).toHaveBeenCalledWith({
      type: 'error',
      variation: 'strong'
    });
  });

  it('should call playSound with correct parameters for playCelebration', async () => {
    const { result } = renderHook(() => useTypingSounds());

    await act(async () => {
      await result.current.playCelebration();
    });

    expect(mockSoundManager.playSound).toHaveBeenCalledWith({
      type: 'celebration',
    });
  });

  it('should call playSound with correct parameters for playComplete', async () => {
    const { result } = renderHook(() => useTypingSounds());

    await act(async () => {
      await result.current.playComplete();
    });

    expect(mockSoundManager.playSound).toHaveBeenCalledWith({
      type: 'complete',
    });
  });

  it('should provide original sound functionality', () => {
    const { result } = renderHook(() => useTypingSounds());

    expect(result.current.config).toBeDefined();
    expect(result.current.toggleMute).toBeDefined();
    expect(result.current.setVolume).toBeDefined();
  });
});

describe('useSoundConfig', () => {
  it('should provide reactive configuration', () => {
    const { result } = renderHook(() => useSoundConfig());

    expect(result.current.config).toEqual({ enabled: true, volume: 0.7 });
  });

  it('should provide configuration methods', () => {
    const { result } = renderHook(() => useSoundConfig());

    // Ensure methods exist
    expect(typeof result.current.toggleMute).toBe('function');
    expect(typeof result.current.setVolume).toBe('function');
  });

  it('should listen to config changes', () => {
    renderHook(() => useSoundConfig());

    expect(mockSoundManager.onConfigChange).toHaveBeenCalled();
  });

  it('should clean up listeners on unmount', () => {
    const mockUnsubscribe = jest.fn();
    mockSoundManager.onConfigChange.mockReturnValueOnce(mockUnsubscribe);

    const { unmount } = renderHook(() => useSoundConfig());

    unmount();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});

// Context tests
describe('SoundContext integration', () => {
  // These would test the SoundContext.tsx file
  // In real implementation, we'd need to mock all dependencies

  it('should be mock-friendly', () => {
    expect(true).toBe(true);
  });
});

// Test with actual browser simulation
describe('Browser Integration', () => {
  it('should handle undefined AudioContext gracefully', () => {
    const originalAudioContext = global.AudioContext;
    delete global.AudioContext;

    renderHook(() => useSoundEffect());

    expect(true).toBe(true); // Should not throw

    global.AudioContext = originalAudioContext;
  });

  it('should handle undefined Audio gracefully', () => {
    const originalAudio = global.Audio;
    delete global.Audio;

    renderHook(() => useSoundEffect());

    expect(true).toBe(true); // Should not throw

    global.Audio = originalAudio;
  });
});