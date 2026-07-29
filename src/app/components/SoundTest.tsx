/**
 * Sound Test Component
 * Comprehensive testing component for all sound effects
 */

'use client';

import React, { useState } from 'react';
import { useSoundEffect } from '@/hooks/useSoundEffect';
import { SoundControls } from './SoundControls';
import { VolumeSlider } from './VolumeSlider';
import { PlayIcon, PauseIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

export const SoundTest: React.FC = () => {
  const soundEffects = useSoundEffect();
  const [isTesting, setIsTesting] = useState(false);
  const [testSequence, setTestSequence] = useState<number[]>([]);

  const sounds = [
    { type: 'keypress' as const, label: 'Key Press', variations: ['soft', 'medium', 'strong'] },
    { type: 'success' as const, label: 'Success', variations: ['soft', 'medium', 'strong'] },
    { type: 'error' as const, label: 'Error', variations: ['soft', 'medium', 'strong'] },
    { type: 'celebration' as const, label: 'Celebration' },
    { type: 'complete' as const, label: 'Complete' },
  ];

  const testIndividualSound = async (type: 'keypress' | 'success' | 'error' | 'celebration' | 'complete', variation?: 'soft' | 'medium' | 'strong') => {
    await soundEffects.playSound({ type, variation });
  };

  const testSequenceRunner = async () => {
    if (isTesting) return;
    setIsTesting(true);

    const sequence = [
      { type: 'keypress' as const, variation: 'medium' as const },
      { delay: 200 },
      { type: 'success' as const, variation: 'medium' as const },
      { delay: 300 },
      { type: 'keypress' as const, variation: 'soft' as const },
      { delay: 150 },
      { type: 'error' as const, variation: 'soft' as const },
      { delay: 500 },
      { type: 'success' as const, variation: 'strong' as const },
      { delay: 400 },
      { type: 'complete' as const },
      { delay: 300 },
      { type: 'celebration' as const }
    ];

    for (const item of sequence) {
      if ('delay' in item) {
        await new Promise(resolve => setTimeout(resolve, item.delay));
      } else {
        await testIndividualSound(item.type, item.variation);
      }
    }

    setIsTesting(false);
  };

  const testVolumeLevels = async () => {
    const originalVolume = soundEffects.config.volume;

    // Test at different volume levels
    const steps = [0.1, 0.3, 0.7, 1.0];

    for (const level of steps) {
      soundEffects.setVolume(level);
      await new Promise(resolve => setTimeout(resolve, 500));
      await soundEffects.testSound();
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    // Restore original volume
    soundEffects.setVolume(originalVolume);
  };

  const rapidFireTest = async () => {
    // Test rapid keypress sounds
    const words = ['hello', 'world', 'typing', 'speed'];

    for (const word of words) {
      for (const char of word) {
        await soundEffects.playSound({ type: 'keypress' as const, variation: 'medium' });
        await new Promise(resolve => setTimeout(resolve, 80));
      }
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-900 text-white rounded-lg space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">🎵 Sound Effects Test</h2>
        <p className="text-gray-400">Test all audio features and configure your sound settings</p>
      </div>

      <div className="bg-gray-800 rounded-lg p-6 space-y-4">
        <h3 className="text-xl font-semibold mb-4">Current Settings</h3>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-gray-300">Enabled: </span>
            <span className={soundEffects.config.enabled ? 'text-green-400' : 'text-red-400'}>
              {soundEffects.config.enabled ? 'ON' : 'OFF'}
            </span>
          </div>
          <div>
            <span className="text-gray-300">Volume: </span>
            <span className="text-blue-400">{Math.round(soundEffects.config.volume * 100)}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Individual Sound Tests */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Individual Sounds</h3>
          <div className="space-y-4">
            {sounds.map((sound) => (
              <div key={sound.type} className="space-y-2">
                <h4 className="text-md font-medium text-gray-300">{sound.label}</h4>
                <div className="flex gap-2">
                  {sound.variations ? (
                    sound.variations.map((variation) => (
                      <button
                        key={variation}
                        onClick={() => testIndividualSound(sound.type, variation)}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                        title={`${sound.label} (${variation})`}
                      >
                        {variation}
                      </button>
                    ))
                  ) : (
                    <button
                      onClick={() => testIndividualSound(sound.type)}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                      title={sound.label}
                    >
                      Play
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Tests */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>

          <div className="space-y-4">
            <button
              onClick={testSequenceRunner}
              disabled={isTesting}
              className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              <PlayIcon className="w-5 h-5 inline mr-2" />
              Run Sound Sequence
              {isTesting && '...'}
            </button>

            <button
              onClick={testVolumeLevels}
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Test Volume Levels
            </button>

            <button
              onClick={rapidFireTest}
              className="w-full px-4 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              Rapid Fire Test
            </button>

            <button
              onClick={soundEffects.toggleMute}
              className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <PauseIcon className="w-5 h-5 inline mr-2" />
              Toggle Mute
            </button>

            <button
              onClick={() => soundEffects.setVolume(0.7)}
              className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <ArrowPathIcon className="w-5 h-5 inline mr-2" />
              Reset Volume
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold mb-4">Controls</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-medium text-gray-300 mb-3">Basic Controls</h4>
            <SoundControls size="md" showLabel={true} />
          </div>

          <div>
            <h4 className="text-md font-medium text-gray-300 mb-3">Fine Volume Control</h4>
            <VolumeSlider size="md" showNumbers={true} showIcons={true} />
          </div>
        </div>
      </div>

      <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4">
        <h4 className="text-yellow-200 font-semibold mb-2">🛠️ Testing Notes</h4>
        <ul className="text-yellow-100 text-sm space-y-1">
          <li>• Use different volume levels to test audio responsiveness</li>
          <li>• Individual sound tests show variation differences</li>
          <li>• Volume levels test runs through 10%, 30%, 70%, 100%</li>
          <li>• Rapid fire test simulates real typing scenarios</li>
          <li>• Sound sequence provides guided tour of all effects</li>
          <li>• Toggle mute to verify all sounds respect mute setting</li>
        </ul>
      </div>
    </div>
  );
};