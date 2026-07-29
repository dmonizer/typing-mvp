'use client';

import React from 'react';
import { Achievement } from '../../types/data';

interface AchievementCardProps {
  achievement: Achievement;
  unlocked: boolean;
  className?: string;
}

export default function AchievementCard({
  achievement,
  unlocked,
  className = ''
}: AchievementCardProps) {
  return (
    <div
      className={`rounded-lg border p-4 transition-all duration-300 ${
        unlocked
          ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200 cursor-pointer'
          : 'bg-gray-50 border-gray-200 opacity-75'
      } ${className}`}
    >
      <div className="flex items-start space-x-3">
        <div className={`text-3xl ${!unlocked && 'grayscale opacity-60'}`}>
          {achievement.icon}
        </div>
        <div className="flex-1">
          <h3 className={`font-semibold ${
            unlocked ? 'text-yellow-900' : 'text-gray-500'
          }`}>
            {achievement.name}
          </h3>
          <p className={`text-sm mt-1 ${
            unlocked ? 'text-yellow-700' : 'text-gray-400'
          }`}>
            {achievement.description}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className={`inline-block px-2 py-1 text-xs rounded-full ${
              unlocked
                ? 'bg-yellow-200 text-yellow-800'
                : 'bg-gray-200 text-gray-600'
            }`}>
              {achievement.category}
            </span>
            <span className={`text-sm font-medium ${
              unlocked ? 'text-yellow-800' : 'text-gray-400'
            }`}>
              +{achievement.points} pts
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}