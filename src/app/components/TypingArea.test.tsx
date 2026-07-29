import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TypingArea from './TypingArea';
import { Lesson } from '@/types/lesson';

const mockLesson: Lesson = {
  id: 'test-lesson',
  title: 'Test Lesson Title',
  description: 'This is a test lesson description.',
  level: 1,
  text: 'hello',
  targetKeys: ['h', 'e', 'l', 'o'],
  minAccuracy: 80,
  unlockConditions: [],
  fingerMapping: {
    h: 'left-index',
    e: 'left-middle',
    l: 'right-ring',
    o: 'right-pinky',
  },
};

const mockVisualKeyboard = jest.fn(() => <div>Mock VisualKeyboard</div>);

// Mock the VisualKeyboard component
jest.mock('@/app/components/VisualKeyboard', () => ({
  __esModule: true,
  default: (props: any) => mockVisualKeyboard(props),
}));

describe('TypingArea Component', () => {
  const mockOnComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(window, 'focus').mockImplementation(() => {});
  });

  it('renders the component correctly', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    expect(screen.getByText('Test Lesson Title')).toBeInTheDocument();
    expect(screen.getByText('This is a test lesson description.')).toBeInTheDocument();
    expect(screen.getByText('Target Accuracy: 80%')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('displays all characters with appropriate styling', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    expect(screen.getAllByText(/h|e|l|l|o/)).toHaveLength(5);
  });

  it('shows initial metrics as zeros', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    expect(screen.getByText('0')).toBeInTheDocument(); // WPM
    expect(screen.getByText('0')).toBeInTheDocument(); // CPM
    expect(screen.getByText('100%')).toBeInTheDocument(); // Accuracy
  });

  it('handles keyboard input correctly', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Simulate typing 'h' correctly
    fireEvent.keyDown(input, { key: 'h' });

    expect(screen.getByText('1')).toBeInTheDocument(); // Progress percentage
  });

  it('shows completed styling for typed characters', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Type 'h' correctly
    fireEvent.keyDown(input, { key: 'h' });

    // Check that the character has the completed class
    const charElements = screen.getAllByText('h');
    expect(charElements[0]).toHaveClass('completed');
  });

  it('renders VisualKeyboard with correct props', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    expect(mockVisualKeyboard).toHaveBeenCalledWith({
      lesson: mockLesson,
      currentCharIndex: 0,
    });
  });

  it('updates VisualKeyboard props as user types', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    fireEvent.keyDown(input, { key: 'h' });

    expect(mockVisualKeyboard).toHaveBeenLastCalledWith({
      lesson: mockLesson,
      currentCharIndex: 1,
    });
  });

  it('does not advance on incorrect key', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Type wrong character
    fireEvent.keyDown(input, { key: 'x' });

    // Expect error styling or no advancement
    expect(screen.getByText('1')).toBeInTheDocument(); // Error count
  });

  it('shows completion status when lesson complete', async () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Type the full word correctly
    fireEvent.keyDown(input, { key: 'h' });
    fireEvent.keyDown(input, { key: 'e' });
    fireEvent.keyDown(input, { key: 'l' });
    fireEvent.keyDown(input, { key: 'l' });
    fireEvent.keyDown(input, { key: 'o' });

    await waitFor(() => {
      expect(screen.getByText('🎉 Lesson Completed!')).toBeInTheDocument();
    });

    expect(mockOnComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        WPM: expect.any(Number),
        CPM: expect.any(Number),
        accuracy: expect.any(Number),
        errors: expect.any(Number),
        completed: true,
        passed: expect.any(Boolean),
      })
    );
  });

  it('shows failure status when accuracy threshold not met', async () => {
    const strictLesson: Lesson = {
      ...mockLesson,
      text: 'a',
      minAccuracy: 100,
    };

    render(
      <TypingArea
        lesson={strictLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Type wrong character first, then correct one
    fireEvent.keyDown(input, { key: 'x' }); // Wrong
    fireEvent.keyDown(input, { key: 'a' }); // Correct

    await waitFor(() => {
      expect(screen.getByText('💪 Practice Needed')).toBeInTheDocument();
    });
  });

  it('resets the lesson when reset button is clicked', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');
    const resetButton = screen.getByText('Reset Lesson');

    // Type some characters
    fireEvent.keyDown(input, { key: 'h' });
    fireEvent.keyDown(input, { key: 'e' });

    expect(screen.getByText('40%')).toBeInTheDocument(); // Progress

    // Reset
    fireEvent.click(resetButton);

    // Should reset to 0 progress
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('automatically focuses on input when component mounts', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');
    expect(document.activeElement).toBe(input);
  });

  it('refocuses input when window is clicked', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Focus elsewhere
    fireEvent.blur(input);

    // Click on body to refocus
    fireEvent.click(document.body);

    expect(document.activeElement).toBe(input);
  });

  it('disables input when lesson is completed', async () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    // Complete the lesson
    fireEvent.keyDown(input, { key: 'h' });
    fireEvent.keyDown(input, { key: 'e' });
    fireEvent.keyDown(input, { key: 'l' });
    fireEvent.keyDown(input, { key: 'l' });
    fireEvent.keyDown(input, { key: 'o' });

    await waitFor(() => {
      expect(input).toHaveAttribute('readonly');
    });
  });

  it('displays correct time formatting', () => {
    render(
      <TypingArea
        lesson={mockLesson}
        onComplete={mockOnComplete}
      />
    );

    expect(screen.getByText('0:00')).toBeInTheDocument();
  });

  it('handles single character lessons correctly', async () => {
    const singleCharLesson: Lesson = {
      ...mockLesson,
      text: 'x',
    };

    render(
      <TypingArea
        lesson={singleCharLesson}
        onComplete={mockOnComplete}
      />
    );

    const input = screen.getByRole('textbox');

    fireEvent.keyDown(input, { key: 'x' });

    await waitFor(() => {
      expect(screen.getByText('🎉 Lesson Completed!')).toBeInTheDocument();
    });
  });
});