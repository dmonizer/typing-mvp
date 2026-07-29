import React, { useState, useMemo } from 'react';
import { Lesson } from '../../types/lesson';
import { Finger, getFingerStyling, getFingerDisplayName } from '../../lib/fingerMappings';
import styles from './VisualKeyboard.module.css';

export interface PixelKeyboardProps {
  lesson: Lesson;
  currentCharIndex: number;
  onKeyInteraction?: (key: string, finger: Finger, isCurrent: boolean) => void;
  showFingerIndicators?: boolean;
  showNextKey?: boolean;
  showFingerLegends?: boolean;
}

// Complete QWERTY keyboard layout with pixel-perfect sizing
const KEYBOARD_LAYOUT = [
  {
    row: 'function',
    keys: [
      { value: 'Escape', finger: 'leftPinky' as Finger, width: 1.5, label: 'ESC' },
      { value: 'F1', finger: 'leftPinky' as Finger, width: 1 },
      { value: 'F2', finger: 'leftPinky' as Finger, width: 1 },
      { value: 'F3', finger: 'leftPinky' as Finger, width: 1 },
      { value: 'F4', finger: 'leftPinky' as Finger, width: 1 },
      { value: 'F5', finger: 'leftRing' as Finger, width: 1 },
      { value: 'F6', finger: 'leftRing' as Finger, width: 1 },
      { value: 'F7', finger: 'leftMiddle' as Finger, width: 1 },
      { value: 'F8', finger: 'leftMiddle' as Finger, width: 1 },
      { value: 'F9', finger: 'leftIndex' as Finger, width: 1 },
      { value: 'F10', finger: 'leftIndex' as Finger, width: 1 },
      { value: 'F11', finger: 'rightIndex' as Finger, width: 1 },
      { value: 'F12', finger: 'rightIndex' as Finger, width: 1 },
      { value: 'Delete', finger: 'rightRing' as Finger, width: 1.5, label: 'DEL' }
    ]
  },
  {
    row: 'number',
    keys: [
      { value: '~', finger: 'leftPinky' as Finger, width: 1, label: '~', subtext: '`' },
      { value: '1', finger: 'leftPinky' as Finger, width: 1, label: '1', subtext: '!' },
      { value: '2', finger: 'leftRing' as Finger, width: 1, label: '2', subtext: '@' },
      { value: '3', finger: 'leftMiddle' as Finger, width: 1, label: '3', subtext: '#' },
      { value: '4', finger: 'leftIndex' as Finger, width: 1, label: '4', subtext: '$' },
      { value: '5', finger: 'leftIndex' as Finger, width: 1, label: '5', subtext: '%' },
      { value: '6', finger: 'rightIndex' as Finger, width: 1, label: '6', subtext: '^' },
      { value: '7', finger: 'rightIndex' as Finger, width: 1, label: '7', subtext: '&' },
      { value: '8', finger: 'rightMiddle' as Finger, width: 1, label: '8', subtext: '*' },
      { value: '9', finger: 'rightRing' as Finger, width: 1, label: '9', subtext: '(' },
      { value: '0', finger: 'rightPinky' as Finger, width: 1, label: '0', subtext: ')' },
      { value: '-', finger: 'rightPinky' as Finger, width: 1, label: '-', subtext: '_' },
      { value: '=', finger: 'rightPinky' as Finger, width: 1, label: '=', subtext: '+' },
      { value: 'Backspace', finger: 'rightPinky' as Finger, width: 2, label: '←', subtext: 'Back' }
    ]
  },
  {
    row: 'top',
    keys: [
      { value: 'Tab', finger: 'leftPinky' as Finger, width: 1.5, label: 'Tab' },
      { value: 'q', finger: 'leftPinky' as Finger, width: 1, label: 'Q' },
      { value: 'w', finger: 'leftRing' as Finger, width: 1, label: 'W' },
      { value: 'e', finger: 'leftMiddle' as Finger, width: 1, label: 'E' },
      { value: 'r', finger: 'leftIndex' as Finger, width: 1, label: 'R' },
      { value: 't', finger: 'leftIndex' as Finger, width: 1, label: 'T' },
      { value: 'y', finger: 'rightIndex' as Finger, width: 1, label: 'Y' },
      { value: 'u', finger: 'rightIndex' as Finger, width: 1, label: 'U' },
      { value: 'i', finger: 'rightMiddle' as Finger, width: 1, label: 'I' },
      { value: 'o', finger: 'rightRing' as Finger, width: 1, label: 'O' },
      { value: 'p', finger: 'rightPinky' as Finger, width: 1, label: 'P' },
      { value: '[', finger: 'rightPinky' as Finger, width: 1, label: '[', subtext: '{' },
      { value: ']', finger: 'rightPinky' as Finger, width: 1, label: ']', subtext: '}' },
      { value: '\\', finger: 'rightPinky' as Finger, width: 1.5, label: '\\', subtext: '|' }
    ]
  },
  {
    row: 'home',
    keys: [
      { value: 'CapsLock', finger: 'leftPinky' as Finger, width: 1.75, label: 'Caps' },
      { value: 'a', finger: 'leftPinky' as Finger, width: 1, label: 'A' },
      { value: 's', finger: 'leftRing' as Finger, width: 1, label: 'S' },
      { value: 'd', finger: 'leftMiddle' as Finger, width: 1, label: 'D' },
      { value: 'f', finger: 'leftIndex' as Finger, width: 1, label: 'F' },
      { value: 'g', finger: 'leftIndex' as Finger, width: 1, label: 'G' },
      { value: 'h', finger: 'rightIndex' as Finger, width: 1, label: 'H' },
      { value: 'j', finger: 'rightIndex' as Finger, width: 1, label: 'J' },
      { value: 'k', finger: 'rightMiddle' as Finger, width: 1, label: 'K' },
      { value: 'l', finger: 'rightRing' as Finger, width: 1, label: 'L' },
      { value: ';', finger: 'rightPinky' as Finger, width: 1, label: ';', subtext: ':' },
      { value: "'", finger: 'rightPinky' as Finger, width: 1, label: "'", subtext: '"' },
      { value: 'Enter', finger: 'rightPinky' as Finger, width: 2.25, label: '↵', subtext: 'Enter' }
    ]
  },
  {
    row: 'bottom',
    keys: [
      { value: 'Shift', finger: 'leftPinky' as Finger, width: 2.25, label: 'Shift' },
      { value: 'z', finger: 'leftPinky' as Finger, width: 1, label: 'Z' },
      { value: 'x', finger: 'leftRing' as Finger, width: 1, label: 'X' },
      { value: 'c', finger: 'leftMiddle' as Finger, width: 1, label: 'C' },
      { value: 'v', finger: 'leftIndex' as Finger, width: 1, label: 'V' },
      { value: 'b', finger: 'leftIndex' as Finger, width: 1, label: 'B' },
      { value: 'n', finger: 'rightIndex' as Finger, width: 1, label: 'N' },
      { value: 'm', finger: 'rightIndex' as Finger, width: 1, label: 'M' },
      { value: ',', finger: 'rightRing' as Finger, width: 1, label: ',', subtext: '<' },
      { value: '.', finger: 'rightRing' as Finger, width: 1, label: '.', subtext: '>' },
      { value: '/', finger: 'rightRing' as Finger, width: 1, label: '/', subtext: '?' },
      { value: 'Shift', finger: 'rightPinky' as Finger, width: 2.75, label: 'Shift' }
    ]
  },
  {
    row: 'space',
    keys: [
      { value: 'Control', finger: 'leftPinky' as Finger, width: 1.25, label: 'Ctrl' },
      { value: 'Meta', finger: 'leftPinky' as Finger, width: 1.25, label: 'Win' },
      { value: 'Alt', finger: 'leftPinky' as Finger, width: 1.25, label: 'Alt' },
      { value: 'Space', finger: 'thumbs' as Finger, width: 6.25, label: 'Space' },
      { value: 'Alt', finger: 'rightPinky' as Finger, width: 1.25, label: 'Alt' },
      { value: 'Control', finger: 'rightPinky' as Finger, width: 1.25, label: 'Ctrl' }
    ]
  }
];

