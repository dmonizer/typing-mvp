'use client';

import React, { useState } from 'react';
import WPMTrendsChart from '@/app/components/charts/WPMTrendsChart';
import AccuracyChart from '@/app/components/charts/AccuracyChart';
import KeyErrorHeatmap from '@/app/components/charts/KeyErrorHeatmap';
import DateRangeFilter from '@/app/components/charts/DateRangeFilter';
import LessonTypeFilter from '@/app/components/charts/LessonTypeFilter';
import { Session } from '@/types/data';
import {
  calculateDailyMetrics,
  calculateKeyErrorData,
  calculateStatsSummary,
  DateRange,
  filterSessionsByDateRange
} from '@/lib/analytics';

interface DailyMetric {
  date: string;
  WPM: number;
  CPM: number;
  accuracy: number;
}

interface KeyError {
  key: string;
  errorRate: number;
  usageCount: number;
}

interface StatsSummary {
  totalSessions: number;
  averageWPM: number;
  averageAccuracy: number;
  bestWPM: number;
}

interface StatsDashboardClientProps {
  sessions: Session[];
  initialError: string | null;
}

export default function StatsDashboardClient({
  sessions: initialSessions,
  initialError
}: StatsDashboardClientProps) {
  const [filteredSessions, setFilteredSessions] = useState(initialSessions);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([]);
  const [keyErrorData, setKeyErrorData] = useState<KeyError[]>([]);
  const [statsSummary, setStatsSummary] = useState<StatsSummary>({
    totalSessions: 0,
    averageWPM: 0,
    averageAccuracy: 0,
    bestWPM: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 1);
    return { start, end };
  });

  const [selectedLessonTypes, setSelectedLessonTypes] = useState<string[]>([]);

  // Filter sessions based on date range and lesson types
  useEffect(() => {
    let filtered = filterSessionsByDateRange(initialSessions, dateRange);

    if (selectedLessonTypes.length > 0) {
      filtered = filtered.filter(session =>
        selectedLessonTypes.some(type => session.lessonId.includes(type))
      );
    }

    setFilteredSessions(filtered);
  }, [initialSessions, dateRange, selectedLessonTypes]);

  // Calculate metrics when filtered sessions change
  useEffect(() => {
    if (filteredSessions.length > 0) {
      const metrics = calculateDailyMetrics(filteredSessions);
      setDailyMetrics(metrics);
      setKeyErrorData(calculateKeyErrorData(filteredSessions));
      setStatsSummary(calculateStatsSummary(filteredSessions));
    }
  }, [filteredSessions]);

  const handleDateRangeChange = (newRange: DateRange) => {
    setDateRange(newRange);
  };

  const handleLessonTypesChange = (types: string[]) => {
    setSelectedLessonTypes(types);
  };

  const getUniqueLessonTypes = (): string[] => {
    const types = new Set(
      initialSessions.map(session => {
        // Extract lesson type from lessonId, assuming format like "basic-1", "pro-1", etc.
        const type = session.lessonId.split('-')[0];
        return type.charAt(0).toUpperCase() + type.slice(1);
      })
    );
    return Array.from(types).sort();
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <div className="text-red-400 text-3xl">⚠️</div>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-red-800">Error Loading Stats</h3>
                <p className="mt-2 text-red-700">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading && filteredSessions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-8"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="h-20 bg-gray-200 rounded mb-4"></div>
                  <div className="h-64 bg-gray-100 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Statistics Dashboard</h1>
          <p className="mt-2 text-gray-600">Track your typing performance and identify areas for improvement</p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <DateRangeFilter
            onChange={handleDateRangeChange}
            defaultRange="month"
          />
          <LessonTypeFilter
            availableTypes={getUniqueLessonTypes()}
            selected={selectedLessonTypes}
            onChange={handleLessonTypesChange}
          />
        </div>

        {/* Stats Summary */}
        {filteredSessions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-full">
                  <div className="text-blue-600 text-lg">📊</div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                  <p className="text-2xl font-semibold text-gray-900">{statsSummary.totalSessions || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-full">
                  <div className="text-green-600 text-lg">⚡</div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Average WPM</p>
                  <p className="text-2xl font-semibold text-gray-900">{statsSummary.averageWPM || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-full">
                  <div className="text-purple-600 text-lg">🎯</div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Accuracy</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {statsSummary.averageAccuracy ? `${statsSummary.averageAccuracy}%` : '0%'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <div className="text-yellow-600 text-lg">🏆</div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Best WPM</p>
                  <p className="text-2xl font-semibold text-gray-900">{statsSummary.bestWPM || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        {filteredSessions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📈</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions found</h3>
            <p className="text-gray-500 mb-4">
              {initialSessions.length === 0
                ? "Get started by completing your first typing session!"
                : "Try adjusting your filters or complete more sessions to see your progress."
              }
            </p>
            <button
              onClick={() => window.location.href = '/lessons'}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Start Typing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* WPM Trends */}
            <div className="xl:col-span-2">
              <WPMTrendsChart
                data={dailyMetrics}
                title="WPM & CPM Trends Over Time"
                showWPM={true}
                showCPM={true}
              />
            </div>

            {/* Accuracy Chart */}
            <div>
              <AccuracyChart
                data={dailyMetrics}
                title="Accuracy Progress"
                showTargetLine={true}
                targetAccuracy={95}
              />
            </div>

            {/* Key Error Heatmap */}
            <div>
              <KeyErrorHeatmap
                data={keyErrorData}
                title="Key Error Frequency Heatmap"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}