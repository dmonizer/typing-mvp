'use client';

import React from 'react';
import Link from 'next/link';
import ProgressStars from './ProgressStars';
import ProgressBar from './ProgressBar';

interface LevelCardProps {
  levelNumber: number;
  title: string;
  description: string;
  stars: number;
  maxStars: number;
  unlocked: boolean;
  lockedReason?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  completed: boolean;
}

export default function LevelCard({
  levelNumber,
  title,
  description,
  stars,
  maxStars,
  unlocked,
  lockedReason,
  difficulty,
  completed
}: LevelCardProps) {
  const colorClasses = {
    easy: 'from-green-50 to-emerald-50 border-green-200 hover:border-green-300',
    medium: 'from-blue-50 to-indigo-50 border-blue-200 hover:border-blue-300',
    hard: 'from-purple-50 to-pink-50 border-purple-200 hover:border-purple-300'
  }[difficulty];

  if (!unlocked) {
    return (
      <div className={`rounded-lg border p-6 bg-gray-50 border-gray-200 cursor-not-allowed opacity-60`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-400">Level {levelNumber}</h3>
          <div className="text-gray-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2-2v-6a2 2 0 012-2h10a2 2 0 012 2v1m0 10a2 2 0 01-2 2H6a2 2 0 01-2-2v-1m6-8l-4-4m0 0l-4 4m4-4v12" />
            </svg>
          </div>
        </div>
        <h4 className="font-medium mb-2 text-gray-400">{title}</h4>
        <p className="text-sm text-gray-400 mb-4">{description}</p>
        <div className="space-y-2">
          <div className="text-sm text-gray-500">
            🔒 {lockedReason || 'Complete previous levels to unlock'}
          </div>
          <div className="flex items-center gap-2">
            <ProgressStars stars={stars} maxStars={maxStars} size="sm" />
            <span className="text-xs text-gray-400">
              {stars}/{maxStars} stars
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link href={`/pages/lesson/${levelNumber}`}>
      <div className={`rounded-lg border p-6 bg-gradient-to-br ${colorClasses} transition-all duration-300 hover:shadow-lg hover:scale-105 cursor-pointer`}>
        <div className="flex items-center justify-between mb-4">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            difficulty === 'easy' ? 'bg-green-100 text-green-800' :
            difficulty === 'medium' ? 'bg-blue-100 text-blue-800' :
            'bg-purple-100 text-purple-800'
          }`}>
            {difficulty}
          </span>
          {completed && (
            <div className="text-green-600">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        <h3 className="text-xl font-bold mb-2 text-gray-900">Level {levelNumber}</h3>
        <h4 className="font-semibold mb-2 text-gray-800">{title}</h4>
        <p className="text-sm text-gray-600 mb-4">{description}</p>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-600">
              {stars}/{maxStars} stars
            </span>
          </div>
          <ProgressBar
            current={stars}
            max={maxStars}
            showLabel={false}
            color={
              difficulty === 'easy' ? 'green' :
              difficulty === 'medium' ? 'blue' : 'purple'
            }
            height="sm"
          />
          <div className="flex items-center justify-between">
            <ProgressStars stars={stars} maxStars={maxStars} size="md" />
            {stars === maxStars && (
              <span className="text-xs text-green-600 font-medium">Perfect!</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}