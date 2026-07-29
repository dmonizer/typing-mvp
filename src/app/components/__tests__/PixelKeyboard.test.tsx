import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import PixelKeyboard, { PixelKeyboardProps } from '../PixelKeyboard';
import { Lesson } from '@/types/lesson';

expect.extend(toHaveNoViolations);

// Mock lesson data
const mockLesson: Lesson = {
  id: 'lesson-pixel-1',
  title: 'Pixel Art Keyboard Test Lesson',
  description: 'Test lesson for pixel keyboard',
  level: 1,
  difficulty: 'beginner',
  text: 'hello world',
  targetKeys: ['h', 'e', 'l', 'o', 'w', 'r', 'd'],
  fingerMapping: {
    'h': 'rightIndex',
    'e': 'leftMiddle',
    'l': 'rightRing',
    'o': 'rightRing',
    ' ': 'thumbs',
    'w': 'leftRing',
    'r': 'leftIndex',
    'd': 'leftMiddle'
  },
  timeLimit: 60,
  scoring: {
    wpmTarget: 20,
    minAccuracy: 90
  }
};

describe('PixelKeyboard Component', () => {
  describe('Component Rendering', () => {
    it('renders pixel art keyboard container', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const container = screen.getByRole('region');
      expect(container).toHaveClass('visual-keyboard');
    });

    it('renders LiveFeedback component', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByText('Next Character:')).toBeInTheDocument();
    });

    it('renders finger legend by default', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByText('Active Fingers')).toBeInTheDocument();
    });

    it('hides finger legend when disabled', () => {
      render(
        <PixelKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showFingerLegends={false}
        />
      );
      expect(screen.queryByText('Active Fingers')).not.toBeInTheDocument();
    });
  });

  describe('Pixel Art Features', () => {
    it('applies pixel art styling classes', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keys = screen.getAllByRole('button');
      keys.forEach(key => {
        expect(key).toHaveClass('pixeled-key');
      });
    });

    it('shows finger indicators for active fingers', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const indicators = screen.queryAllByTestId(/finger-indicator/);
      expect(indicators.length).toBeGreaterThan(0);
    });

    it('hides finger indicators when disabled', () => {
      render(
        <PixelKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showFingerIndicators={false}
        />
      );
      const indicators = screen.queryAllByTestId(/finger-indicator/);
      expect(indicators).toHaveLength(0);
    });
  });

  describe('Enhanced Key Highlighting', () => {
    it('highlights current key in yellow', () => {
      const { container } = render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const currentKey = container.querySelector('[data-status="current"]');
      expect(currentKey).toBeInTheDocument();
      expect(currentKey?.getAttribute('data-key')).toBe('h');
    });

    it('highlights home row keys in green', () => {
      const { container } = render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const homeKeys = container.querySelectorAll('[data-status="home-row"]');
      expect(homeKeys.length).toBeGreaterThan(0);
    });

    it('highlights next key in blue', () => {
      const { container } = render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const nextKey = container.querySelector('[data-status="next"]');
      expect(nextKey).toBeInTheDocument();
    });
  });

  describe('Interactive Features', () => {
    it('shows live feedback of current character', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByText('Next Character: "h"')).toBeInTheDocument();
      expect(screen.getByText('Use your Right Index')).toBeInTheDocument();
    });

    it('shows next character preview', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByText('Coming up: "e" with Left Middle')).toBeInTheDocument();
    });

    it('handles key click interactions', () => {
      const handleKeyInteraction = jest.fn();
      render(
        <PixelKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          onKeyInteraction={handleKeyInteraction}
        />
      );

      const key = screen.getByTestId('key-h');
      fireEvent.click(key);

      expect(handleKeyInteraction).toHaveBeenCalledWith('h', 'rightIndex', true);
    });
  });

  describe('Responsive Design', () => {
    it('handles custom key widths correctly', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const spaceKey = screen.getByTestId('key-space');
      const style = window.getComputedStyle(spaceKey);
      expect(style.width).toBe('315px'); // 6.25 * 48px + spacing
    });

    it('handles special key labels', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const backspaceKey = screen.getByText('←');
      expect(backspaceKey).toBeInTheDocument();
    });

    it('displays subtext for numbered keys', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      // Check for keys with subtext
      const keys = screen.getAllByRole('button');
      const subtextElements = keys.some(key => key.querySelector('[class*="key-subtext"]')?.textContent);
      expect(subtextElements).toBeTruthy();
    });
  });

  describe('Finger Legend', () => {
    it('shows emoji indicators in legend', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.queryByText('👆')).toBeInTheDocument();
    });

    it('updates legend based on active fingers', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByText('Right Index')).toBeInTheDocument();
      expect(screen.queryByText('Left Middle')).not.toBeInTheDocument(); // Not active yet
    });
  });

  describe('Hint Toggle', () => {
    it('shows hint toggle button', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByText('Hide Hints')).toBeInTheDocument();
    });

    it('toggles hints on click', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const toggleButton = screen.getByText('Hide Hints');
      fireEvent.click(toggleButton);
      expect(screen.getByText('Show Hints')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty lesson text', () => {
      const emptyLesson: Lesson = {
        ...mockLesson,
        text: '',
        fingerMapping: {}
      };
      render(<PixelKeyboard lesson={emptyLesson} currentCharIndex={0} />);
      expect(screen.getByRole('region')).toBeInTheDocument();
    });

    it('handles very long text efficiently', () => {
      const longLesson: Lesson = {
        ...mockLesson,
        text: 'a'.repeat(5000),
        fingerMapping: { 'a': 'leftPinky' }
      };
      render(<PixelKeyboard lesson={longLesson} currentCharIndex={0} />);
      expect(screen.getByRole('region')).toBeInTheDocument();
    });

    it('handles special characters and symbols', () => {
      const specialCharactersLesson: Lesson = {
        ...mockLesson,
        text: '!@#$%^&*()',
        fingerMapping: {
          '!': 'rightPinky',
          '@': 'leftRing',
          '#': 'leftMiddle',
          '$': 'leftIndex',
          '%': 'leftPinky',
          '^': 'rightIndex',
          '&': 'rightIndex',
          '*': 'rightMiddle',
          '(': 'rightRing',
          ')': 'rightPinky'
        }
      };
      render(<PixelKeyboard lesson={specialCharactersLesson} currentCharIndex={0} />);
      expect(screen.getByRole('region')).toBeInTheDocument();
    });

    it('handles null/currentCharIndex at end', () => {
      const longLesson: Lesson = {
        ...mockLesson,
        text: 'test'
      };
      render(<PixelKeyboard lesson={longLesson} currentCharIndex={5} />); // Beyond text length
      expect(screen.getByRole('region')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('renders within reasonable time', () => {
      const start = performance.now();
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const end = performance.now();

      // Should render in less than 100ms
      expect(end - start).toBeLessThan(100);
    });
  });

  describe('Keyboard Navigation', () => {
    it('is keyboard navigable', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keys = screen.getAllByRole('button');
      expect(keys[0]).toHaveAttribute('tabIndex', '0');
    });

    it('handles screen reader announcements', () => {
      render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);

      // Check for live regions
      const liveRegions = screen.queryAllByRole('status');
      expect(liveRegions.length).toBeGreaterThan(0);

      // Check for properly labeled components
      expect(screen.getByRole('region')).toHaveAttribute('aria-label', 'Virtual keyboard with finger mapping');
    });
  });

  describe('Props Configuration', () => {
    it('accepts props configuration correctly', () => {
      const customProps: PixelKeyboardProps = {
        lesson: mockLesson,
        currentCharIndex: 0,
        showFingerIndicators: false,
        showNextKey: false,
        showFingerLegends: false,
        onKeyInteraction: jest.fn()
      };

      render(<PixelKeyboard {...customProps} />);
      const indicators = screen.queryAllByTestId(/finger-indicator/);
      expect(indicators).toHaveLength(0);
    });

    it('defaults to showing all features', () => {
      render(
        <PixelKeyboard lesson={mockLesson} currentCharIndex={0} />
      );
      expect(screen.getByText('Active Fingers')).toBeInTheDocument();
      expect(screen.getByText('Next Character:')).toBeInTheDocument();
    });
  });

  describe('Snapshots', () => {
    it('matches snapshot for default state', () => {
      const { container } = render(<PixelKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(container).toMatchSnapshot();
    });

    it('matches snapshot with hidden legends', () => {
      const { container } = render(
        <PixelKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showFingerLegends={false}
          showFingerIndicators={false}
        />
      );
      expect(container).toMatchSnapshot();
    });
  });
});
