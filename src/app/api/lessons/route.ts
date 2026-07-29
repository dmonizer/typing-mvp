import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { Lesson } from '@/types/lesson';

const lessonsDir = path.join(process.cwd(), 'src/config/lessons');

export async function GET() {
  try {
    const files = fs.readdirSync(lessonsDir).filter(f => f.endsWith('.yaml'));
    const lessons: Lesson[] = [];

    for (const file of files) {
      const filePath = path.join(lessonsDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lesson = YAML.parse(content) as Lesson;

      // Validate lesson
      if (!lesson.id || !lesson.text || !lesson.targetKeys || !lesson.fingerMapping) {
        continue;
      }

      // Add enhanced metadata
      const enhancedLesson = {
        ...lesson,
        difficulty: lesson.level <= 3 ? 'easy' as const :
                    lesson.level <= 7 ? 'medium' as const : 'hard' as const,
      };

      lessons.push(enhancedLesson);
    }

    // Sort by level
    lessons.sort((a, b) => a.level - b.level);
    return NextResponse.json({ lessons, totalCount: lessons.length });
  } catch (error) {
    console.error('Error loading lessons:', error);
    return NextResponse.json({ error: 'Failed to load lessons' }, { status: 500 });
  }
}