/**
 * Enhanced Sound Test Page
 * Visual interface for comprehensive sound testing
 */

'use client';

import React, { useState, useEffect } from 'react';
import { SoundManager, SoundEvent } from '@/lib/soundManager';
import { SoundTest } from '@/app/components/SoundTest';
import { SoundControls, SoundSettings } from '@/app/components/SoundControls';

interface SoundTestResult {
  testName: string;
  passed: boolean;
  notes?: string;
}

export default function SoundTestPage() {
  const [soundManager] = useState(() => new SoundManager());
  const [testResults, setTestResults] = useState<SoundTestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runSoundTests = async () => {
    setIsRunning(true);
    setTestResults([]);

    const results: SoundTestResult[] = [];

    // Test 1: Audio Context Creation
    try {
      results.push({
        testName: 'Audio Context Creation',
        passed: typeof window !== 'undefined' && 'AudioContext' in window,
        notes: 'Tests if Web Audio API is available'
      });
    } catch (e) {
      results.push({
        testName: 'Audio Context Creation',
        passed: false,
        notes: 'Web Audio API not available'
      });
    }

    // Test 2: Configuration Management
    try {
      const originalConfig = soundManager.getConfig();
      soundManager.updateConfig({ volume: 0.5 });
      const newConfig = soundManager.getConfig();

      results.push({
        testName: 'Configuration Updates',
        passed: newConfig.volume === 0.5,
        notes: 'Volume should update correctly'
      });

      // Restore original config
      soundManager.updateConfig(originalConfig);
    } catch (e) {
      results.push({
        testName: 'Configuration Updates',
        passed: false,
        notes: 'Configuration update failed'
      });
    }

    // Test 3: Sound File Loading
    const soundTypes: SoundEvent['type'][] = ['keypress', 'success', 'error', 'celebration', 'complete'];
    for (const soundType of soundTypes) {
      try {
        await soundManager.playSound({ type: soundType });
        results.push({
          testName: `Sound Loading - ${soundType}`,
          passed: true,
          notes: `${soundType} plays correctly`
        });
      } catch (e) {
        results.push({
          testName: `Sound Loading - ${soundType}`,
          passed: false,
          notes: `Failed to play ${soundType}`
        });
      }
    }

    setTestResults(results);
    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">🔊 Sound System Test Suite</h1>
          <p className="text-gray-300 text-lg">
            Comprehensive testing for all audio features and browser compatibility
          </p>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={runSoundTests}
              disabled={isRunning}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isRunning ? 'Running Tests...' : '🧪 Run All Tests'}
            </button>
            <button
              onClick={() => soundManager.testSound()}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              🔊 Test Single Sound
            </button>
            <button
              onClick={() => {
                soundManager.updateConfig({ enabled: !soundManager.getConfig().enabled });
              }}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              🔇 Toggle Mute
            </button>
          </div>
        </div>

        {/* Test Results */}
        {testResults.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Test Results</h2>
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg flex items-center justify-between ${
                    result.passed
                      ? 'bg-green-900/30 border border-green-600'
                      : 'bg-red-900/30 border border-red-600'
                  }`}
                >
                  <div>
                    <h3 className="font-semibold text-lg">{result.testName}</h3>
                    <p className="text-sm text-gray-300">{result.notes}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    result.passed
                      ? 'bg-green-600 text-white'
                      : 'bg-red-600 text-white'
                  }`}>
                    {result.passed ? '✅ PASS' : '❌ FAIL'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Existing Sound Test Component */}
        <SoundTest />

        {/* Configuration Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Basic Controls</h2>
            <SoundControls size="md" showLabel={true} />
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Advanced Settings</h2>
            <SoundSettings />
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-yellow-200 mb-3">
            📝 Testing Guidelines
          </h2>
          <div className="text-yellow-100 space-y-2 text-sm">
            <p><strong>Expected Behavior:</strong></p>
            <ul className="ml-4 list-disc space-y-1">
              <li>All sounds should play without errors</li>
              <li>Volume changes should take effect immediately</li>
              <li>Mute should prevent all sound playback</li>
              <li>Settings should persist between sessions</li>
              <li>Variations should sound different but consistent</li>
              <li>Rapid key presses should not cause audio issues</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
