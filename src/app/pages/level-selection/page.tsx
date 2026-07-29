import LevelSelectionClient from './LevelSelectionClient';
import { loadLessons } from '../../../lib/lessons';
import { getProgress } from '../../../lib/data-browser';
import { calculateProgressMetrics } from '../../../lib/gamification';

export default function LevelSelectionPage() {
  // Server-side data fetching
  const lessons = loadLessons();
  const user = 'default-user';
  const currentProgress = getProgress().find(p => p.user === user);
  const { progress: calculatedProgress } = calculateProgressMetrics(user);
  const progressData = currentProgress || calculatedProgress;

  return <LevelSelectionClient
    lessons={lessons}
    progress={progressData}
    user={user}
  />;

  if (!progress || !lessons.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const totalLessonStars = Object.values(progress.lessonStars || {}).reduce((sum, stars) => sum + (stars || 0), 0);
  const maxPossibleStars = lessons.length * 3;
  const progressPercentage = maxPossibleStars > 0 ? (totalLessonStars / maxPossibleStars) * 100 : 0;

  // Group lessons by level
  const lessonsByLevel = lessons.reduce((acc, lesson) => {
    if (!acc[lesson.level]) acc[lesson.level] = [];
    acc[lesson.level].push(lesson);
    return acc;
  }, {} as Record<number, Lesson[]>);

  const userAchievements = progress.achievements || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold text-gray-900">Typing Adventure</h1>
              <p className="mt-1 text-sm text-gray-500">Master typing, one level at a time</p>
            </div>
            <div className="mt-4 flex md:mt-0 md:ml-4">
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">{totalLessonStars}</p>
                <p className="text-sm text-gray-500">Total Stars</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Overview */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{Object.keys(progress.lessonStars || {}).length}</p>
              <p className="text-sm text-gray-600">Lessons Completed</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{progress.sessionsCompleted || 0}</p>
              <p className="text-sm text-gray-600">Total Sessions</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">{Math.round((progress.totalAccuracy || 0) / Math.max(1, progress.sessionsCompleted || 1))}%</p>
              <p className="text-sm text-gray-600">Avg Accuracy</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-600">{userAchievements.length}</p>
              <p className="text-sm text-gray-600">Achievements</p>
            </div>
          </div>

          <div className="mt-6">
            <ProgressBar
              current={totalLessonStars}
              max={maxPossibleStars}
              label="Overall Progress"
              color="blue"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('lessons')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'lessons'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Lessons ({lessons.length})
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'achievements'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Achievements ({userAchievements.length}/{ACHIEVEMENTS.length})
            </button>
          </nav>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'lessons' ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(lessonsByLevel).map(([levelNum, levelLessons]) => {
              const level = parseInt(levelNum);
              const levelStars = Object.keys(progress.lessonStars || {})
                .filter(lessonId => lessons.find(l => l.id === lessonId)?.level === level)
                .reduce((sum, lessonId) => sum + (progress.lessonStars[lessonId] || 0), 0);
              const totalLevelStars = levelLessons.length * 3;
              const unlocked = (progress.unlockedLevels || [1]).includes(level);

              return levelLessons.map((lesson, index) => (
                <LevelCard
                  key={`${level}-${index}`}
                  levelNumber={level}
                  title={lesson.title}
                  description={lesson.description}
                  stars={progress.lessonStars[lesson.id] || 0}
                  maxStars={3}
                  unlocked={unlocked}
                  difficulty={lesson.difficulty}
                  completed={(progress.lessonStars[lesson.id] || 0) > 0}
                  lockedReason={!unlocked ? `Need ${level - 1} total stars` : undefined}
                />
              ));
            })}
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <ProgressBar
                current={userAchievements.length}
                max={ACHIEVEMENTS.length}
                label="Achievements Unlocked"
                color="purple"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {ACHIEVEMENTS.map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  unlocked={userAchievements.includes(achievement.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

