import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { Lesson } from '../types/lesson';

const lessonsDir = path.join(process.cwd(), 'src/config/lessons');

// Load all lessons
export function loadLessons(): Lesson[] {
  const files = fs.readdirSync(lessonsDir).filter(f => f.endsWith('.yaml'));
  const lessons: Lesson[] = [];

  for (const file of files) {
    const filePath = path.join(lessonsDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const lesson = YAML.parse(content) as Lesson;

    // Validate lesson
    if (!lesson.id || !lesson.text || !lesson.targetKeys || !lesson.fingerMapping) {
      throw new Error(`Lesson ${file} is missing required fields`);
    }

    lessons.push(lesson);
  }

  // Sort by level
  lessons.sort((a, b) => a.level - b.level);
  return lessons;
}

// Get all lessons (async version for client-side)
export async function getAllLessons(): Promise<Lesson[]> {
  return loadLessons();
}

// Get lesson by ID
export function getLessonById(id: string): Lesson | undefined {
  return loadLessons().find(l => l.id === id);
}

// Get lessons by level
export function getLessonsByLevel(level: number): Lesson[] {
  return loadLessons().filter(l => l.level === level);
}
