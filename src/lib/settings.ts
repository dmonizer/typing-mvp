/**
 * User settings management for browser-based storage
 * Handles sound configuration and other user preferences using localStorage
 */

import { UserSettings } from '../types/data';

export const DEFAULT_USER_SETTINGS: UserSettings = {
  sound: {
    enabled: true,
    volume: 0.7,
    muteOnError: false,
    keypressVariation: 'medium'
  },
  keyboard: {
    style: 'pixel-art',
    showFingerLegends: true,
    showFingerIndicators: true,
    showNextKey: true
  }
};

const STORAGE_KEY = 'typing-mvp-user-settings';

/**
 * Get user settings from localStorage
 */
export function getUserSettings(userName: string): UserSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_USER_SETTINGS;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_USER_SETTINGS;
    }

    const allSettings = JSON.parse(stored) as Record<string, UserSettings>;
    const userSettings = allSettings[userName] || DEFAULT_USER_SETTINGS;

    // Ensure all required properties exist (for backward compatibility)
    return {
      ...DEFAULT_USER_SETTINGS,
      ...userSettings,
      sound: {
        ...DEFAULT_USER_SETTINGS.sound,
        ...userSettings.sound
      }
    };
  } catch (error) {
    console.warn('Failed to load user settings:', error);
    return DEFAULT_USER_SETTINGS;
  }
}

/**
 * Update user settings in localStorage
 */
export function updateUserSettings(userName: string, updates: Partial<UserSettings>): UserSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_USER_SETTINGS;
  }

  try {
    const currentSettings = getUserSettings(userName);
    const updatedSettings = {
      ...currentSettings,
      ...updates,
      sound: {
        ...currentSettings.sound,
        ...updates.sound
      }
    };

    const existingSettings = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    existingSettings[userName] = updatedSettings;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existingSettings));

    return updatedSettings;
  } catch (error) {
    console.warn('Failed to save user settings:', error);
    return DEFAULT_USER_SETTINGS;
  }
}

/**
 * Update sound settings specifically
 */
export function updateSoundSettings(
  userName: string,
  soundUpdates: Partial<UserSettings['sound']>
): UserSettings['sound'] {
  const currentSettings = getUserSettings(userName);
  const updatedSound = {
    ...currentSettings.sound,
    ...soundUpdates
  };

  updateUserSettings(userName, { sound: updatedSound });
  return updatedSound;
}

/**
 * Reset user settings to default
 */
export function resetUserSettings(userName: string): UserSettings {
  const updatedSettings = DEFAULT_USER_SETTINGS;
  updateUserSettings(userName, updatedSettings);
  return updatedSettings;
}

/**
 * Get all users with settings (simplified for browser storage)
 */
export function getAllUserSettings(): Record<string, UserSettings> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.warn('Failed to load all user settings:', error);
    return {};
  }
}