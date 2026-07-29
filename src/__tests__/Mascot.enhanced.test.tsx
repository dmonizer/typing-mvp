import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Mascot from '@/app/components/Mascot';
import { MascotState } from '@/app/components/Mascot';

// Mock context
const mockContext = {
  wpm: 30,
  accuracy: 85,
  errors: 2,
  totalTyped: 20,
  lessonProgress: 0.5,
  streak: 5,
  combo: 3
};

describe('Enhanced Mascot Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Pixel Art Animation States', () => {
    test('renders idle state correctly', () => {
      render(
        <Mascot
          typingState="idle"
          context={mockContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText('WHITETFIM', { exact: false })).toBeInTheDocument();
    });

    test('renders typing state with animation', () => {
      render(
        <Mascot
          typingState="typing"
          context={mockContext}
          pixelArt={true}
        />
      );

      expect(container.querySelector('.animated')).toBeInTheDocument();
    });

    test('renders error state with visual feedback', () => {
      const errorContext = { ...mockContext, errors: 5, accuracy: 60 };

      render(
        <Mascot
          typingState="error"
          context={errorContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText('ERROR')).toBeInTheDocument();
    });

    test('renders celebration state for high achievements', () => {
      const celebrationContext = { ...mockContext, wpm: 65, accuracy: 98, lessonProgress: 1 };

      render(
        <Mascot
          typingState="celebration"
          context={celebrationContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText('🎊')).toBeInTheDocument();
    });
  });

  describe('Dynamic Messages', () => {
    test('shows WPM-based messages', () => {
      const fastContext = { ...mockContext, wpm: 50 };

      render(
        <Mascot
          typingState="typing"
          context={fastContext}
        />
      );

      expect(screen.getByText(/superhero/i, { exact: false })).toBeInTheDocument();
    });

    test('shows accuracy-based messages', () => {
      const accurateContext = { ...mockContext, accuracy: 95 };

      render(
        <Mascot
          typingState="success"
          context={accurateContext}
        />
      );

      expect(screen.getByText(/king|queen/i, { exact: false })).toBeInTheDocument();
    });

    test('shows streak-based messages', () => {
      const streakContext = { ...mockContext, streak: 15 };

      render(
        <Mascot
          typingState="typing"
          context={streakContext}
        />
      );

      expect(screen.getByText(/master/i, { exact: false })).toBeInTheDocument();
    });

    test('shows progress-based messages', () => {
      const progressContext = { ...mockContext, lessonProgress: 0.9 };

      render(
        <Mascot
          typingState="success"
          context={progressContext}
        />
      );

      expect(screen.getByText(/10% to victory/i, { exact: false })).toBeInTheDocument();
    });
  });

  describe('Enhanced Context Features', () => {
    test('displays combo achievements', () => {
      const highComboContext = { ...mockContext, combo: 8 };

      render(
        <Mascot
          typingState="typing"
          context={highComboContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText(/combo!/i, { exact: false })).toBeInTheDocument();
    });

    test('shows console metrics display', () => {
      render(
        <Mascot
          typingState="typing"
          context={mockContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText('WPM: 30')).toBeInTheDocument();
      expect(screen.getByText('ACCURACY: 85%')).toBeInTheDocument();
      expect(screen.getByText('PROGRESS: 50%')).toBeInTheDocument();
    });
  });

  describe('Particle Effects', () => {
    test('enables particle effects when enabled', () => {
      render(
        <Mascot
          typingState="celebration"
          context={mockContext}
          enableParticles={true}
          pixelArt={true}
        />
      );

      expect(screen.queryByText('✨')).toBeInTheDocument();
    });

    test('disables particle effects when disabled', () => {
      render(
        <Mascot
          typingState="celebration"
          context={mockContext}
          enableParticles={false}
          pixelArt={true}
        />
      );

      expect(screen.queryByText('✨')).not.toBeInTheDocument();
    });
  });

  describe('Positioning', () => {
    test('supports different positioning options', () => {
      const positions = ['bottom-left', 'bottom-right', 'bottom-center', 'top-left', 'top-right'] as const;

      positions.forEach(position => {
        render(
          <Mascot
            typingState="idle"
            context={mockContext}
            position={position}
          />
        );

        expect(screen.getByRole('img', { name: 'mascot' })).toBeInTheDocument();
        cleanup();
      });
    });
  });

  describe('Responsive Design', () => {
    test('adapts to mobile screens', () => {
      global.innerWidth = 375;
      global.dispatchEvent(new Event('resize'));

      render(
        <Mascot
          typingState="idle"
          context={mockContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText('WHITETFIM')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    test('provides ARIA labels for screen readers', () => {
      render(
        <Mascot
          typingState="success"
          context={mockContext}
          pixelArt={true}
        />
      );

      expect(screen.getByRole('img')).toBeInTheDocument();
    });

    test('supports reduced motion preferences', () => {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
        })),
      });

      render(
        <Mascot
          typingState="typing"
          context={mockContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText('WHITETFIM')).toBeInTheDocument();
    });
  });

  describe('Motivational Messaging', () => {
    test('provides contextual encouragement messages', () => {
      const beginnerContext = { ...mockContext, wpm: 10, accuracy: 65, errors: 8 };

      render(
        <Mascot
          typingState="encouraging"
          context={beginnerContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText(/expert started/i, { exact: false })).toBeInTheDocument();
    });

    test('adapts messages to user performance', () => {
      const expertContext = { ...mockContext, wpm: 60, accuracy: 98 };

      render(
        <Mascot
          typingState="success"
          context={expertContext}
          pixelArt={true}
        />
      );

      expect(screen.getByText(/mastery|king|queen/i, { exact: false })).toBeInTheDocument();
    });
  });
});