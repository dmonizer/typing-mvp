// 'use client';

import { Lesson } from '@/types/lesson';
import { TypingMetrics } from '@/types/typing';
import TypingArea from '../../components/TypingArea';
import { getLessonById } from '@/lib/lessons';
import StarsDisplay from '../../components/StarsDisplay';
import AchievementNotification from '../../components/AchievementNotification';
import { AdaptiveDifficultySystem } from '@/lib/adaptiveDifficulty';
import { updateProgressAfterLesson, calculateStars } from '../../../lib/gamification';
import { ACHIEVEMENTS } from '../../../lib/gamification';

export default function LessonPage({ params }: { params: { id: string } }) {
  const lesson = getLessonById(params.id);
  // This page is now a server component
  // Interactive elements will be handled in a client component

  if (!lesson) {
    return <div>Lesson not found</div>;
  }

  return (
    <LessonInteractive lesson={lesson} />
  );
}

// The interactive components have been moved to a client component
// to avoid API dependencies during build

'use client';

import { useState } from 'react';
import TypingArea from '../../components/TypingArea';
import StarsDisplay from '../../components/StarsDisplay';
import AchievementNotification from '../../components/AchievementNotification';
import { TypingMetrics } from '@/types/typing';
import { Lesson } from '@/types/lesson';
import { AdaptiveDifficultySystem } from '@/lib/adaptiveDifficulty';
import { updateProgressAfterLesson, calculateStars } from '@/lib/gamification';
import { ACHIEVEMENTS } from '@/lib/gamification';

function LessonInteractive({ lesson }: { lesson: Lesson }) {
  const [metrics, setMetrics] = useState<TypingMetrics | null>(null);
  const [advice, setAdvice] = useState('');
  const [stars, setStars] = useState(0);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [achievementDetails, setAchievementDetails] = useState<Array<any>>([]);

  const handleComplete = async (finalMetrics: TypingMetrics) => {
    setMetrics(finalMetrics);

    // Calculate stars based on performance
    const earnedStars = calculateStars(finalMetrics.WPM, finalMetrics.accuracy);
    setStars(earnedStars);

    // Placeholder for saving session (would use API in real implementation)
    console.log('Session saved:', finalMetrics);

    // Get adaptive feedback
    const adjustment = AdaptiveDifficultySystem.analyzePerformance(
      lesson,
      finalMetrics
    );

    // Update progress with gamification
    const result = updateProgressAfterLesson(
      'default-user',
      lesson.id,
      finalMetrics.WPM,
      finalMetrics.accuracy,
      lesson.level
    );

    setNewAchievements(result.newAchievements);
    setAchievementDetails(
      result.newAchievements.map(id =>
        ACHIEVEMENTS.find(a => a.id === id)
      ).filter(Boolean)
    );

    setAdvice(adjustment.feedback);
  };

  const handleReset = () => {
    setMetrics(null);
    setAdvice('');
  };
          <h2 className={finalMetrics.passed ? 'success' : 'failure'}>
            {finalMetrics.passed ? '🎉 Lesson Complete!' : '💪 Keep Practicing!'}
          </h2>

          {finalMetrics.passed && (
            <div className="stars-container">
              <StarsDisplay
                wpm={finalMetrics.WPM}
                accuracy={finalMetrics.accuracy}
                showCalculation={true}
                className="mb-6"
              />
            </div>
          )}

          <div className="metrics-summary">
            <div className="metric-row">
              <span>Words Per Minute:</span>
              <span>{metrics.WPM} WPM</span>
            </div>
            <div className="metric-row">
              <span>Characters Per Minute:</span>
              <span>{metrics.CPM} CPM</span>
            </div>
            <div className="metric-row">
              <span>Accuracy:</span>
              <span className={metrics.accuracy >= lesson.minAccuracy ? 'good' : 'bad'}>
                {metrics.accuracy}% (Required: {lesson.minAccuracy}%)
              </span>
            </div>
            <div className="metric-row">
              <span>Errors:</span>
              <span>{metrics.errors}</span>
            </div>
            <div className="metric-row">
              <span>Time:</span>
              <span>{Math.round(metrics.timeElapsed / 60)}:{(metrics.timeElapsed % 60).toString().padStart(2, '0')}</span>
            </div>
            {finalMetrics.passed && (
              <div className="metric-row">
                <span>Stars Earned:</span>
                <span className="stars-text">
                  {stars}/3 ⭐
                </span>
              </div>
            )}
          </div>

          {advice && (
            <div className="advice-panel">
              <h3>💡 Performance Feedback</h3>
              <p>{advice}</p>
            </div>
          )}

          <div className="action-buttons">
            <button onClick={handleReset} className="reset-btn">
              Try Again
            </button>
            <button onClick={() => router.push('/pages/level-selection')} className="back-btn">
              Level Selection
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .lesson-page {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem;
          font-family: system-ui, -apple-system, sans-serif;
        }

        .completion-screen {
          text-align: center;
          padding: 2rem;
        }

        .completion-screen h2.success {
          color: #22c55e;
        }

        .completion-screen h2.failure {
          color: #ef4444;
        }

        .metrics-summary {
          margin: 2rem 0;
          text-align: left;
          max-width: 400px;
          margin: 2rem auto;
        }

        .metric-row {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid #e5e5e5;
        }

        .advice-panel {
          background: #f3f4f6;
          padding: 1.5rem;
          border-radius: 8px;
          margin: 2rem 0;
        }

        .action-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 2rem;
        }

        .reset-btn, .back-btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 6px;
          font-size: 1rem;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .reset-btn {
          background: #3b82f6;
          color: white;
        }

        .back-btn {
          background: #6b7280;
          color: white;
        }

        .reset-btn:hover, .back-btn:hover {
          transform: translateY(-1px);
        }

        .good { color: #22c55e; }
        .bad { color: #ef4444; }
        .passed { color: #22c55e; font-weight: bold; }
      `}</style>
    </div>
  );
}
