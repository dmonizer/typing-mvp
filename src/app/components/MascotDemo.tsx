import React, { useState, useEffect } from 'react';
import { Mascot, MascotState } from './Mascot';
import styles from './MascotDemo.module.css';

const demoStates: MascotState[] = [
  'idle',
  'thinking',
  'typing',
  'error',
  'success',
  'celebration',
  'encouraging'
];

const stateDescriptions = {
  idle: "Mascot is waiting for the user to start typing",
  thinking: "User is taking time to read and type",
  typing: "User is actively typing",
  error: "User made typing mistakes",
  success: "User completed the lesson",
  celebration: "Exceptional performance achieved",
  encouraging: "General encouragement during low progress"
};

export const MascotDemo: React.FC = () => {
  const [currentState, setCurrentState] = useState<MascotState>('idle');
  const [wpm, setWpm] = useState(45);
  const [accuracy, setAccuracy] = useState(92);
  const [position, setPosition] = useState<'bottom-left' | 'bottom-right' | 'bottom-center'>('bottom-left');
  const [autoCycle, setAutoCycle] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (autoCycle) {
      let currentIndex = 0;
      interval = setInterval(() => {
        currentIndex = (currentIndex + 1) % demoStates.length;
        const newState = demoStates[currentIndex];
        setCurrentState(newState);

        // Adjust metrics based on state
        if (newState === 'celebration') {
          setWpm(75);
          setAccuracy(98);
        } else if (newState === 'error') {
          setWpm(15);
          setAccuracy(65);
        } else if (newState === 'success') {
          setWpm(55);
          setAccuracy(95);
        } else {
          setWpm(45);
          setAccuracy(92);
        }
      }, 4000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoCycle]);

  const handleManualStateChange = (state: MascotState) => {
    setCurrentState(state);
    setAutoCycle(false); // Stop auto cycle when manually changed
  };

  const cycleToNext = () => {
    const currentIndex = demoStates.indexOf(currentState);
    const nextState = demoStates[(currentIndex + 1) % demoStates.length];
    handleManualStateChange(nextState);
  };

  const cycleToPrevious = () => {
    const currentIndex = demoStates.indexOf(currentState);
    const prevState = demoStates[(currentIndex - 1 + demoStates.length) % demoStates.length];
    handleManualStateChange(prevState);
  };

  const getPerformanceMetrics = () => {
    switch (currentState) {
      case 'celebration':
        return { wpm: 75, accuracy: 98 };
      case 'error':
        return { wpm: 15, accuracy: 65 };
      case 'success':
        return { wpm: 55, accuracy: 95 };
      default:
        return { wpm, accuracy };
    }
  };

  const metrics = getPerformanceMetrics();

  return (
    <div className={styles.demoContainer}>
      <div className={styles.controls}>
        <h1>🤖 Mascot Demo</h1>
        <p>Try different mascot states and see how it reacts!</p>

        <div className={styles.stateControls}>
          <h3>TypeSelector</h3>
          <div className={styles.buttons}>
            {demoStates.map((state) => (
              <button
                key={state}
                onClick={() => handleManualStateChange(state)}
                className={`${styles.stateButton} ${
                  currentState === state ? styles.active : ''
                }`}
              >
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </button>
            ))}
          </div>

          <div className={styles.navigation}>
            <button onClick={cycleToPrevious} className={styles.navButton}>
              ⬅️ Previous
            </button>
            <button onClick={cycleToNext} className={styles.navButton}>
              Next ➡️
            </button>
          </div>
        </div>

        <div className={styles.positionSelector}>
          <h3>Position</h3>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value as any)}
            className={styles.positionSelect}
          >
            <option value="bottom-left">Bottom Left</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-center">Bottom Center</option>
          </select>
        </div>

        <div className={styles.autoCycle}>
          <label>
            <input
              type="checkbox"
              checked={autoCycle}
              onChange={(e) => setAutoCycle(e.target.checked)}
              className={styles.checkbox}
            />
            Auto-cycle states every 4 seconds
          </label>
        </div>

        <div className={styles.metricsDisplay}>
          <div className={styles.metric}>
            <span>Current State:</span>
            <strong>{currentState.toUpperCase()}</strong>
          </div>
          <div className={styles.metric}>
            <span>WPM:</span>
            <strong>{metrics.wpm}</strong>
          </div>
          <div className={styles.metric}>
            <span>Accuracy:</span>
            <strong>{metrics.accuracy}%</strong>
          </div>
        </div>

        <div className={styles.description}>
          <h4>State Description:</h4>
          <p>{stateDescriptions[currentState]}</p>
        </div>
      </div>

      <div className={styles.mascotArea}>
        <Mascot
          typingState={currentState}
          accuracy={metrics.accuracy}
          wpm={metrics.wpm}
          position={position}
        />

        <div className={styles.typingPlaceholder}>
          <div className={styles.textLines}>
            <div className={styles.line}>The quick brown fox jumps over the lazy dog</div>
            <div className={styles.line}>This is a demo text to show the mascot in action</div>
            <div className={styles.line}>Try different states to see how it reacts!</div>
          </div>
          <div className={styles.keyboard}>
            <span>💻 Press keys to simulate typing..</span>
          </div>
        </div>
      </div>
    </div>
  );
};