// Define home row keys for special highlighting
const HOME_ROW_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ':', '"'];

export type KeyStatus = 'current' | 'next' | 'mistake' | 'completed' | 'pending' | 'active' | 'home-row';

export interface KeyState {
  key: string;
  status: KeyStatus;
  finger: Finger;
  isHomeRow: boolean;
}

const PixelKeyboard: React.FC<PixelKeyboardProps> = ({
  lesson,
  currentCharIndex,
  onKeyInteraction,
  showFingerIndicators = true,
  showNextKey = true,
  showFingerLegends = true
}) => {
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(true);

  // Normalize character for keyboard matching
  const normalizeKey = (char: string): string => {
    if (!char) return '';

    const map: Record<string, string> = {
      ' ': 'Space',
      '\n': 'Enter',
      '\t': 'Tab',
      'Enter': 'Enter',
      'Tab': 'Tab',
      'Backspace': 'Backspace',
      'Escape': 'Escape'
    };

    return map[char] || char.toLowerCase();
  };

  // Get current and next characters
  const currentChar = lesson.text[currentCharIndex] || '';
  const nextChar = lesson.text[currentCharIndex + 1] || '';

  // Calculate key status with enhanced logic
  const getKeyStatus = (keyValue: string): KeyStatus => {
    const normalizedCurrent = normalizeKey(currentChar);
    const normalizedNext = normalizeKey(nextChar);
    const normalizedKey = normalizeKey(keyValue);

    if (normalizedKey === normalizedCurrent) return 'current';
    if (showNextKey && normalizedKey === normalizedNext) return 'next';
    if (HOME_ROW_KEYS.includes(keyValue)) return 'home-row';

    return 'pending';
  };

  // Calculate which fingers are active for current and next keys
  const activeFingers = useMemo(() => {
    const fingers: Record<Finger, boolean> = {
      leftPinky: false,
      leftRing: false,
      leftMiddle: false,
      leftIndex: false,
      rightIndex: false,
      rightMiddle: false,
      rightRing: false,
      rightPinky: false,
      thumbs: false
    };

    const currentFinger = lesson.fingerMapping[currentChar] as Finger;
    const nextFinger = lesson.fingerMapping[nextChar] as Finger;

    if (currentFinger) fingers[currentFinger] = true;
    if (showNextKey && nextFinger) fingers[nextFinger] = true;

    return fingers;
  }, [currentChar, nextChar, lesson.fingerMapping, showNextKey]);

  // Key component with pixel art styling
  const PixelKey: React.FC<{
    keyData: any;
    status: KeyStatus;
    isActive: boolean;
    onPress: () => void;
  }> = ({ keyData, status, isActive, onPress }) => {
    const { value, finger, width = 1, label, subtext } = keyData;
    const styling = getFingerStyling(finger);
    const isPressed = pressedKey === value.toLowerCase();

    let keyClasses = [styles['pixeled-key']];

    // Add finger-specific styling
    keyClasses.push(`finger-${finger.replace(/([A-Z])/g, '-$1').toLowerCase()}`);

    // Add status-specific styling
    if (status === 'current') {
      keyClasses.push(styles['key-current']);
    } else if (status === 'next') {
      keyClasses.push(styles['key-next']);
    } else if (status === 'home-row') {
      keyClasses.push(styles['home-row']);
    }

    // Generate dynamic width styles
    const widthStyles = useMemo(() => {
      const getWidthClass = (w: number) => {
        const baseWidth = 48; // Base width in pixels
        const calculatedWidth = baseWidth * w + (w - 1) * 3; // Account for gaps
        return {
          width: `${calculatedWidth}px`,
          minWidth: `${calculatedWidth}px`
        };
      };
      return getWidthClass(width);
    }, [width]);

    return (
      <button
        type="button"
        className={keyClasses.join(' ')}
        style={widthStyles}
        onClick={onPress}
        onMouseDown={() => setPressedKey(value.toLowerCase())}
        onMouseUp={() => setPressedKey(null)}
        onMouseLeave={() => setPressedKey(null)}
        aria-label={`Key ${value} - use ${getFingerDisplayName(finger)}${showFingerIndicators && (isActive || finger === lesson.fingerMapping[currentChar]) ? ' - ACTIVE FINGER' : ''}`}
        data-key={value.toLowerCase()}
        data-finger={finger}
        data-status={status}
        data-testid={`key-${value.toLowerCase()}`}
      >
        <div className="flex flex-col items-center justify-center space-y-0.5">
          <span className={styles['key-label']}>
            {label || value}
          </span>
          {subtext && (
            <span className={styles['key-subtext']}>
              {subtext}
            </span>
          )}
        </div>

        {showFingerIndicators && (isActive || finger === lesson.fingerMapping[currentChar]) && (
          <div
            className={styles['finger-indicator']}
            aria-hidden="true"
            data-testid={`finger-indicator-${value.toLowerCase()}`}
          />
        )}
      </button>
    );
  };

  // Interactive legend showing active fingers
  const FingerLegend: React.FC = () => {
    const fingerDisplayMap = {
      leftPinky: { abbreviation: 'LP', emoji: '🤏' },
      leftRing: { abbreviation: 'LR', emoji: '💍' },
      leftMiddle: { abbreviation: 'LM', emoji: '🖕' },
      leftIndex: { abbreviation: 'LI', emoji: '👆' },
      rightIndex: { abbreviation: 'RI', emoji: '👆' },
      rightMiddle: { abbreviation: 'RM', emoji: '✌️' },
      rightRing: { abbreviation: 'RR', emoji: '🤘' },
      rightPinky: { abbreviation: 'RP', emoji: '🤏' },
      thumbs: { abbreviation: 'TH', emoji: '👍' }
    };

    const activeFingerList = Object.entries(activeFingers).filter(([finger, active]) => active);

    return (
      <div className={`${styles['keyboard-legend']} mb-4`}>
        <h3 className="col-span-full text-center font-bold text-sm mb-2 text-gray-700">
          Active Fingers 🎯
        </h3>
        {Object.entries(fingerDisplayMap).map(([finger, config]) => {
          const styling = getFingerStyling(finger as Finger);
          const isActive = activeFingers[finger as Finger];

          return (
            <div
              key={finger}
              className={`${styles['legend-item']} ${isActive ? styles['key-current'] : ''}`}
              data-testid={`legend-${finger}`}
            >
              <div
                className={styles['legend-color']}
                style={{ backgroundColor: styling.keyClass.split(' ')[0].replace('bg-', '#') }}
              />
              <span className={styling.fingerClass}>
                {config.emoji} {config.abbreviation} - {getFingerDisplayName(finger as Finger)}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  // Live feedback component
  const LiveFeedback: React.FC = () => {
    const currentFinger = lesson.fingerMapping[currentChar] as Finger;
    const nextFinger = lesson.fingerMapping[nextChar] as Finger;

    return (
      <div className="text-center space-y-3 mb-6" role="status" aria-live="polite">
        {/* Current character instruction */}
        {currentChar && (
          <div className="bg-yellow-100 border-4 border-yellow-400 rounded-xl p-4 shadow-lg">
            <div className="text-yellow-800 font-bold text-2xl mb-2">
              🎯 Next Character: "{currentChar}"
            </div>
            <div className="text-yellow-700 text-lg">
              Use your <span className="font-bold text-yellow-900 text-xl">
                {getFingerDisplayName(currentFinger)} {currentFinger?.includes('pinky') ? '🤏' :
                 currentFinger?.includes('ring') ? '💍' :
                 currentFinger?.includes('middle') ? '✌️' :
                 currentFinger?.includes('index') ? '👆' : '👍'}
              </span>
            </div>
          </div>
        )}

        {/* Next key preview */}
        {showNextKey && nextChar && (
          <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-3 shadow">
            <div className="text-blue-700 text-sm">
              Coming up: "{nextChar}" with <span className="font-semibold">
                {getFingerDisplayName(nextFinger)}
                {nextFinger?.includes('pinky') ? '🤏' :
                 nextFinger?.includes('ring') ? '💍' :
                 nextFinger?.includes('middle') ? '✌️' :
                 nextFinger?.includes('index') ? '👆' : '👍'}
              </span>
            </div>
          </div>
        )}

        {/* Home row reminder */}
        <div className="bg-green-100 border-2 border-green-300 rounded-lg p-3 text-sm text-green-700">
          💡 <strong>Home row:</strong> Keys A, S, D, F, J, K, L show your finger placement
        </div>
      </div>
    );
  };

  // Handle key interaction
  const handleKeyInteraction = (keyData: any) => {
    setActiveKey(keyData.value);
    setTimeout(() => setActiveKey(null), 300);

    if (onKeyInteraction) {
      onKeyInteraction(keyData.value, keyData.finger, keyData.value === normalizeKey(currentChar));
    }
  };

  return (
    <div className={`${styles['visual-keyboard']} mx-auto`} role="region" aria-label="Virtual keyboard with finger mapping">
      {/* Live feedback section */}
      <LiveFeedback />

      {/* Finger legend (optional) */}
      {showFingerLegends && <FingerLegend />}

      {/* Main keyboard */}
      <div className={styles['keyboard-container']} role="grid">
        {KEYBOARD_LAYOUT.map((rowConfig) => (
          <div
            key={rowConfig.row}
            className={styles['keyboard-row']}
            role="row"
            aria-label={`${rowConfig.row} keyboard row`}
          >
            {rowConfig.keys.map((keyData, index) => {
              const status = getKeyStatus(keyData.value);
              const isActive = activeFingers[keyData.finger];

              return (
                <PixelKey
                  key={`${rowConfig.row}-${keyData.value}-${index}`}
                  keyData={keyData}
                  status={status}
                  isActive={isActive}
                  onPress={() => handleKeyInteraction(keyData)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Accessibility announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {currentChar && (
          <>
            <span>Current typing character: {currentChar}</span>
            <span>Press {currentChar} with your {getFingerDisplayName(lesson.fingerMapping[currentChar] as Finger)}</span>
            {nextChar && showNextKey && (
              <span>Next character after that is {nextChar} with {getFingerDisplayName(lesson.fingerMapping[nextChar] as Finger)}</span>
            )}
          </>
        )}
      </div>

      {/* Hint toggle */}
      <div className="text-center mt-4">
        <button
          type="button"
          onClick={() => setShowHint(!showHint)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          aria-label={showHint ? "Hide typing hints" : "Show typing hints"}
        >
          {showHint ? '🎮 Hide' : '💡 Show'} Hints
        </button>
      </div>
    </div>
  );
};

export default PixelKeyboard;