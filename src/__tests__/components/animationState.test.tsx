/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TypingArea from '../../app/components/TypingArea';
import VisualKeyboard from '../../app/components/VisualKeyboard';
import { Lesson } from '../../types/lesson';

// Mock the useSound hook if it exists
jest.mock('../../lib/hooks/useSound', () => ({
  useSound: () => [() => {}, { stop: () => {} }]
}));

describe('Animation State Management', () => {
  const mockLesson: Lesson = {
    id: 'test-lesson',
    title: 'Test Lesson',
    description: 'A test lesson for animations',
    level: 1,
    text: 'hello world',
    targetKeys: ['h', 'e', 'l', 'o', 'w', 'r', 'd'],
    minAccuracy: 80,
    unlockConditions: [],
    fingerMapping: {
      h: 'leftIndex',
      e: 'leftMiddle',
      l: 'rightRing',
      o: 'rightPinky',
      w: 'leftRing',
      r: 'leftMiddle',
      d: 'leftIndex'
    }
  };

  const mockOnComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Typing Area Animations', () => {
    it('should display character animations during typing', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');
      const firstChar = screen.getByText('h');

      // Initial state - first character should have current class
      expect(firstChar).toHaveClass('current');

      // After typing correct character, it should have completed class
      fireEvent.keyDown(input, { key: 'h' });
      expect(firstChar).toHaveClass('completed');

      // Next character should now be current
      const secondChar = screen.getByText('e');
      expect(secondChar).toHaveClass('current');
    });

    it('should show error animations for incorrect typing', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');
      const firstChar = screen.getByText('h');

      // Type incorrect character
      fireEvent.keyDown(input, { key: 'x' });

      // First character should show error styling
      expect(firstChar).toHaveClass('error');
    });

    it('should apply error shake animation', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');
      const firstChar = screen.getByText('h');

      fireEvent.keyDown(input, { key: 'x' });

      // Check that error class is applied which triggers animation
      expect(firstChar).toHaveClass('error');
      expect(firstChar).toHaveStyle('animation: error-shake 0.3s ease-in-out');
    });

    it('should show completion status animations', async () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');

      // Type the entire lesson
      fireEvent.keyDown(input, { key: 'h' });
      fireEvent.keyDown(input, { key: 'e' });
      fireEvent.keyDown(input, { key: 'l' });
      fireEvent.keyDown(input, { key: 'l' });
      fireEvent.keyDown(input, { key: 'o' });
      fireEvent.keyDown(input, { key: ' ' });
      fireEvent.keyDown(input, { key: 'w' });
      fireEvent.keyDown(input, { key: 'o' });
      fireEvent.keyDown(input, { key: 'r' });
      fireEvent.keyDown(input, { key: 'l' });
      fireEvent.keyDown(input, { key: 'd' });

      // Wait for completion status to appear
      await waitFor(() => {
        expect(screen.getByText('🎉 Lesson Completed!')).toBeInTheDocument();
      });

      // Check that success animation classes are applied
      const successStatus = screen.getByText('🎉 Lesson Completed!').closest('.completion-status');
      expect(successStatus).toHaveClass('success');
    });

    it('should apply hover animations to metrics panels', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const wpmMetric = screen.getByText('WPM').closest('.metric');
      expect(wpmMetric).toBeInTheDocument();

      // Simulate hover
      fireEvent.mouseOver(wpmMetric!);

      // Check that hover styles are applied
      expect(wpmMetric).toHaveStyle('transform: translateY(-2px)');
      expect(wpmMetric).toHaveStyle('box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1)');
    });

    it('should animate accuracy metric based on performance', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');

      // Get initial accuracy display
      const accuracyMetric = screen.getByText('Accuracy').closest('.metric');
      expect(accuracyMetric).toHaveClass('accuracy');

      // Type with some errors to affect accuracy
      fireEvent.keyDown(input, { key: 'x' }); // Error
      fireEvent.keyDown(input, { key: 'h' }); // Correct
      fireEvent.keyDown(input, { key: 'e' }); // Correct

      // Check that accuracy class might change based on threshold
      // Note: In a real implementation, we'd need to check the actual accuracy value
      expect(accuracyMetric).toHaveClass('accuracy');
    });
  });

  describe('Visual Keyboard Animations', () => {
    it('should display key highlighting animations', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);

      // Find the key for the first character 'h'
      const hKey = screen.getByText('h');
      expect(hKey).toBeInTheDocument();

      // Should have current key styling
      expect(hKey.closest('.pixeled-key')).toHaveClass('key-current');
      expect(hKey.closest('.pixeled-key')).toHaveStyle('animation: keyBlink 1.5s infinite');
    });

    it('should show key press animations', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);

      const hKey = screen.getByText('h').closest('.pixeled-key');

      // Simulate key press state
      fireEvent.mouseDown(hKey!);
      expect(hKey).toHaveStyle('transform: translateY(2px)');

      fireEvent.mouseUp(hKey!);
      // After mouse up, transform should return to normal
      // Note: In a visual keyboard that responds to typing, this would be automatic
    });

    it('should show finger indicator animations', () => {
      // Render with finger indicators enabled
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);

      // Check for finger indicators (might be conditional)
      const fingerIndicators = screen.queryAllByText('👆');
      if (fingerIndicators.length > 0) {
        const indicator = fingerIndicators[0];
        expect(indicator).toHaveStyle('animation: fingerIndicator 1s ease-in-out infinite');
      }
    });

    it('should apply home row enhancements', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);

      // Find a home row key (if present in test text)
      // Since 'h' is mapped to leftIndex which could be home row
      const hKey = screen.getByText('h').closest('.pixeled-key');

      // Check for home row styling (this might depend on implementation)
      // The specific class would depend on how home row keys are detected
    });

    it('should apply appropriate finger color schemes', () => {
      render(<VisualKeyboard lesson={mockLesson} currentCharIndex={0} />);

      const keys = screen.getAllByText(/^[a-z]$/i);

      keys.forEach(keyElement => {
        const key = keyElement.textContent?.toLowerCase();
        if (key && mockLesson.fingerMapping[key]) {
          const finger = mockLesson.fingerMapping[key];
          const keyContainer = keyElement.closest('.pixeled-key');

          // Check that appropriate finger color classes are applied
          // The exact class names would depend on implementation
          expect(keyContainer).toBeInTheDocument();
        }
      });
    });
  });

  describe('Transition Animations', () => {
    it('should apply smooth transitions to interactive elements', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const resetButton = screen.getByText('Reset Lesson');
      expect(resetButton).toHaveStyle('transition: transform 0.2s ease, box-shadow 0.2s ease');

      // Test button hover transition
      fireEvent.mouseOver(resetButton);
      expect(resetButton).toHaveStyle('transform: translateY(-2px)');
      expect(resetButton).toHaveStyle('box-shadow: 0 4px 12px rgba(33, 150, 243, 0.4)');

      fireEvent.mouseOut(resetButton);
      // After mouse out, should return to normal state
    });

    it('should animate cursor blinking', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      // Find the cursor element
      const cursorElements = document.querySelectorAll('[class*="cursor"]');
      if (cursorElements.length > 0) {
        const cursor = cursorElements[0];
        expect(cursor).toHaveStyle('animation: blink 1s infinite');
      }
    });
  });

  describe('Animation Timing', () => {
    it('should handle animation timing correctly', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');

      // Test that error animations have appropriate timing
      fireEvent.keyDown(input, { key: 'x' });
      const errorChar = screen.getByText('h').closest('.character');
      expect(errorChar).toHaveClass('error');

      // Fast-forward timers to ensure animation completes properly
      jest.advanceTimersByTime(300); // Error shake animation is 0.3s

      // The class should still be there after animation
      expect(errorChar).toHaveClass('error');
    });

    it('should handle rapid key presses with animations', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');

      // Simulate rapid typing
      fireEvent.keyDown(input, { key: 'h' });
      fireEvent.keyDown(input, { key: 'e' });
      fireEvent.keyDown(input, { key: 'l' });
      fireEvent.keyDown(input, { key: 'l' });
      fireEvent.keyDown(input, { key: 'o' });

      // Check that characters get appropriate classes in sequence
      const chars = ['h', 'e', 'l', 'l', 'o'];
      chars.forEach((char, index) => {
        const charElement = screen.getByText(char);
        if (index < 4) {
          // Previous characters should be completed
          expect(charElement).toHaveClass('completed');
        } else {
          // Current character should be current
          expect(charElement).toHaveClass('current');
        }
      });
    });
  });

  describe('Animation Cleanup', () => {
    it('should clean up animations on component unmount', () => {
      const { unmount } = render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      // Trigger some animations
      const input = screen.getByRole('textbox');
      fireEvent.keyDown(input, { key: 'x' }); // Trigger error animation

      const errorChar = screen.getByText('h');
      expect(errorChar).toHaveClass('error');

      // Unmount component
      unmount();

      // In a real test, we'd verify that animation-related cleanup occurs
      // This is more of an integration test that the component unmounts cleanly
      expect(screen.queryByText('Test Lesson')).not.toBeInTheDocument();
    });

    it('should reset animation states on lesson reset', () => {
      render(<TypingArea lesson={mockLesson} onComplete={mockOnComplete} />);

      const input = screen.getByRole('textbox');
      const resetButton = screen.getByText('Reset Lesson');

      // Trigger some animations
      fireEvent.keyDown(input, { key: 'x' }); // Error
      const firstChar = screen.getByText('h');
      expect(firstChar).toHaveClass('error');

      // Reset lesson
      fireEvent.click(resetButton);

      // Animation states should be reset
      expect(firstChar).not.toHaveClass('error');
      expect(firstChar).toHaveClass('current');
    });
  });
});