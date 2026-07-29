/**
 * User Settings Component
 * Provides comprehensive settings management for sound and other preferences
 */

'use client';

import React, { useEffect, useState } from 'react';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';
import { SoundSettings } from './SoundControls';
import { getUserSettings, updateUserSettings, UserSettings as SettingsType } from '@/lib/settings';

interface UserSettingsProps {
  userName: string;
  onClose?: () => void;
  minimal?: boolean;
}

export const UserSettings: React.FC<UserSettingsProps> = ({
  userName,
  onClose,
  minimal = false
}) => {
  const [settings, setSettings] = useState<SettingsType>(() => getUserSettings(userName));
  const [hasChanges, setHasChanges] = useState(false);
  const [showSettings, setShowSettings] = useState(!minimal);

  useEffect(() => {
    const currentSettings = getUserSettings(userName);
    setSettings(currentSettings);
  }, [userName]);

  const updateSoundConfig = (soundUpdates: Partial<SettingsType['sound']>) => {
    const updatedSettings = {
      ...settings,
      sound: {
        ...settings.sound,
        ...soundUpdates
      }
    };

    setSettings(updatedSettings);
    setHasChanges(true);
  };

  const updateKeyboardConfig = (keyboardUpdates: Partial<SettingsType['keyboard']>) => {
    const updatedSettings = {
      ...settings,
      keyboard: {
        ...settings.keyboard,
        ...keyboardUpdates
      }
    };

    setSettings(updatedSettings);
    setHasChanges(true);
  };

  const saveSettings = () => {
    updateUserSettings(userName, settings);
    setHasChanges(false);
    if (onClose) onClose();
  };

  const resetSettings = () => {
    setSettings(getUserSettings(userName));
    setHasChanges(false);
  };

  const closeSettings = () => {
    if (hasChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to close?')) {
        setSettings(getUserSettings(userName));
        setHasChanges(false);
        if (onClose) onClose();
      }
    } else {
      if (onClose) onClose();
    }
  };

  if (minimal) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 rounded-full hover:bg-white/20 transition-all duration-200"
          title="Settings"
        >
          <Cog6ToothIcon className="w-5 h-5 text-gray-300" />
        </button>

        {showSettings && (
          <div className="absolute top-full right-0 mt-2 w-80 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-50">
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-100">Settings</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-sm text-gray-400 hover:text-gray-200"
                >
                  ✕
                </button>
              </div>

              <div className="border-t border-gray-700 pt-4">
                <SoundSettings minimalsound />
              </div>

              {hasChanges && (
                <div className="flex gap-2">
                  <button
                    onClick={saveSettings}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={resetSettings}
                    className="px-3 py-2 bg-gray-600 text-white text-sm rounded-md hover:bg-gray-700 transition-colors"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">Settings</h2>

      <div className="bg-gray-800 rounded-lg p-6 space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-100 mb-4">Sound Configuration</h3>
          <SoundSettings compact />
        </div>

        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-lg font-medium text-gray-100 mb-4">Advanced Options</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label htmlFor="error-mute" className="text-sm text-gray-300">
                Mute on typing errors
              </label>
              <button
                type="button"
                onClick={() => updateSoundConfig({ muteOnError: !settings.sound.muteOnError })}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  settings.sound.muteOnError
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-gray-600 text-white hover:bg-gray-700'
                }`}
              >
                {settings.sound.muteOnError ? 'On' : 'Off'}
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="keypress-variation" className="text-sm text-gray-300">
                Keypress Sound Style
              </label>
              <select
                id="keypress-variation"
                value={settings.sound.keypressVariation}
                onChange={(e) => updateSoundConfig({ keypressVariation: e.target.value as 'soft' | 'medium' | 'strong' })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-100 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="soft">Soft</option>
                <option value="medium">Medium</option>
                <option value="strong">Strong</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={saveSettings}
          disabled={!hasChanges}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Save Settings
        </button>
        <button
          onClick={resetSettings}
          className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
        >
          Reset
        </button>
        {onClose && (
          <button
            onClick={closeSettings}
            className="px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
};