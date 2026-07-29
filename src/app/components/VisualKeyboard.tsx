import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Lesson } from '../../types/lesson';
import { Finger, getFingerStyling, getFingerDisplayName, FINGER_MAPPING } from '../../lib/fingerMappings';

// Pixel art keyboard styling constants
const PIXEL_CONFIG = {
  pixelSize: 16,
  keyGap: 2,
  gridSize: 0,
  borderWidth: 2,
  keyBorderStyle: 'solid',
  pixelFontFamily: 'Press Start 2P, monospace'
};

interface VisualKeyboardProps {
  lesson: Lesson;
  currentCharIndex: number;
  showFingerIndicators?: boolean;
  showNextKey?: boolean;
  showFingerLegends?: boolean;
  onKeyPress?: (key: string, finger: Finger, isCurrent: boolean) => void;
  pixelArt?: boolean;
  enableAnimations?: boolean;
  size?: 'small' | 'medium' | 'large';
}

// Complete QWERTY keyboard layout with enhanced finger mapping
const KEYBOARD_LAYOUT = [
  {
    row: 'number',
    name: 'Function Row',
    keys: [
      { value: '~', finger: 'leftPinky', display: '~' },
      { value: '1', finger: 'leftPinky', display: '1' },
      { value: '2', finger: 'leftRing', display: '2' },
      { value: '3', finger: 'leftMiddle', display: '3' },
      { value: '4', finger: 'leftIndex', display: '4' },
      { value: '5', finger: 'leftIndex', display: '5' },
      { value: '6', finger: 'rightIndex', display: '6' },
      { value: '7', finger: 'rightIndex', display: '7' },
      { value: '8', finger: 'rightMiddle', display: '8' },
      { value: '9', finger: 'rightRing', display: '9' },
      { value: '0', finger: 'rightPinky', display: '0' },
      { value: '-', finger: 'rightPinky', display: '-' },
      { value: '=', finger: 'rightPinky', display: '=' },
      { value: 'Backspace', finger: 'rightPinky', display: '⌫', width: 2 }
    ]
  },
  {
    row: 'top',
    name: 'Top Row',
    keys: [
      { value: 'Tab', finger: 'leftPinky', display: '⇥', width: 1.5 },
      { value: 'q', finger: 'leftPinky', display: 'Q' },
      { value: 'w', finger: 'leftRing', display: 'W' },
      { value: 'e', finger: 'leftMiddle', display: 'E' },
      { value: 'r', finger: 'leftIndex', display: 'R' },
      { value: 't', finger: 'leftIndex', display: 'T' },
      { value: 'y', finger: 'rightIndex', display: 'Y' },
      { value: 'u', finger: 'rightIndex', display: 'U' },
      { value: 'i', finger: 'rightMiddle', display: 'I' },
      { value: 'o', finger: 'rightRing', display: 'O' },
      { value: 'p', finger: 'rightPinky', display: 'P' },
      { value: '[', finger: 'rightPinky', display: '[' },
      { value: ']', finger: 'rightPinky', display: ']' },
      { value: '\\', finger: 'rightPinky', display: '\\', width: 1.5 }
    ]
  },
  {
    row: 'home',
    name: 'Home Row',
    keys: [
      { value: 'CapsLock', finger: 'leftPinky', display: '⇪', width: 1.75 },
      { value: 'a', finger: 'leftPinky', display: 'A' },
      { value: 's', finger: 'leftRing', display: 'S' },
      { value: 'd', finger: 'leftMiddle', display: 'D' },
      { value: 'f', finger: 'leftIndex', display: 'F' },
      { value: 'g', finger: 'leftIndex', display: 'G' },
      { value: 'h', finger: 'rightIndex', display: 'H' },
      { value: 'j', finger: 'rightIndex', display: 'J' },
      { value: 'k', finger: 'rightMiddle', display: 'K' },
      { value: 'l', finger: 'rightRing', display: 'L' },
      { value: ';', finger: 'rightPinky', display: ';' },
      { value: "'", finger: 'rightPinky', display: "'" },
      { value: 'Enter', finger: 'rightPinky', display: '⏎', width: 2.25 }
    ]
  },
  {
    row: 'bottom',
    name: 'Bottom Row',
    keys: [
      { value: 'Shift', finger: 'leftPinky', display: '⇧', width: 2.25 },
      { value: 'z', finger: 'leftPinky', display: 'Z' },
      { value: 'x', finger: 'leftRing', display: 'X' },
      { value: 'c', finger: 'leftMiddle', display: 'C' },
      { value: 'v', finger: 'leftIndex', display: 'V' },
      { value: 'b', finger: 'leftIndex', display: 'B' },
      { value: 'n', finger: 'rightIndex', display: 'N' },
      { value: 'm', finger: 'rightIndex', display: 'M' },
      { value: ',', finger: 'rightRing', display: ',' },
      { value: '.', finger: 'rightRing', display: '.' },
      { value: '/', finger: 'rightRing', display: '/' },
      { value: 'Shift', finger: 'rightPinky', display: '⇧', width: 2.75 }
    ]
  },
  {
    row: 'space',
    name: 'Bottom Row',
    keys: [
      { value: 'Ctrl', finger: 'leftPinky', display: '^', width: 1.25 },
      { value: 'Win', finger: 'leftPinky', display: '⊞', width: 1.25 },
      { value: 'Alt', finger: 'leftPinky', display: '⌥', width: 1.25 },
      { value: 'Space', finger: 'thumbs', display: '⠀', width: 6.25 },
      { value: 'Alt', finger: 'rightPinky', display: '⌥', width: 1.25 },
      { value: 'Ctrl', finger: 'rightPinky', display: '^', width: 1.25 }
    ]
  }
];

