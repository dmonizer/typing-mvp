import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import VisualKeyboard from '../VisualKeyboard';
import { Lesson } from '../../../types/lesson';

expect.extend(toHaveNoViolations);

// Mock lesson data
const mockLesson: Lesson = {
  id: 'lesson-1',
  title: 'Test Lesson',
  description: 'Test lesson for keyboard component',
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

describe('VisualKeyboard Component', () => {
  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });

    it('displays all keyboard rows', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const rows = screen.getAllByRole('row');
      expect(rows).toHaveLength(5);
    });

    it('handles empty lesson gracefully', () => {
      const emptyLesson = { ...mockLesson, text: '' };
      render(<VisualKeyboard lesson={emptyLesson} currentCharIndex={0} />);
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });

    it('handles invalid index gracefully', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={100} />);
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });
  });

  describe('Key Highlighting', () => {
    it('highlights current key correctly', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const currentKey = screen.getByLabelText(/key h/);
      expect(currentKey).toHaveAttribute('data-status', 'current');
    });

    it('highlights next key correctly', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const nextKey = screen.getByLabelText(/key e/);
      expect(nextKey).toHaveAttribute('data-status', 'next');
    });

    it('highlights home row keys', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const homeRowKey = screen.getByLabelText(/key a/);
      expect(homeRowKey).toHaveAttribute('data-status', 'home-row');
    });

    it('does not highlight next key when showNextKey is false', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} showNextKey={false} />);
      const keys = screen.getAllByRole('button');
      const key = keys.find(k => k.textContent?.includes('e'));
      expect(key).toHaveAttribute('data-status', 'pending');
    });
  });

  describe('Finger Indicators', () => {
    it('shows finger indicators for active fingers', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const indicators = screen.queryAllByTestId(/finger-indicator/);
      expect(indicators.length).toBeGreaterThan(0);
    });

    it('hides finger indicators when showFingerIndicators is false', () => {
      render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showFingerIndicators={false}
        />
      );
      const indicators = screen.queryAllByTestId(/finger-indicator/);
      expect(indicators).toHaveLength(0);
    });

    it('correctly maps fingers to keys', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keyH = screen.getByLabelText(/key h/);
      expect(keyH).toHaveAttribute('data-finger', 'rightIndex');
    });

    it('displays correct finger legends', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} showFingerLegends />);
      expect(screen.getByText('Right Index')).toBeInTheDocument();
    });
  });

  describe('Keyboard Layout', () => {
    it('renders all keys in QWERTY layout', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keys = screen.getAllByRole('button');
      expect(keys.length).toBeGreaterThan(40); // Should have many keys
    });

    it('includes special keys like Space and Enter', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByLabelText(/key space/)).toBeInTheDocument();
      expect(screen.getByLabelText(/key enter/)).toBeInTheDocument();
    });

    it('correctly labels function keys', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      expect(screen.getByLabelText(/key tab/)).toBeInTheDocument();
      expect(screen.getByLabelText(/key backspace/)).toBeInTheDocument();
    });

    it('organizes keys into rows', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const rows = screen.getAllByRole('row');
      rows.forEach(row => {
        expect(row).toBeInTheDocument();
        expect(row.children.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Interactive Features', () => {
    it('responds to key clicks', async () => {
      const handleKeyPress = jest.fn();
      render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          onKeyPress={handleKeyPress}
        />
      );

      const key = screen.getByLabelText(/key h/);
      fireEvent.click(key);

      await waitFor(() => {
        expect(handleKeyPress).toHaveBeenCalledWith('h', 'rightIndex', true);
      });
    });

    it('provides visual feedback on key press', async () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const key = screen.getByLabelText(/key h/);

      fireEvent.mouseDown(key);
      expect(key).toHaveClass('scale-90');

      fireEvent.mouseUp(key);
      expect(key).not.toHaveClass('scale-90');
    });

    it('handles key normalization for special characters', () => {
      render(
        <VisualKeyboard
          lesson={{
            ...mockLesson,
            text: '\t\n \b'
          }}
          currentCharIndex={0}
        />
      );

      const tabKey = screen.getByLabelText(/key tab/);
      const enterKey = screen.getByLabelText(/key enter/);
      const spaceKey = screen.getByLabelText(/key space/);

      expect(tabKey).toBeInTheDocument();
      expect(enterKey).toBeInTheDocument();
      expect(spaceKey).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('adapts to different screen sizes', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keys = screen.getAllByRole('button');
      keys.forEach(key => {
        expect(key).toHaveClass('w-8', 'h-8', 'md:w-11', 'md:h-11');
      });
    });

    it('adjusts text sizes responsively', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keys = screen.getAllByRole('button');
      expect(keys[0]).toHaveClass('text-[10px]', 'md:text-sm');
    });
  });

  describe('Accessibility', () => {
    it('has no accessibility violations', async () => {
      const { container } = render(
        <VisualKeyboard lesson={mockLesson} currentCharIndex={0} />
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('provides proper ARIA labels', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const key = screen.getByLabelText(/key h, use Right Index/);
      expect(key).toBeInTheDocument();
    });

    it('handles keyboard navigation', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);
      const keys = screen.getAllByRole('button');
      keys.forEach(key => {
        expect(key).toHaveAttribute('tabIndex', '0');
      });
    });

    it('announces key interactions to screen readers', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);

      const statusRegion = screen.getByRole('status');
      expect(statusRegion).toHaveAttribute('aria-live', 'polite');
      expect(statusRegion).toHaveAttribute('aria-atomic', 'true');
    });
  });

  describe('Edge Cases', () => {
    it('handles null/undefined values in finger mapping', () => {
      const testLesson: Lesson = {
        ...mockLesson,
        fingerMapping: {
          ...mockLesson.fingerMapping,
          ' ': undefined as any
        }
      };
      render(<VisualKeyboard lesson={testLesson} currentCharIndex={0} />);
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });

    it('handles Japanese/emoji input', () => {
      const emojiLesson: Lesson = {
        ...mockLesson,
        text: '🌟🎉👍'
      };
      render(<VisualKeyboard lesson={emojiLesson} currentCharIndex={0} />);
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });

    it(' copes with very long texts efficiently', () => {
      const longLesson: Lesson = {
        ...mockLesson,
        text: 'a'.repeat(10000)
      };
      render(<VisualKeyboard lesson={longLesson} currentCharIndex={5000} />);
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });
  });

  describe('Props Configuration', () => {
    it('respects showNextKey=false', () => {
      render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showNextKey={false}
        />
      );
      const keys = screen.getAllByRole('button');
      const key = keys.find(k => k.textContent?.includes('e'));
      expect(key?.getAttribute('data-status')).toBe('pending');
    });

    it('hides finger legends when specified', () => {
      render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          showFingerLegends={false}
        />
      );
      expect(screen.queryByText('Right Index')).not.toBeInTheDocument();
    });
  });
});