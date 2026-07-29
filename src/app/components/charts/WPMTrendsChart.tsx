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
  Legend
} from 'recharts';
import { PerformanceMetrics, formatDate } from '@/lib/analytics';

interface WPMTrendsChartProps {
  data: PerformanceMetrics[];
  title?: string;
  showCPM?: boolean;
  showWPM?: boolean;
}

const WPMTrendsChart: React.FC<WPMTrendsChartProps> = ({
  data,
  title = 'Typing Speed Trends',
  showCPM = false,
  showWPM = true
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-gray-400 mb-2">📊</div>
          <p className="text-gray-500">No data available to display trends</p>
          <p className="text-sm text-gray-400 mt-1">Complete some typing sessions to see your progress!</p>
        </div>
      </div>
    );
  }

  const tooltipFormatter = (value: number, name: string) => [
    `${Math.round(value)} ${name === 'WPM' ? 'words/min' : 'chars/min'}`,
    name
  ];

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900">{formatDate(label)}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value} {entry.name === 'WPM' ? 'WPM' : 'CPM'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">Track your typing speed improvements over time</p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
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
            />
            <Tooltip content={customTooltip} />
            {showWPM && (
              <Line
                type="monotone"
                dataKey="WPM"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
                name="WPM"
              />
            )}
            {showCPM && (
              <Line
                type="monotone"
                dataKey="CPM"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
                name="CPM"
                strokeDasharray="5 5"
              />
            )}
            <Legend
              wrapperStyle={{ paddingTop: '10px' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WPMTrendsChart;