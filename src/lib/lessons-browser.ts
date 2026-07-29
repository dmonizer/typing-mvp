import { Lesson } from '../types/lesson';

// Predefined lessons for browser compatibility
const predefinedLessons: Lesson[] = [
  {
    id: 'lesson1',
    title: 'Home Row Basics',
    description: 'Learn the home row with ASDF and JKL;',
    level: 1,
    text: 'asdf jkl; asdf jkl; asdf jkl;',
    minAccuracy: 85,
    targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
    fingerMapping: {
      'a': 'left_pinky',
      's': 'left_ring',
      'd': 'left_middle',
      'f': 'left_index',
      'j': 'right_index',
      'k': 'right_middle',
      'l': 'right_ring',
      ';': 'right_pinky'
    },
    difficulty: 'easy'
  },
  {
    id: 'lesson2',
    title: 'Upper Home Row',
    description: 'Practice QWERT and YUIOP',
    level: 2,
    text: 'qwerty uiop qwerty uiop qwerty',
    minAccuracy: 85,
    targetKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    fingerMapping: {
      'q': 'left_pinky',
      'w': 'left_ring',
      'e': 'left_middle',
      'r': 'left_index',
      't': 'left_index',
      'y': 'right_index',
      'u': 'right_index',
      'i': 'right_middle',
      'o': 'right_ring',
      'p': 'right_pinky'
    },
    difficulty: 'medium'
  },
  {
    id: 'lesson3',
    title: 'Number Row',
    description: 'Practice numbers and symbols',
    level: 3,
    text: '1 2 3 4 5 6 7 8 9 0',
    minAccuracy: 80,
    targetKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    fingerMapping: {
      '1': 'left_pinky', '2': 'left_ring', '3': 'left_middle',
      '4': 'left_index', '5': 'left_index',
      '6': 'right_index', '7': 'right_index', '8': 'right_middle',
      '9': 'right_ring', '0': 'right_pinky'
    },
    difficulty: 'medium'
  },
  {
    id: 'lesson4',
    title: 'Master Sentence',
    description: 'Combine everything in a complete sentence',
    level: 4,
    text: 'The quick brown fox jumps over the lazy dog.',
    minAccuracy: 85,
    targetKeys: ['t', 'h', 'e', 'q', 'u', 'i', 'c', 'k', 'b', 'r', 'o', 'w', 'n', 'f', 'o', 'x', 'j', 'u', 'm', 'p', 's', 'o', 'v', 'e', 'r', 'l', 'a', 'z', 'y', 'd', 'o', 'g'],
    fingerMapping: {
      't': 'left_index', 'h': 'left_index', 'e': 'left_middle',
      'q': 'left_pinky', 'u': 'right_index', 'i': 'right_middle',
      'c': 'left_middle', 'k': 'right_middle', 'b': 'left_index',
      'r': 'left_index', 'o': 'right_ring', 'w': 'left_ring',
      'n': 'right_index', 'f': 'left_index', 'x': 'left_middle',
      'j': 'right_index', 'm': 'right_index', 'p': 'right_pinky',
      's': 'left_ring', 'v': 'left_index', 'l': 'right_ring',
      'a': 'left_pinky', 'z': 'left_pinky', 'y': 'right_index',
      'd': 'left_middle', 'g': 'left_index'
    },
    difficulty: 'hard'
  }
];

// Load all lessons for browser
export async function getAllLessons(): Promise<Lesson[]> {
  // For browser - return predefined lessons
  return predefinedLessons.slice();
}

// Load lessons from config in future enhancement
export async function loadLessons(): Promise<Lesson[]> {
  return getAllLessons();
}

// Validate lesson structure
export function validateLesson(lesson: Partial<Lesson>): string[] {
  const errors: string[] = [];

  if (!lesson.id) errors.push('Missing lesson id');
  if (!lesson.title) errors.push('Missing lesson title');
  if (!lesson.description) errors.push('Missing lesson description');
  if (!lesson.level) errors.push('Missing lesson level');
  if (!lesson.text) errors.push('Missing lesson text');
  if (!lesson.minAccuracy) errors.push('Missing minimum accuracy requirement');
  if (!lesson.targetKeys || lesson.targetKeys.length === 0) errors.push('Missing target keys');
  if (!lesson.fingerMapping || Object.keys(lesson.fingerMapping).length === 0) {
    errors.push('Missing finger mapping');
  }

  return errors;
}

// Get lesson by ID
export function getLessonById(id: string): Lesson | undefined {
  return predefinedLessons.find(l => l.id === id);
}

// Get lessons by level
export function getLessonsByLevel(level: number): Lesson[] {
  return predefinedLessons.filter(l => l.level === level);
}

// Get lessons by difficulty
export function getLessonsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Lesson[] {
  return predefinedLessons.filter(l => l.difficulty === difficulty);
}