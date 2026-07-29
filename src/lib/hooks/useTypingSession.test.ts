import { renderHook, act } from '@testing-library/react';
import { useTypingSession } from './useTypingSession';
import { Lesson } from '@/types/lesson';

const mockLesson: Lesson = {
  id: 'test-lesson',
  title: 'Test Lesson',
  description: 'A test lesson for unit tests',
  level: 1,
  text: 'test',
  targetKeys: ['t', 'e', 's'],
  minAccuracy: 80,
  unlockConditions: [],
  fingerMapping: {
    t: 'left-index',
    e: 'left-middle',
    s: 'left-ring',
  },
};

describe('useTypingSession', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with initial state', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    expect(result.current.state.currentIndex).toBe(0);
    expect(result.current.state.totalErrors).toBe(0);
    expect(result.current.state.startTime).toBeNull();
    expect(result.current.state.typedChars).toHaveLength(0);
    expect(result.current.state.isCompleted).toBe(false);
  });

  it('calculates initial metrics correctly', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    const { currentMetrics } = result.current.state;
    expect(currentMetrics.WPM).toBe(0);
    expect(currentMetrics.CPM).toBe(0);
    expect(currentMetrics.accuracy).toBe(100);
    expect(currentMetrics.errors).toBe(0);
  });

  it('starts timer on first key press', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    expect(result.current.state.startTime).toBeNull();

    act(() => {
      result.current.actions.handleKeyPress('t');
    });

    expect(result.current.state.startTime).toBeTruthy();
  });

  it('advances index on correct key', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    act(() => {
      result.current.actions.handleKeyPress('t');
    });

    expect(result.current.state.currentIndex).toBe(1);
    expect(result.current.state.totalErrors).toBe(0);
  });

  it('increments error count on incorrect key', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    act(() => {
      result.current.actions.handleKeyPress('x'); // Incorrect
    });

    expect(result.current.state.currentIndex).toBe(0); // Doesn't advance
    expect(result.current.state.totalErrors).toBe(1);
  });

  it('tracks typed characters correctly', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    act(() => {
      result.current.actions.handleKeyPress('t');
      result.current.actions.handleKeyPress('x'); // Incorrect
      result.current.actions.handleKeyPress('e');
    });

    const { typedChars } = result.current.state;
    expect(typedChars).toHaveLength(3);
    expect(typedChars[0]).toMatchObject({
      char: 't',
      isCorrect: true,
      expected: 't',
      position: 0,
    });
    expect(typedChars[1]).toMatchObject({
      char: 'x',
      isCorrect: false,
      expected: 'e',
      position: 1,
    });
  });

  it('calculates metrics in real-time', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    // Mock time passing
    const startTime = Date.now();
    act(() => {
      jest.advanceTimersByTime(1000 * 60); // 1 minute
      result.current.actions.handleKeyPress('t');
      result.current.actions.handleKeyPress('e');
      result.current.actions.handleKeyPress('s');
      result.current.actions.handleKeyPress('t');
    });

    const { currentMetrics } = result.current.state;
    expect(currentMetrics.totalChars).toBe(4);
    expect(currentMetrics.accuracy).toBe(100);
    // CPM should be 4 / 1 = 4 (rounded)
    expect(currentMetrics.CPM).toBeGreaterThan(0);
    // WPM should be (4/5) / 1 = 0.8 (rounded to 1)
    expect(currentMetrics.WPM).toBeGreaterThan(0);

    jest.useRealTimers();
  });

  it('completes lesson when reaching end', () => {
    const onComplete = jest.fn();
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson, onComplete })
    );

    act(() => {
      result.current.actions.handleKeyPress('t');
      result.current.actions.handleKeyPress('e');
      result.current.actions.handleKeyPress('s');
      result.current.actions.handleKeyPress('t');
    });

    expect(result.current.state.isCompleted).toBe(true);
    expect(onComplete).toHaveBeenCalledWith(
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

  it('calculates lesson pass/fail based on minAccuracy', () => {
    const lessonWithHighAccuracy: Lesson = {
      ...mockLesson,
      minAccuracy: 100,
      text: 'a',
    };

    const { result, rerender } = renderHook((props) =>
      useTypingSession(props),
      {
        initialProps: { lesson: lessonWithHighAccuracy },
      }
    );

    // First with perfect accuracy
    act(() => {
      result.current.actions.handleKeyPress('a');
    });

    expect(result.current.state.currentMetrics.passed).toBe(true);

    // Test failed scenario with different lesson
    act(() => {
      result.current.actions.reset();
    });

    const lowAccuracyLesson: Lesson = {
      ...lessonWithHighAccuracy,
      text: 'ab',
      minAccuracy: 100,
    };

    rerender({ lesson: lowAccuracyLesson });

    act(() => {
      result.current.actions.handleKeyPress('x'); // Wrong
      result.current.actions.handleKeyPress('b'); // Correct
    });

    expect(result.current.state.currentMetrics.passed).toBe(false);
  });

  it('resets state when reset is called', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    act(() => {
      result.current.actions.handleKeyPress('t');
      result.current.actions.handleKeyPress('x');
    });

    expect(result.current.state.currentIndex).toBe(1);
    expect(result.current.state.totalErrors).toBe(1);
    expect(result.current.state.typedChars).toHaveLength(2);

    act(() => {
      result.current.actions.reset();
    });

    expect(result.current.state.currentIndex).toBe(0);
    expect(result.current.state.totalErrors).toBe(0);
    expect(result.current.state.typedChars).toHaveLength(0);
    expect(result.current.state.startTime).toBeNull();
  });

  it('ignores key presses when completed', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    // Complete the lesson
    act(() => {
      Array.from('test').forEach(char => {
        result.current.actions.handleKeyPress(char);
      });
    });

    expect(result.current.state.isCompleted).toBe(true);

    // Additional key presses should be ignored
    act(() => {
      result.current.actions.handleKeyPress('x');
    });

    expect(result.current.state.currentIndex).toBe(4);
    expect(result.current.state.typedChars).toHaveLength(4);
  });

  it('calculates error positions correctly', () => {
    const { result } = renderHook(() =>
      useTypingSession({ lesson: mockLesson })
    );

    act(() => {
      result.current.actions.handleKeyPress('t'); // Correct
      result.current.actions.handleKeyPress('x'); // Wrong at pos 1
      result.current.actions.handleKeyPress('z'); // Wrong at pos 2
    });

    const { errorPositions } = result.current.state;
    expect(errorPositions.has(1)).toBe(true);
    expect(errorPositions.has(2)).toBe(true);
    expect(errorPositions.has(0)).toBe(false);
  });
});