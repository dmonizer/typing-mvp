'use client';

import React from 'react';
import { KeyErrorData } from '@/lib/analytics';

interface KeyErrorHeatmapProps {
  data: KeyErrorData[];
  title?: string;
}

const KeyErrorHeatmap: React.FC<KeyErrorHeatmapProps> = ({
  data,
  title = 'Key Error Frequency'
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-gray-400 mb-2">⌨️</div>
          <p className="text-gray-500">No error data available</p>
          <p className="text-sm text-gray-400 mt-1">Complete some sessions to see your typing patterns</p>
        </div>
      </div>
    );
  }

  const maxFrequency = Math.max(...data.map(d => d.frequency || 0));
  const maxErrorRate = Math.max(...data.map(d => d.errorRate || 0));

  const getColorIntensity = (errorRate: number) => {
    const intensity = Math.min(errorRate / maxErrorRate, 1);
    if (intensity > 0.7) return 'bg-red-600 text-white';
    if (intensity > 0.5) return 'bg-red-500 text-white';
    if (intensity > 0.3) return 'bg-red-400 text-white';
    if (intensity > 0.1) return 'bg-red-200 text-red-900';
    return 'bg-gray-100 text-gray-700';
  };

  const getSizeIntensity = (frequency: number) => {
    const scale = Math.min(frequency / (maxFrequency * 0.7) + 0.8, 1.5);
    return `scale-${Math.round(scale * 10) / 10}`;
  };

  // Keyboard layout mapping
  const keyboardLayout = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
    ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
    ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'Enter'],
    ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
    ['Ctrl', 'Win', 'Alt', 'Space', 'Alt', 'Menu', 'Ctrl']
  ];

  const renderKey = (key: string) => {
    const keyData = data.find(d => d.key === key.toLowerCase());

    if (!keyData) {
      return (
        <div
          key={key}
          className="bg-gray-100 border border-gray-200 rounded px-2 py-1 text-xs font-mono text-gray-400"
        >
          {key}
        </div>
      );
    }

    const colorClass = getColorIntensity(keyData.errorRate);
    const sizeClass = getSizeIntensity(keyData.frequency);

    return (
      <div
        key={key}
        className={`
          border rounded px-2 py-1 text-xs font-mono cursor-pointer transition-all hover:shadow-md
          ${colorClass} transform ${sizeClass}
        `}
        title={`Key: ${key.toUpperCase()}
Total: ${keyData.total} keystrokes
Errors: ${keyData.errors}
Error Rate: ${keyData.errorRate.toFixed(1)}%`}
      >
        <div className="flex flex-col items-center">
          <span>{key}</span>
          <span className="text-xs opacity-80">{keyData.errorRate.toFixed(0)}%</span>
        </div>
      </div>
    );
  };

  const topProblematicKeys = data
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, 5);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">Keyboard heatmap showing error-prone keys</p>
      </div>

      {/* Keyboard layout */}
      <div className="space-y-2 mb-4">
        {keyboardLayout.map((row, rowIndex) => (
          <div key={rowIndex} className="flex space-x-1 justify-center">
            {row.map(renderKey)}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Legend & Top Problem Keys</h4>

        <div className="flex items-center space-x-4 text-xs mb-3">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gray-100 border rounded"></div>
            <span className="text-gray-600">No errors</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-200 rounded"></div>
            <span className="text-gray-600">Low errors</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-400 rounded"></div>
            <span className="text-gray-600">Medium errors</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-600 rounded"></div>
            <span className="text-gray-600">High errors</span>
          </div>
        </div>

        <div className="bg-gray-50 rounded p-3">
          <h5 className="text-xs font-medium text-gray-700 mb-2">Most problematic keys:</h5>
          <div className="space-y-1">
            {topProblematicKeys.map((key, index) => (
              <div key={key.key} className="flex justify-between items-center bg-white rounded px-2 py-1">
                <span className="text-sm font-mono font-medium text-gray-700">
                  {key.key.toUpperCase()}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500">
                    {key.errors}/{key.total} errors
                  </span>
                  <span className="text-xs font-medium text-red-600">
                    {key.errorRate.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyErrorHeatmap;