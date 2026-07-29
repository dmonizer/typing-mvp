'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { calculateProgressMetrics } from '../../lib/gamification';

interface ProgressMetrics {
  totalStars: number;
  lessonStars: Record<string, number>;
  achievements: string[];
}

export default function HomePage() {
  const [overallProgress, setOverallProgress] = useState<ProgressMetrics | null>(null);

  useEffect(() => {
    const user = 'default-user'; // Default user for now
    const { progress } = calculateProgressMetrics(user);
    setOverallProgress(progress);
  }, []);

  const totalStars = overallProgress?.totalStars || 0;
  const lessonsCompleted = Object.keys(overallProgress?.lessonStars || {}).length;
  const achievementsCount = overallProgress?.achievements?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎯 Typing Master
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Master typing through fun lessons, earn stars, and unlock achievements!
          </p>
        </div>

        {/* Progress Summary */}
        {overallProgress && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Your Progress</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">{totalStars}</div>
                <div className="text-sm font-medium text-blue-800">Total Stars</div>
                <div className="text-xs text-blue-600 mt-1">Keep earning more!</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">{lessonsCompleted}</div>
                <div className="text-sm font-medium text-green-800">Lessons Done</div>
                <div className="text-xs text-green-600 mt-1">Great progress!</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600 mb-2">{achievementsCount}</div>
                <div className="text-sm font-medium text-purple-800">Achievements</div>
                <div className="text-xs text-purple-600 mt-1">Keep unlocking!</div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <Link href="/pages/level-selection">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow cursor-pointer">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Level Selection</h3>
              <p className="text-gray-600 mb-4">
                Browse all available lessons, track your stars, and unlock new challenges.
              </p>
              <div className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium">
                Start Learning
              </div>
            </div>
          </Link>

          <Link href="/pages/lesson/lesson1">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow cursor-pointer">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Quick Start</h3>
              <p className="text-gray-600 mb-4">
                Jump right into lesson 1 and start your typing journey immediately.
              </p>
              <div className="inline-block bg-green-600 text-white px-6 py-2 rounded-lg font-medium">
                Begin Now
              </div>
            </div>
          </Link>
        </div>

        {/* Achievement Preview */}
        {achievementsCount > 0 && overallProgress?.achievements && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
              Recent Achievements
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {overallProgress.achievements.slice(-3).map((achievement: string) => {
                const achievementData = [
                  { id: 'first-lesson', name: 'First Steps', icon: '🎯' },
                  { id: 'consistent-learner', name: 'Consistent Learner', icon: '📚' },
                  { id: 'speed-demon', name: 'Speed Demon', icon: '⚡' },
                  { id: 'perfectionist', name: 'Perfectionist', icon: '💎' },
                  { id: 'three-star-master', name: 'Three-Star Master', icon: '⭐' },
                  { id: 'progress-maker', name: 'Progress Maker', icon: '🏆' },
                  { id: 'time-investor', name: 'Time Investor', icon: '⏰' },
                  { id: 'speed-improver', name: 'Speed Improver', icon: '📈' },
                  { id: 'accuracy-expert', name: 'Accuracy Expert', icon: '🎯' },
                  { id: 'lesson-completer', name: 'Lesson Master', icon: '🏅' }
                ].find(a => a.id === achievement);

                return achievementData ? (
                  <div key={achievement} className="text-center">
                    <div className="text-2xl mb-1">{achievementData.icon}</div>
                    <div className="text-sm font-medium text-gray-700">{achievementData.name}</div>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}