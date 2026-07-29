'use client';

import React, { useEffect } from 'react';
import { Achievement } from '../../types/data';

interface AchievementNotificationProps {
  achievements: Achievement[];
  onClose: () => void;
}

export default function AchievementNotification({
  achievements,
  onClose
}: AchievementNotificationProps) {
  useEffect(() => {
    if (achievements.length > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [achievements, onClose]);

  if (achievements.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {achievements.map((achievement) => (
        <div
          key={achievement.id}
          className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-lg shadow-lg animate-bounce max-w-sm"
        >
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{achievement.icon}</div>
            <div>
              <h4 className="font-bold">Achievement Unlocked!</h4>
              <p className="text-sm">{achievement.name}</p>
              <p className="text-xs opacity-90">{achievement.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}