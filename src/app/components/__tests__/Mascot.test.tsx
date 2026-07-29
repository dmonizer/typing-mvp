import React from 'react';
import { render, screen } from '@testing-library/react';
import { Mascot, MascotState } from '../Mascot';

describe('Mascot Component', () => {
  const mockMetrics = {
    wpm: 45,
    accuracy: 92,
  };

  const mockMessage = {
    text: "Great job! Keep going!",
    duration: 2000,
  };

  it('renders in idle state with default positioning', () => {
    render(<Mascot typingState="idle" {...mockMetrics} />);

    const mascotElement = screen.getByRole('img', { name: /^typing/, exact: false });
    expect(mascotElement).toBeInTheDocument();
    expect(mascotElement).toHaveClass('mascot');
    expect(mascotElement).toHaveClass('idleState');
  });

  it('renders in typing state with animation', () => {
    render(<Mascot typingState="typing" {...mockMetrics} />);

    const mascotElement = screen.getByRole('img', { name: /^typing/, exact: false });
    expect(mascotElement).toHaveClass('typingState');
  });

  it('displays custom message when provided', () => {
    render(
      <Mascot
        typingState="success"
        {...mockMetrics}
        showMessage={mockMessage}
      />
    );

    expect(screen.getByText('Great job! Keep going!')).toBeInTheDocument();
  });

  it('positions correctly in different locations', () => {
    const { container } = render(
      <Mascot
        typingState="idle"
        {...mockMetrics}
        position="bottom-right"
      />
    );

    const containerElement = container.firstChild;
    expect(containerElement).toHaveClass('bottomRight');
  });

  it('handles success state with celebration for high performance', () => {
    const highMetrics = { wpm: 65, accuracy: 98 };
    const { getByText } = render(
      <Mascot
        typingState="celebration"
        {...highMetrics}
        showMessage={{ text: "🏆 Amazing! You're a typing superstar!", duration: 3000 }}
      />
    );

    expect(getByText(/Amazing.*superstar/i)).toBeInTheDocument();
  });

  it('handles error state with encouragement', () => {
    const lowMetrics = { wpm: 12, accuracy: 65 };
    const { getByText } = render(
      <Mascot
        typingState="error"
        {...lowMetrics}
        showMessage={{ text: "Don't worry! Mistakes help us learn.", duration: 2500 }}
      />
    );

    expect(getByText(/Don't worry.*learn/i)).toBeInTheDocument();
  });

  it('animates through pixel art frames in typing state', () => {
    jest.useFakeTimers();
    const { container } = render(
      <Mascot typingState="typing" {...mockMetrics} />
    );

    const spriteElement = container.querySelector('.sprite');
    expect(spriteElement).toBeInTheDocument();

    // Fast-forward time to see animation changes
    jest.advanceTimersByTime(1000);

    expect(spriteElement).toHaveTextContent(/typing/i);
    jest.clearAllTimers();
  });

  it('handles state transitions correctly', () => {
    const { rerender } = render(<Mascot typingState="idle" {...mockMetrics} />);

    const mascotElement = screen.getByRole('img', { name: /^typing/, exact: false });
    expect(mascotElement).toHaveClass('idleState');

    rerender(<Mascot typingState="success" {...mockMetrics} />);
    expect(mascotElement).toHaveClass('successState');
  });

  it('does not display on very small screens', () => {
    // Mock small screen
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 340,
    });

    const { container } = render(<Mascot typingState="idle" {...mockMetrics} />);

    const mascotElement = container.querySelector('.mascotContainer');
    expect(mascotElement).toHaveStyle('display: none');
  });
});

describe('Mascot State Integration', () => {
  it('selects appropriate message based on performance', () => {
    const { container } = render(
      <Mascot
        typingState="success"
        wpm={75}
        accuracy={98}
      />
    );

    const messageElement = container.querySelector('.messageText');
    expect(messageElement).toBeTruthy();
    expect(messageElement?.textContent).toMatch(/amazing|champion|superstar/i);
  });

  it('handles different performance levels appropriately', () => {
    const { container: medium } = render(
      <Mascot
        typingState="success"
        wpm={40}
        accuracy={88}
      />
    );

    const { container: low } = render(
      <Mascot
        typingState="success"
        wpm={25}
        accuracy={75}
      />
    );

    const mediumMessage = medium.querySelector('.messageText')?.textContent;
    const lowMessage = low.querySelector('.messageText')?.textContent;

    expect(mediumMessage).toMatch(/great|fantastic|good/i);
    expect(lowMessage).toMatch(/completion|focus.*accuracy/i);
  });
});