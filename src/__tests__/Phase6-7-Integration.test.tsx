import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import VisualKeyboard from '@/app/components/VisualKeyboard';
import Mascot from '@/app/components/Mascot';
import { Lesson } from '@/types/lesson';
import { Finger } from '@/lib/fingerMappings';

describe('Phase 6 & 7 Integration - Visual Keyboard + Mascot', () => {
  const mockLesson: Lesson = {
    id: 'integration-test-1',
    title: 'Phase 6-7 Integration Test',
    description: 'Testing enhanced VisualKeyboard and Mascot integration',
    level: 1,
    text: 'hello world',
    fingerMapping: {
      'h': 'leftIndex' as Finger,
      'e': 'leftMiddle' as Finger,
      'l': 'rightRing' as Finger,
      'o': 'rightRing' as Finger,
      ' ': 'thumbs' as Finger,
      'w': 'leftRing' as Finger,
      'r': 'leftIndex' as Finger,
      'd': 'rightPinky' as Finger,
    }
  };

  describe('Pixel Art Aesthetic Consistency', () => {
    test('both components use pixel art styling', () => {
      const { container: keyboardContainer } = render(
        <VisualKeyboard
          lesson={mockLesson}
          currentCharIndex={0}
          pixelArt={true}
          size="medium"
        />
      );

      const { container: mascotContainer } = render(
        <Mascot
          typingState="idle"
          context={{ wpm: 0, accuracy: 0, errors: 0, totalTyped: 0, lessonProgress: 0 }}
          pixelArt={true}
        />
      );

      expect(keyboardContainer.querySelector('text')).toHaveStyle('font-family: "Press Start 2P"');
    });
  });

  describe('Finger Mapping Integration', () => {
    test('VisualKeyboard provides finger guidance to Mascot', () => {
      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={0}
            showFingerIndicators={true}
            pixelArt={true}
          />
          <Mascot
            typingState="typing"
            context={{ wpm: 30, accuracy: 90, errors: 1, totalTyped: 15, lessonProgress: 0.75 }}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('TYPE: h')).toBeInTheDocument();
      expect(screen.getByText(/use left index/i, { exact: false })).toBeInTheDocument();
    });
  });

  describe('Motivational Feedback System', () => {
    test('Mascot reacts to VisualKeyboard key presses', () => {
      const mockOnKeyPress = jest.fn();

      const { container } = render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={0}
            onKeyPress={mockOnKeyPress}
            pixelArt={true}
          />
          <Mascot
            typingState="success"
            context={{ wpm: 45, accuracy: 95, errors: 0, totalTyped: 20, lessonProgress: 1 }}
            pixelArt={true}
          />
        </>
      );

      const keyButton = screen.getByText('h').closest('[role="button"]');
      fireEvent.mouseDown(keyButton!);

      expect(mockOnKeyPress).toHaveBeenCalledWith('h', 'leftIndex', true);
    });

    test('provides contextual feedback based on typing performance', () => {
      const highPerformance = { wpm: 60, accuracy: 98, errors: 0, totalTyped: 25, lessonProgress: 1 };

      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={4}
            pixelArt={true}
          />
          <Mascot
            typingState="celebration"
            context={highPerformance}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText(/legendary/i, { exact: false })).toBeInTheDocument();
    });
  });

  describe('Game-like Experience', () => {
    test('creates cohesive gaming experience', () => {
      const advancingContext = { wpm: 25, accuracy: 85, errors: 2, totalTyped: 10, lessonProgress: 0.5 };

      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={2}
            pixelArt={true}
          />
          <Mascot
            typingState="encouraging"
            context={advancingContext}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('51% to victory')).toBeInTheDocument();
      expect(screen.getByText('Halfway there')).toBeInTheDocument();
    });

    test('handles special character sequences', () => {
      const specialLesson: Lesson = {
        ...mockLesson,
        text: 'Hi! A-B test',
        fingerMapping: {
          'H': 'leftIndex',
          'i': 'rightMiddle',
          '!': 'rightPinky',
          ' ': 'thumbs',
          'A': 'leftPinky',
          '-': 'rightPinky',
          'B': 'leftIndex'
        }
      };

      render(
        <>
          <VisualKeyboard
            lesson={specialLesson}
            currentCharIndex={5}
            pixelArt={true}
          />
          <Mascot
            typingState="thinking"
            context={{ wpm: 15, accuracy: 70, errors: 3, totalTyped: 8, lessonProgress: 0.4 }}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('A')).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    test('components adapt to different viewport sizes', () => {
      global.innerWidth = 320;
      global.dispatchEvent(new Event('resize'));

      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={0}
            size="large"
            pixelArt={true}
          />
          <Mascot
            typingState="idle"
            context={{ wpm: 0, accuracy: 0, errors: 0, totalTyped: 0, lessonProgress: 0 }}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('🎯 TARGET!')).toBeInTheDocument();
    });

    test('maintains functionality on narrow screens', () => {
      global.innerWidth = 768;
      global.dispatchEvent(new Event('resize'));

      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={0}
            pixelArt={true}
          />
          <Mascot
            typingState="typing"
            context={{ wpm: 35, accuracy: 92, errors: 1, totalTyped: 18, lessonProgress: 0.8 }}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('60% to victory')).toBeInTheDocument();
    });
  });

  describe('State Synchronization', () => {
    test('synchronizes typing events between components', () => {
      const mockOnKeyPress = jest.fn();

      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={3}
            onKeyPress={mockOnKeyPress}
            pixelArt={true}
          />
          <Mascot
            typingState="error"
            context={{ wpm: 20, accuracy: 75, errors: 4, totalTyped: 15, lessonProgress: 0.3 }}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('Focus on one key at a time')).toBeInTheDocument();
    });

    test('provides consistent user feedback', () => {
      const finalContext = { wpm: 55, accuracy: 96, errors: 0, totalTyped: 30, lessonProgress: 1 };

      render(
        <>
          <VisualKeyboard
            lesson={mockLesson}
            currentCharIndex={mockLesson.text.length - 1}
            pixelArt={true}
          />
          <Mascot
            typingState="celebration"
            context={finalContext}
            pixelArt={true}
          />
        </>
      );

      expect(screen.getByText('Congratulations!')).toBeInTheDocument();
    });
  });
});