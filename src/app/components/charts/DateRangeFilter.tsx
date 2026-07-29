'use client';

import React, { useState, useEffect } from 'react';

interface DateRangeFilterProps {
  onChange: (dateRange: { start: Date; end: Date }) => void;
  defaultRange?: string;
  availableRange?: { start: Date; end: Date };
}

const formatDateForInput = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  onChange,
  defaultRange = 'month',
  availableRange
}) => {
  const [customRange, setCustomRange] = useState<{
    start: string;
    end: string;
  }>(() => {
    const end = new Date();
    let start: Date;

    switch (defaultRange) {
      case 'week':
        start = new Date();
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start = new Date();
        start.setMonth(start.getMonth() - 1);
        break;
      case 'quarter':
        start = new Date();
        start.setMonth(start.getMonth() - 3);
        break;
      default:
        start = new Date();
        start.setMonth(start.getMonth() - 1);
    }

    return {
      start: formatDateForInput(start),
      end: formatDateForInput(end)
    };
  });

  const [selectedPreset, setSelectedPreset] = useState(defaultRange);

  useEffect(() => {
    if (selectedPreset !== 'custom') {
      handlePresetChange(selectedPreset);
    }
  }, [selectedPreset]);

  const handlePresetChange = (preset: string) => {
    setSelectedPreset(preset);

    const end = new Date();
    let start: Date;

    switch (preset) {
      case 'today':
        start = new Date();
        break;
      case 'week':
        start = new Date();
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start = new Date();
        start.setMonth(start.getMonth() - 1);
        break;
      case 'quarter':
        start = new Date();
        start.setMonth(start.getMonth() - 3);
        break;
      case 'all':
        start = new Date('2000-01-01');
        break;
      default:
        return;
    }

    onChange({ start, end });
  };

  const handleCustomDateChange = () => {
    if (customRange.start && customRange.end) {
      setSelectedPreset('custom');
      onChange({
        start: new Date(customRange.start),
        end: new Date(customRange.end)
      });
    }
  };

  const presets = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last 30 Days' },
    { value: 'quarter', label: 'Last 3 Months' },
    { value: 'all', label: 'All Time' }
  ];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        {/* Preset buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-medium text-gray-700 mr-2">Date Range:</label>
          {presets.map(preset => (
            <button
              key={preset.value}
              onClick={() => setSelectedPreset(preset.value)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                selectedPreset === preset.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Custom date range inputs */}
        <div className="flex items-center space-x-2">
          <input
            type="date"
            value={customRange.start}
            onChange={(e) => {
              setCustomRange(prev => ({ ...prev, start: e.target.value }));
              if (e.target.value && customRange.end) {
                handleCustomDateChange();
              }
            }}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Start date"
          />
          <span className="text-gray-500">to</span>
          <input
            type="date"
            value={customRange.end}
            onChange={(e) => {
              setCustomRange(prev => ({ ...prev, end: e.target.value }));
              if (e.target.value && customRange.start) {
                handleCustomDateChange();
              }
            }}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="End date"
          />
        </div>
      </div>
    </div>
  );
};

export default DateRangeFilter;