export type KeyStatus = 'current' | 'next' | 'mistake' | 'completed' | 'pending' | 'active' | 'home-row' | 'pressed';

export interface KeyState {
  key: string;
  status: KeyStatus;
  finger: Finger;
  isHomeRow: boolean;
  fingerIndicator?: boolean;
}

interface KeyVariant {
  keyClass: string;
  textClass: string;
  fingerIndicatorClass: string;
  overlayClass: string;
}

const VisualKeyboard: React.FC<VisualKeyboardProps> = ({
  lesson,
  currentCharIndex,
  showFingerIndicators = true,
  showNextKey = true,
  showFingerLegends = true,
  onKeyPress,
  pixelArt = true,
  enableAnimations = true,
  size = 'medium'
}) => {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [fingerIndicators, setFingerIndicators] = useState<Record<Finger, boolean>>({} as Record<Finger, boolean>);
  const [fingerOverlays, setFingerOverlays] = useState<Record<Finger, number>>({} as Record<Finger, number>);

  // Pixel art sizing
  const sizing = {
    small: { keySize: 12, gap: 1, fontSize: '8px' },
    medium: { keySize: 16, gap: 2, fontSize: '10px' },
    large: { keySize: 20, gap: 3, fontSize: '12px' }
  };

  const currentSizing = sizing[size];

  // Define home row keys for enhanced highlighting
  const HOME_ROW_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"];

  const currentChar = lesson.text[currentCharIndex] || '';
  const nextChar = lesson.text[currentCharIndex + 1] || '';

  // Normalize character for keyboard matching
  const normalizeKey = useCallback((char: string): string => {
    if (!char) return '';

    const map: Record<string, string> = {
      ' ': 'Space',
      '\n': 'Enter',
      '\t': 'Tab'
    };

    return map[char] || char.toLowerCase();
  }, []);

  // Get key status based on current position
  const getKeyStatus = useCallback((keyValue: string): KeyState['status'] => {
    const normalizedCurrent = normalizeKey(currentChar);
    const normalizedNext = normalizeKey(nextChar);
    const normalizedKey = normalizeKey(keyValue);

    if (normalizedKey === pressedKey) return 'pressed';
    if (normalizedKey === normalizedCurrent) return 'current';
    if (showNextKey && normalizedKey === normalizedNext) return 'next';
    if (HOME_ROW_KEYS.includes(keyValue)) return 'home-row';
    return 'pending';
  }, [currentChar, nextChar, showNextKey, normalizedKey, pressedKey]);

  // Enhanced finger tracking with overlays
  const activeFingers = useMemo(() => {
    const newIndicators: Record<Finger, boolean> = {} as Record<Finger, boolean>;
    const newOverlays: Record<Finger, number> = {} as Record<Finger, number>;

    for (const fingerValue of Object.keys(FINGER_MAPPING) as Finger[]) {
      newIndicators[fingerValue] = false;
      newOverlays[fingerValue] = 0;
    }

    const currentFinger = lesson.fingerMapping[currentChar] as Finger;
    const nextFinger = lesson.fingerMapping[nextChar] as Finger;

    if (currentFinger) {
      newIndicators[currentFinger] = true;
      newOverlays[currentFinger] = 1.0;
    }
    if (showNextKey && nextFinger) {
      newIndicators[nextFinger] = true;
      newOverlays[nextFinger] = 0.7;
    }

    return { indicators: newIndicators, overlays: newOverlays };
  }, [currentChar, nextChar, lesson.fingerMapping, showNextKey]);

  // Update finger indicators and overlays
  useEffect(() => {
    setFingerIndicators(activeFingers.indicators);
    setFingerOverlays(activeFingers.overlays);
  }, [activeFingers]);

  // Simulate key press animation
  const simulateKeyPress = useCallback((key: string) => {
    setPressedKey(key);
    const timer = setTimeout(() => setPressedKey(null), 200);
    return () => clearTimeout(timer);
  }, []);

  // Get animated style variants
  const getKeyVariants = (status: KeyStatus, finger: Finger, isActive: boolean): KeyVariant => {
    const styling = getFingerStyling(finger);

    // Base pixel art styling
    const baseClasses = [
      'relative flex items-center justify-center font-mono',
      'border-2',
      'transition-all duration-200',
      `text-[${currentSizing.fontSize}]`,
      'cursor-pointer',
      'select-none',
      'leading-none'
    ];

    switch (status) {
      case 'current':
        return {
          keyClass: [...baseClasses, 'border-yellow-400 bg-yellow-300 shadow-[0_0_8px_rgba(251,191,36,0.5)]', 'animate-pulse'].join(' '),
          textClass: 'text-gray-900 font-bold',
          fingerIndicatorClass: styling.indicatorClass,
          overlayClass: 'absolute inset-0 bg-yellow-300 bg-opacity-70 rounded-md'
        };

      case 'next':
        return {
          keyClass: [...baseClasses, 'border-blue-300 bg-blue-200 shadow-[0_0_4px_rgba(59,130,246,0.3)]', 'scale-105'].join(' '),
          textClass: 'text-gray-800',
          fingerIndicatorClass: styling.indicatorClass,
          overlayClass: 'absolute inset-0 bg-blue-200 bg-opacity-50 rounded-md'
        };

      case 'pressed':
        return {
          keyClass: [...baseClasses, styling.borderColor, styling.bgColor, 'transform scale-90 shadow-inner'].join(' '),
          textClass: styling.fingerClass,
          fingerIndicatorClass: styling.indicatorClass,
          overlayClass: 'absolute inset-0 bg-black bg-opacity-10 rounded-md'
        };

      case 'home-row':
        return {
          keyClass: [...baseClasses, 'border-green-300 bg-green-100'].join(' '),
          textClass: 'text-gray-800',
          fingerIndicatorClass: styling.indicatorClass,
          overlayClass: ''
        };

      default:
        return {
          keyClass: [...baseClasses, styling.borderColor, styling.bgColor].join(' '),
          textClass: styling.fingerClass,
          fingerIndicatorClass: styling.indicatorClass,
          overlayClass: ''
        };
    }
  };

  // Enhanced Key component with pixel art styling
  const Key: React.FC<{
    keyData: { value: string; finger: Finger; display: string; width?: number };
    status: KeyState['status'];
  }> = useCallback(({ keyData, status }) => {
    const { value, finger, display, width = 1 } = keyData;
    const styling = getFingerStyling(finger);
    const variants = getKeyVariants(status, finger, fingerIndicators[finger]);

    // Calculate pixel dimensions
    const keyWidth = width * currentSizing.keySize + (width - 1) * currentSizing.gap;
    const keyHeight = currentSizing.keySize;

    return (
      <div
        className={variants.keyClass}
        style={{
          width: `${keyWidth}px`,
          height: `${keyHeight}px`,
          margin: `0 ${currentSizing.gap}px ${currentSizing.gap}px 0`,
          borderRadius: '4px',
          fontFamily: PIXEL_CONFIG.pixelFontFamily
        }}
        role="button"
        tabIndex={0}
        aria-label={`Key ${value}, use ${getFingerDisplayName(finger)}`}
        data-key={value.toLowerCase()}
        data-finger={finger}
        onMouseDown={() => simulateKeyPress(value.toLowerCase())}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            simulateKeyPress(value.toLowerCase());
          }
        }}
      >
        {/* Pixel art key background */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent rounded-md" />

        {/* Key display */}
        <div className="flex flex-col items-center justify-center relative z-10">
          <span className={`${variants.textClass} ${value === 'Space' ? 'text-[8px]' : ''}`}>
            {display}
          </span>
          <span className={`${styling.fingerClass} text-[8px] leading-none opacity-70`}>
            {getFingerDisplayName(finger).split(' ')[1]?.[0]}
          </span>
        </div>

        {/* Finger indicator overlay */}
        {showFingerIndicators && fingerIndicators[finger] && (
          <div
            className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border ${variants.fingerIndicatorClass} shadow-lg animate-bounce`}
            style={{
              opacity: fingerOverlays[finger],
              animationDelay: finger === fingerIndicators[finger] ? '0s' : '0.5s'
            }}
            aria-hidden="true"
          >
            <span className="text-[8px] font-bold">👆</span>
          </div>
        )}

        {/* Keyboard overlay for enhanced visibility */}
        {variants.overlayClass && (
          <div className={variants.overlayClass} style={{ borderRadius: '4px' }} />
        )}

        {/* Pixel art border effect */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.2)'
          }}
        />
      </div>
    );
  }, [currentSizing, fingerIndicators, fingerOverlays, showFingerIndicators]);

  // Pixel art finger legend
  const FingerLegend: React.FC<{ fingers: Record<Finger, boolean> }> = useCallback(({ fingers }) => {
    const fingerMap = {
      leftPinky: { label: '👈', color: 'pink' },
      leftRing: { label: '👈', color: 'purple' },
      leftMiddle: { label: '👈', color: 'blue' },
      leftIndex: { label: '👈', color: 'green' },
      rightIndex: { label: '👉', color: 'yellow' },
      rightMiddle: { label: '👉', color: 'orange' },
      rightRing: { label: '👉', color: 'red' },
      rightPinky: { label: '👉', color: 'rose' },
      thumbs: { label: '👍', color: 'gray' }
    };

    const activeFingers = Object.entries(fingers).filter(([_, active]) => active);

    return (
      <div className="flex justify-center items-center mb-4 space-x-3">
        {activeFingers.map(([finger]) => {
          const config = fingerMap[finger as Finger];
          const styling = getFingerStyling(finger as Finger);

          return (
            <div
              key={finger}
              className={`px-3 py-2 rounded-md border ${styling.keyClass} shadow-md inline-flex items-center animate-pulse`}
              style={{
                fontFamily: PIXEL_CONFIG.pixelFontFamily,
                fontSize: currentSizing.fontSize
              }}
            >
              <span className={`mr-2 ${styling.fingerClass}`}>
                {config.label}
              </span>
              <span className={`text-[10px] ${styling.fingerClass}`}>
                {getFingerDisplayName(finger as Finger)}
              </span>
            </div>
          );
        })}
      </div>
    );
  }, [currentSizing]);

  // Enhanced keyboard container styling for pixel art
  const getKeyboardContainer = () => {
    if (pixelArt) {
      return {
        container: 'bg-gray-800 p-4 border-4 border-gray-900 rounded-md shadow-[8px_8px_0px_rgba(0,0,0,0.3)]',
        inner: 'bg-gray-700 p-2 border-2 border-gray-600 rounded',
        keyContainer: 'flex flex-col space-y-1'
      };
    }
    return {
      container: 'bg-gray-100 p-4 rounded-2xl shadow-lg',
      inner: 'bg-gray-200 p-2 rounded-lg',
      keyContainer: 'flex flex-col space-y-1'
    };
  };

  const styles = getKeyboardContainer();

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Enhanced finger legend */}
      <FingerLegend fingers={fingerIndicators} />

      {/* Pixel art keyboard container */}
      <div className={styles.container}>
        <div className={styles.inner}>
          <div className={styles.keyContainer}>
            {KEYBOARD_LAYOUT.map((rowConfig) => (
              <div
                key={rowConfig.row}
                className="flex justify-center items-center"
                role="row"
                style={{ gap: '0px' }}
              >
                {rowConfig.keys.map((keyData, index) => (
                  <Key
                    key={`${keyData.value}-${index}`}
                    keyData={keyData}
                    status={getKeyStatus(keyData.value)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pixel art finger guidance */}
      {currentChar && (
        <div className="mt-4 bg-green-100 border-2 border-green-300 rounded-md p-3 text-center shadow-md animate-bounce">
          <div
            className="text-green-800 font-bold mb-1"
            style={{
              fontFamily: PIXEL_CONFIG.pixelFontFamily,
              fontSize: currentSizing.fontSize
            }}
          >
            🎯 TARGET!
          </div>
          <div className="text-green-700 font-mono text-sm">
            Type: <span className="font-bold text-lg px-1 bg-yellow-200 rounded">{currentChar}</span>
          </div>
          <div className="text-green-600 text-xs mt-1 font-mono">
            Use: {getFingerDisplayName(lesson.fingerMapping[currentChar] as Finger)} 👆
          </div>
        </div>
      )}

      {/* Game-style instructions */}
      <div className="sr-only" aria-label="Keyboard instructions">
        <div role="status" aria-live="polite" aria-atomic="true">
          {currentChar && (
            <>
              <p>Type character: {currentChar}</p>
              <p>Use finger: {getFingerDisplayName(lesson.fingerMapping[currentChar] as Finger)}</p>
              <p>Colors indicate finger assignments</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisualKeyboard;