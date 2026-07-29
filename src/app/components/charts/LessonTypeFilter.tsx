'use client';

import React from 'react';

interface LessonTypeFilterProps {
  onChange: (lessonTypes: string[]) => void;
  availableTypes: string[];
  selected: string[];
}

const LessonTypeFilter: React.FC<LessonTypeFilterProps> = ({
  onChange,
  availableTypes,
  selected
}) => {
  const handleToggle = (lessonType: string) => {
    const newSelected = selected.includes(lessonType)
      ? selected.filter(t => t !== lessonType)
      : [...selected, lessonType];

    onChange(newSelected);
  };

  const handleSelectAll = () => {
    if (selected.length === availableTypes.length) {
      onChange([]);
    } else {
      onChange(availableTypes);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-gray-700">Lesson Types:</label>
        <button
          onClick={handleSelectAll}
          className="text-xs text-blue-600 hover:underline"
        >
          {selected.length === availableTypes.length ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {availableTypes.map(lessonType => (
          <button
            key={lessonType}
            onClick={() => handleToggle(lessonType)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              selected.includes(lessonType)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {lessonType}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LessonTypeFilter;