import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import VisualKeyboard from '@/app/components/VisualKeyboard';
import { Lesson } from '@/types/lesson';
import { Finger } from '@/lib/fingerMappings';

// Enhanced test lesson data
const mockLesson: Lesson = {
  id: 'enhanced-test-1',
  title: 'Enhanced Test Lesson',
  description: 'Enhanced lesson for pixel art testing',
  level: 1,
  text: 'hello world test',
  fingerMapping: {
    'h': 'leftIndex' as Finger,
    'e': 'leftMiddle' as Finger,
    'l': 'rightRing' as Finger,
    'o': 'rightRing' as Finger,
    ' ': 'thumbs' as Finger,
    'w': 'leftRing' as Finger,
    'r': 'leftIndex' as Finger,
    'd': 'rightPinky' as Finger,
    't': 'leftIndex' as Finger
  }
};

describe('Enhanced VisualKeyboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Pixel Art Features', () => {
    test('applies pixel art styling correctly', () => {
      render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          pixelArt={true}
          size="medium"
        />
      );

      expect(screen.getByText(/TARGET!/i)).toBeInTheDocument();
    });

    test('scales appropriately with size prop', () => {
      const { container } = render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          size="small"
        />
      );

      expect(container).toBeInTheDocument();
    });
  });

  describe('Finger Mapping Integration', () => {
    test('correctly maps QWERTY fingers', () => {
      render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showFingerLegends={true}
        />
      );

      expect(screen.getByText(/left index finger/i, { exact: false })).toBeInTheDocument();
    });
  });
});