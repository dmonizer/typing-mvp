import React, { useState, useEffect, useCallback, useRef } from 'react';
import { EnhancedMascot } from './EnhancedMascot';
import { createMascotManager } from '@/lib/typingEventHandler';
import styles from './EnhancedMascotDemo.module.css';

const demoStates = [
  'idle',
  'thinking',
  'typing',
  'error',
  'success',
  'celebration',
  'encouraging'
] as const;

type MascotState = typeof demoStates[number];

interface DemoMetrics {
  wpm: number;
  accuracy: number;
  errors: number;
  totalTyped: number;
  lessonProgress: number;
}

const EnhancedMascotDemo: React.FC = () => {
  const [currentState, setCurrentState] = useState<MascotState>('idle');
  const [metrics, setMetrics] = useState<DemoMetrics>({
    wpm: 45,
    accuracy: 92,
    errors: 3,
    totalTyped: 150,
    lessonProgress: 0.5
  });
  const [position, setPosition] = useState<'bottom-left' | 'bottom-right' | 'bottom-center'>('bottom-left');
  const [autoTyping, setAutoTyping] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const [expectedText] = useState('The quick brown fox jumps over the lazy dog. Learning to type is fun and rewarding!');

  const typingIntervalRef = useRef<NodeJS.Timeout>();
  const mascotManager = useRef(createMascotManager());

  // Initialize mascot manager with callbacks
  useEffect(() => {
    mascotManager.current = createMascotManager(
      (newState) => setCurrentState(newState),
      (newMetrics) => {
        setMetrics({
          wpm: newMetrics.wpm,
          accuracy: newMetrics.accuracy,
          errors: newMetrics.errors,
          totalTyped: newMetrics.totalTyped,
          lessonProgress: newMetrics.lessonProgress
        });
      }
    );
  }, []);

  // Auto-typing simulation
  useEffect(() => {
    if (autoTyping) {
      const simulateTyping = () => {
        if (currentText.length < expectedText.length) {
          const nextChar = expectedText[currentText.length];
          const isCorrect = Math.random() > 0.1; // 90% accuracy

          mascotManager.current.handleKeypress(
            {
              key: nextChar,
              isCorrect,
              timestamp: Date.now()
            },
            currentText + nextChar,
            expectedText
          );

          setCurrentText(prev => prev + nextChar);
        } else {
          // Lesson complete
          mascotManager.current.handleLessonComplete({
            ...metrics,
            wpm: metrics.wpm,
            accuracy: metrics.accuracy,
            errors: metrics.errors,
            totalTyped: metrics.totalTyped,
            lessonProgress: 1,
            startTime: Date.now() - 120000,
            duration: 2
          });
          clearInterval(typingIntervalRef.current);
          setAutoTyping(false);
        }
      };

      typingIntervalRef.current = setInterval(simulateTyping, 200);
    }

    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, [autoTyping, currentText, expectedText, metrics]);

  // Manual state controls
  const handleManualStateChange = useCallback((state: MascotState) => {
    setCurrentState(state);
    // Update metrics based on state
    updateMetricsForState(state);
    setAutoTyping(false);
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }
  }, []);

  // Context-based state changes
  const handleContextChange = useCallback((newMetrics: Partial<DemoMetrics>) => {
    const updatedMetrics = { ...metrics, ...newMetrics };
    setMetrics(updatedMetrics);

    // Simulate state change based on context
    let newState = currentState;
    if (updatedMetrics.accuracy <= 70) {
      newState = 'error';
    } else if (updatedMetrics.wpm >= 60 && updatedMetrics.accuracy >= 95) {
      newState = 'celebration';
    } else if (updatedMetrics.wpm === 0 && updatedMetrics.totalTyped === 0) {
      newState = 'idle';
    } else if (updatedMetrics.totalTyped > 0 && updatedMetrics.wpm === 0) {
      newState = 'thinking';
    } else if (updatedMetrics.wpm > 30) {
      newState = 'typing';
    } else {
      newState = 'encouraging';
    }

    setCurrentState(newState);
  }, [currentState, metrics]);

  const updateMetricsForState = (state: MascotState) => {
    const stateMetrics = {
      idle: { wpm: 0, accuracy: 100, errors: 0, lessonProgress: 0 },
      thinking: { wpm: 5, accuracy: 95, errors: 0, lessonProgress: 0.2 },
      typing: { wpm: 45, accuracy: 90, errors: 2, lessonProgress: 0.5 },
      error: { wpm: 20, accuracy: 65, errors: 8, lessonProgress: 0.6 },
      success: { wpm: 55, accuracy: 95, errors: 1, lessonProgress: 1 },
      celebration: { wpm: 75, accuracy: 98, errors: 0, lessonProgress: 1 },
      encouraging: { wpm: 25, accuracy: 85, errors: 3, lessonProgress: 0.3 }
    };

    setMetrics(prev => ({ ...prev, ...stateMetrics[state] }));
  };

  const resetDemo = () => {
    setCurrentText('');
    setAutoTyping(false);
    setCurrentState('idle');
    setMetrics({
      wpm: 0,
      accuracy: 100,
      errors: 0,
      totalTyped: 0,
      lessonProgress: 0
    });
    mascotManager.current.reset();
  };

  const toggleAutoTyping = () => {
    if (autoTyping) {
      setAutoTyping(false);
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    } else {
      setCurrentText('');
      mascotManager.current.reset();
      setAutoTyping(true);
    }
  };

  // Advanced metrics display
  const getPerformanceDescription = () => {
    const { wpm, accuracy } = metrics;
    if (wpm >= 60 && accuracy >= 95) return "🚀 Excellent!";
    if (wpm >= 45 && accuracy >= 90) return "⭐ Great job!";
    if (wpm >= 25 && accuracy >= 80) return "👍 Good progress!";
    if (wpm >= 15) return "📈 Keep improving!";
    return "💪 You're learning!";
  };

  return (
    <div className={styles.demoContainer}>
      <div className={styles.controls}>
        <h1>🤖 Enhanced Mascot Demo</h1>
        <p>Experience the full mascot animation system with real typing metrics!</p>

        <div className={styles.metricsPanel}>
          <h3>Live Metrics</h3>
          <div className={styles.metricsGrid}>
            <div className={styles.metric}>
              <label>Speed</label>
              <span>{metrics.wpm} WPM</span>
            </div>
            <div className={styles.metric}>
              <label>Accuracy</label>
              <span>{metrics.accuracy}%</span>
            </div>
            <div className={styles.metric}>
              <label>Errors</label>
              <span>{metrics.errors}</span>
            </div>
            <div className={styles.metric}>
              <label>Progress</label>
              <span>{(metrics.lessonProgress * 100).toFixed(0)}%</span>
            </div>
          </div>
          <div className={styles.performanceBadge}>
            {getPerformanceDescription()}
          </div>
        </div>

        <div className={styles.stateControls}>
          <h3>Test Specific States</h3>
          <div className={styles.buttonGrid}>
            {demoStates.map((state) => (
              <button
                key={state}
                onClick={() => handleManualStateChange(state)}
                className={`${styles.stateButton} ${
                  currentState === state ? styles.active : ''
                } ${state === currentState ? styles[state] : ''}`}
                title={`Activate ${state} state with example metrics`}
              >
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.controlsSection}>
          <h3>Interactive Testing</h3>
          <div className={styles.controlRow}>
            <button
              onClick={toggleAutoTyping}
              className={`${styles.actionButton} ${autoTyping ? styles.stop : styles.start}`}
            >
              {autoTyping ? '⏸️ Stop Auto-Typing' : '▶️ Start Auto-Typing'}
            </button>
            <button
              onClick={resetDemo}
              className={styles.actionButton}
            >
              🔄 Reset
            </button>
          </div>

          <div className={styles.positionControl}>
            <label>Position: </label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as ('bottom-left' | 'bottom-right' | 'bottom-center'))}}
              className={styles.select}
            >
              <option value="bottom-left">Bottom Left</option>
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-center">Bottom Center</option>
            </select>
          </div>

          <div className={styles.manualMetrics}>
            <h4>Manual Metric Adjustment</h4>
            <div className={styles.sliderGroup}>
              <label>
                WPM: {metrics.wpm}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={metrics.wpm}
                  onChange={(e) => handleContextChange({ wpm: Number(e.target.value) })}
                />
              </label>
              <label>
                Accuracy: {metrics.accuracy}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={metrics.accuracy}
                  onChange={(e) => handleContextChange({ accuracy: Number(e.target.value) })}
                />
              </label>
            </div>
          </div>
        </div>

        <div className={styles.stateInfo}>
          <h4>Current State: {currentState.toUpperCase()}</h4>
          <p className={styles.description}>
            {getStateDescription(currentState)}
          </p>
        </div>
      </div>

      <div className={styles.mascotArea}>
        <EnhancedMascot
          typingState={currentState}
          context={metrics}
          position={position}
        />

        <div className={styles.typingZone}>
          <div className={styles.textDisplay}>
            <h4>Demo Text:</h4>
            <div className={styles.text}
                 dangerouslySetInnerHTML={{
                   __html: expectedText.split('').map((char, index) => {
                     const isTyped = index < currentText.length;
                     const isCorrect = currentText[index] === char;

                     return `<span class="${
                       !isTyped ? styles.untyped :
                       isCorrect ? styles.correct :
                       styles.incorrect
                     }">${char}</span>`;
                   }).join('')
                 }}
            />
          </div>

          {!autoTyping && (
            <div className={styles.manualInstructions}>
              <p>💡 Press any key to simulate typing, or use the controls above</p>
              <p>📊 Try different metric combinations to see mascot reactions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getStateDescription = (state: MascotState): string => {
  const descriptions = {
    idle: "Mascot is waiting and ready to cheer you on! Perfect for starting lessons.",
    thinking: "Taking a thoughtful pause. Encourages patience and careful consideration.",
    typing: "Active typing mode - showing enthusiasm and motivation for progress.",
    error: "Oops! Made mistakes. Offering encouragement and tips to improve accuracy.",
    success: "Lesson completed! Celebrating accomplishment and progress achieved.",
    celebration: "Outstanding performance! Full celebration with fireworks and stars.",
    encouraging: "During slow progress - providing motivation and gentle encouragement."
  };
  return descriptions[state];
};

export default EnhancedMascotDemo;