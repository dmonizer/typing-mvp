import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EnhancedMascot } from '@/app/components/EnhancedMascot';
import '@testing-library/jest-dom';

describe('EnhancedMascot Component', () => {
  const mockContext = {
    wpm: 45,
    accuracy: 92,
    errors: 3,
    totalTyped: 150,
    lessonProgress: 0.5,
    char: 'a'
  };

  const mockMessage = {
    text: 'Great job! Keep improving!',
    duration: 2000,
    priority: 'medium' as const
  };

  it('renders idle state by default', () => {
    render(
      <EnhancedMascot
        typingState="idle"
        context={mockContext}
      />
    );

    const mascot = screen.getByTestId('mascot');
    expect(mascot).toBeInTheDocument();
    expect(mascot).toHaveClass('mascot');
    expect(mascot).toHaveClass('idleState');
  });

  it('displays correct pixel art for idle state', () => {
    render(
      <EnhancedMascot
        typingState="idle"
        context={mockContext}
      />
    );

    const sprite = screen.getByTestId('sprite');
    expect(sprite).toContainHTML('╭─────╮');
    expect(sprite).toContainHTML('• •');
  });

  it('displays correct pixel art for typing state', () => {
    render(
      <EnhancedMascot
        typingState="typing"
        context={mockContext}
      />
    );

    const sprite = screen.getByTestId('sprite');
    expect(sprite).toContainHTML('> <');
    expect(sprite).toContainHTML('⌐   ⌐');
  });

  it('displays celebration effects for celebration state', () => {
    render(
      <EnhancedMascot
        typingState="celebration"
        context={{...mockContext, wpm: 75, accuracy: 98}}
      />
    );

    const sprite = screen.getByTestId('sprite');
    expect(sprite).toContainHTML('🎉');
    expect(sprite).toContainHTML('◕‿◕');
    expect(sprite).toContainHTML('🏆');
  });

  it('applies correct background colors for different states', () => {
    const { rerender, container } = render(
      <EnhancedMascot
        typingState="idle"
        context={mockContext}
      />
    );

    let mascot = container.querySelector('.mascot');
    expect(mascot).toHaveStyle("background-color: #fef3c7");
    expect(mascot).toHaveStyle("border-color: #fbbf24");

    rerender(
      <EnhancedMascot
        typingState="error"
        context={mockContext}
      />
    );

    mascot = container.querySelector('.mascot');
    expect(mascot).toHaveStyle("background-color: #fee2e2");
    expect(mascot).toHaveStyle("border-color: #ef4444");
  });

  it('displays custom message when provided', () => {
    render(
      <EnhancedMascot
        typingState="success"
        context={mockContext}
        showMessage={mockMessage}
      />
    );

    expect(screen.getByText('Great job! Keep improving!')).toBeInTheDocument();
  });

  it('shows contextual message based on metrics', async () => {
    const { rerender } = render(
      <EnhancedMascot
        typingState="success"
        context={{ ...mockContext, wpm: 75, accuracy: 98 }}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/superhero|amazing/i)).toBeInTheDocument();
    });

    rerender(
      <EnhancedMascot
        typingState="success"
        context={{ ...mockContext, wpm: 30, accuracy: 85 }}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/great/i)).toBeInTheDocument();
    });
  });

  it('adjusts text size based on responsive design', () => {
    render(
      <EnhancedMascot
        typingState="typing"
        context={mockContext}
      />
    );

    const sprite = screen.getByTestId('sprite');
    const pixel = sprite.querySelector('.pixel');
    expect(pixel).toHaveStyle('font-size: 8px');
  });

  it('handles position changes correctly', () => {
    const { rerender } = render(
      <EnhancedMascot
        typingState="idle"
        context={mockContext}
        position="bottom-left"
      />
    );

    let container = screen.getByTestId('mascot-container');
    expect(container).toHaveClass('bottomLeft');

    rerender(
      <EnhancedMascot
        typingState="idle"
        context={mockContext}
        position="bottom-right"
      />
    );

    container = screen.getByTestId('mascot-container');
    expect(container).toHaveClass('bottomRight');
  });

  it('cycles through animation frames', async () => {
    jest.useFakeTimers();

    render(
      <EnhancedMascot
        typingState="typing"
        context={mockContext}
      />
    );

    const sprite = screen.getByTestId('sprite');
    const initialContent = sprite.innerHTML;

    jest.advanceTimersByTime(600);

    await waitFor(() => {
      expect(sprite.innerHTML).not.toBe(initialContent);
    });

    jest.clearAllTimers();
  });

  it('calls onStateChange callback when state changes', () => {
    const mockCallback = jest.fn();
    const { rerender } = render(
      <EnhancedMascot
        typingState="idle"
        context={mockContext}
        onStateChange={mockCallback}
      />
    );

    expect(mockCallback).not.toHaveBeenCalled();

    rerender(
      <EnhancedMascot
        typingState="typing"
        context={mockContext}
        onStateChange={mockCallback}
      />
    );

    expect(mockCallback).toHaveBeenCalledWith('typing');
  });

  it('shows particles for celebration state', () => {
    render(
      <EnhancedMascot
        typingState="celebration"
        context={mockContext}
      />
    );

    expect(screen.getByText('✨')).toBeInTheDocument();
    expect(screen.getByText('⭐')).toBeInTheDocument();
    expect(screen.getByText('🎉')).toBeInTheDocument();
  });

  it('shows key indicator for typing state', () => {
    render(
      <EnhancedMascot
        typingState="typing"
        context={mockContext}
      />
    );

    expect(screen.getByText('⌨️')).toBeInTheDocument();
  });

  it('handles edge cases for metrics', () => {
    render(
      <EnhancedMascot
        typingState="error"
        context={{ ...mockContext, errors: 0, totalTyped: 0 }}
      />
    );

    expect(screen.getByTestId('mascot')).toBeInTheDocument();
  });

  it('hides message after duration', async () => {
    const customMessage = { ...mockMessage, duration: 100 };

    const { rerender } = render(
      <EnhancedMascot
        typingState="success"
        context={mockContext}
        showMessage={customMessage}
      />
    );

    expect(screen.getByText('Great job! Keep improving!')).toBeInTheDocument();

    rerender(
      <EnhancedMascot
        typingState="success"
        context={mockContext}
      />
    );

    await waitFor(() => {
      expect(screen.queryByText('Great job! Keep improving!')).not.toBeInTheDocument();
    });
  });
});