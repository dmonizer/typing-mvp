'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { PerformanceMetrics, formatDate } from '@/lib/analytics';

interface AccuracyChartProps {
  data: PerformanceMetrics[];
  title?: string;
  showTargetLine?: boolean;
  targetAccuracy?: number;
}

const AccuracyChart: React.FC<AccuracyChartProps> = ({
  data,
  title = 'Accuracy Progress',
  showTargetLine = false,
  targetAccuracy = 95
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-gray-400 mb-2">🎯</div>
          <p className="text-gray-500">No accuracy data available</p>
          <p className="text-sm text-gray-400 mt-1">Complete some typing sessions to track your accuracy!</p>
        </div>
      </div>
    );
  }

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900">{formatDate(label)}</p>
          <p className="text-sm text-green-600">
            Accuracy: {payload[0].value?.toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  const lastAccuracy = data[data.length - 1]?.accuracy || 0;
  const improvement = data.length > 1
    ? lastAccuracy - (data[0]?.accuracy || 0)
    : 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="flex items-center space-x-4 mt-1">
          <p className="text-sm text-gray-500">Track your typing accuracy improvements</p>
          {data.length > 0 && (
            <span className={`text-sm font-medium ${
              improvement > 0 ? 'text-green-600' : improvement < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {improvement > 0 ? '+' : ''}{improvement.toFixed(1)}% since start
            </span>
          )}
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <defs>
              <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.2}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#6b7280"
              fontSize={12}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={12}
              domain={[Math.min(50, Math.floor(Math.min(...data.map(d => d.accuracy)))), 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={customTooltip} />
            {showTargetLine && (
              <Line
                type="monotone"
                dataKey={() => targetAccuracy}
                stroke="#ef4444"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name={`${targetAccuracy}% target`}
              />
            )}
            <Area
              type="monotone"
              dataKey="accuracy"
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#accuracyGradient)"
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
              name="Accuracy"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AccuracyChart;