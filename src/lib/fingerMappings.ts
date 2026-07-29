// Comprehensive finger mapping system for QWERTY keyboard
// Based on standard touch typing technique for young learners

export type Finger =
  | 'leftPinky'
  | 'leftRing'
  | 'leftMiddle'
  | 'leftIndex'
  | 'rightIndex'
  | 'rightMiddle'
  | 'rightRing'
  | 'rightPinky'
  | 'thumbs';

export interface FingerConfig {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

export const FINGER_CONFIG: Record<Finger, FingerConfig> = {
  leftPinky: {
    name: 'Left Pinky',
    color: 'text-pink-700',
    bgColor: 'bg-pink-100',
    borderColor: 'border-pink-300',
    description: 'Left pinky finger'
  },
  leftRing: {
    name: 'Left Ring',
    color: 'text-purple-700',
    bgColor: 'bg-purple-100',
    borderColor: 'border-purple-300',
    description: 'Left ring finger'
  },
  leftMiddle: {
    name: 'Left Middle',
    color: 'text-blue-700',
    bgColor: 'bg-blue-100',
    borderColor: 'border-blue-300',
    description: 'Left middle finger'
  },
  leftIndex: {
    name: 'Left Index',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-300',
    description: 'Left index finger'
  },
  rightIndex: {
    name: 'Right Index',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-300',
    description: 'Right index finger'
  },
  rightMiddle: {
    name: 'Right Middle',
    color: 'text-orange-700',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-300',
    description: 'Right middle finger'
  },
  rightRing: {
    name: 'Right Ring',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300',
    description: 'Right ring finger'
  },
  rightPinky: {
    name: 'Right Pinky',
    color: 'text-rose-700',
    bgColor: 'bg-rose-100',
    borderColor: 'border-rose-300',
    description: 'Right pinky finger'
  },
  thumbs: {
    name: 'Thumbs',
    color: 'text-gray-700',
    bgColor: 'bg-gray-100',
    borderColor: 'border-gray-300',
    description: 'Space bar thumbs'
  }
};

// Comprehensive key-to-finger mapping based on standard QWERTY layout
export const FINGER_MAPPING: Record<string, Finger> = {
  // First row - numbers and symbols
  '`': 'leftPinky',
  '1': 'leftPinky',
  '2': 'leftRing',
  '3': 'leftMiddle',
  '4': 'leftIndex',
  '5': 'leftIndex',
  '6': 'rightIndex',
  '7': 'rightIndex',
  '8': 'rightMiddle',
  '9': 'rightRing',
  '0': 'rightPinky',
  '-': 'rightPinky',
  '=': 'rightPinky',
  'Backspace': 'rightPinky',

  // QWERTY top row
  'q': 'leftPinky',
  'Q': 'leftPinky',
  'w': 'leftRing',
  'W': 'leftRing',
  'e': 'leftMiddle',
  'E': 'leftMiddle',
  'r': 'leftIndex',
  'R': 'leftIndex',
  't': 'leftIndex',
  'T': 'leftIndex',
  'y': 'rightIndex',
  'Y': 'rightIndex',
  'u': 'rightIndex',
  'U': 'rightIndex',
  'i': 'rightMiddle',
  'I': 'rightMiddle',
  'o': 'rightRing',
  'O': 'rightRing',
  'p': 'rightPinky',
  'P': 'rightPinky',
  '[': 'rightPinky',
  '{': 'rightPinky',
  ']': 'rightPinky',
  '}': 'rightPinky',
  '\\': 'rightPinky',
  '|': 'rightPinky',

  // Home row
  'a': 'leftPinky',
  'A': 'leftPinky',
  's': 'leftRing',
  'S': 'leftRing',
  'd': 'leftMiddle',
  'D': 'leftMiddle',
  'f': 'leftIndex',
  'F': 'leftIndex',
  'g': 'leftIndex',
  'G': 'leftIndex',
  'h': 'rightIndex',
  'H': 'rightIndex',
  'j': 'rightIndex',
  'J': 'rightIndex',
  'k': 'rightMiddle',
  'K': 'rightMiddle',
  'l': 'rightRing',
  'L': 'rightRing',
  ';': 'rightPinky',
  ':': 'rightPinky',
  '\'': 'rightPinky',
  '"': 'rightPinky',
  'Enter': 'rightPinky',

  // Bottom row
  'z': 'leftPinky',
  'Z': 'leftPinky',
  'x': 'leftRing',
  'X': 'leftRing',
  'c': 'leftMiddle',
  'C': 'leftMiddle',
  'v': 'leftIndex',
  'V': 'leftIndex',
  'b': 'leftIndex',
  'B': 'leftIndex',
  'n': 'rightIndex',
  'N': 'rightIndex',
  'm': 'rightIndex',
  'M': 'rightIndex',
  ',': 'rightRing',
  '<': 'rightRing',
  '.': 'rightRing',
  '>': 'rightRing',
  '/': 'rightRing',
  '?': 'rightRing',
  'Shift': 'leftPinky',
  'CapsLock': 'leftPinky',
  'Tab': 'leftPinky',

  // Space and modifier keys
  ' ': 'thumbs',
  'Space': 'thumbs'
};

// Generate standard finger mapping for lessons
export function generateStandardFingerMapping(): Record<string, string> {
  const mapping: Record<string, string> = {};

  // Only include basic letters for young learners
  const basicKeys = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,?;:!-()\'"';

  for (const key of basicKeys) {
    const finger = FINGER_MAPPING[key];
    if (finger) {
      mapping[key] = finger;
    }
  }

  return mapping;
}

// Get finger-specific styling
export function getFingerStyling(finger: Finger): {
  keyClass: string;
  fingerClass: string;
  indicatorClass: string;
} {
  const config = FINGER_CONFIG[finger];
  return {
    keyClass: `${config.bgColor} ${config.borderColor} border-2`,
    fingerClass: `${config.color} font-semibold`,
    indicatorClass: `${config.bgColor} ${config.borderColor} border rounded-full`
  };
}

// Get finger name for display
export function getFingerDisplayName(finger: Finger): string {
  return FINGER_CONFIG[finger].name;
}