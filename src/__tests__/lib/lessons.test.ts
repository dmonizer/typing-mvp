import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { loadLessons, getLessonById, getLessonsByLevel } from '../../lib/lessons';
import { Lesson } from '../../types/lesson';

// Mock fs and YAML operations
jest.mock('fs');
jest.mock('yaml');

const mockFs = fs as jest.Mocked<typeof fs>;
const mockYAML = YAML as jest.Mocked<typeof YAML>;

describe('Lesson System', () => {
  const mockLessons: Lesson[] = [
    {
      id: 'lesson1',
      title: 'Home Row Basics',
      description: 'Practice the home row keys: a s d f j k l ;',
      level: 1,
      text: 'asdf jkl; asdf jkl;',
      targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
      minAccuracy: 80,
      unlockConditions: [],
      fingerMapping: {
        a: 'leftPinky',
        s: 'leftRing',
        d: 'leftMiddle',
        f: 'leftIndex',
        j: 'rightIndex',
        k: 'rightMiddle',
        l: 'rightRing',
        ';': 'rightPinky'
      }
    },
    {
      id: 'lesson2',
      title: 'Top Row Challenge',
      description: 'Practice the top row keys: q w e r t y u i o p',
      level: 2,
      text: 'qwerty uiop qwerty',
      targetKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      minAccuracy: 85,
      unlockConditions: ['lesson1'],
      fingerMapping: {
        q: 'leftPinky',
        w: 'leftRing',
        e: 'leftMiddle',
        r: 'leftIndex',
        t: 'leftIndex',
        y: 'rightIndex',
        u: 'rightIndex',
        i: 'rightMiddle',
        o: 'rightRing',
        p: 'rightPinky'
      }
    }
  ];

  const mockLessonFiles = ['lesson1.yaml', 'lesson2.yaml'];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loadLessons', () => {
    it('should load all lessons from YAML files', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(mockLessonFiles);
      (mockFs.readFileSync as jest.Mock)
        .mockImplementationOnce(() => 'yaml content 1')
        .mockImplementationOnce(() => 'yaml content 2');
      (mockYAML.parse as jest.Mock)
        .mockImplementationOnce(() => mockLessons[0])
        .mockImplementationOnce(() => mockLessons[1]);

      const lessons = loadLessons();

      expect(lessons).toHaveLength(2);
      expect(lessons[0]).toEqual(mockLessons[0]);
      expect(lessons[1]).toEqual(mockLessons[1]);
      expect(lessons[0].level).toBeLessThan(lessons[1].level); // Should be sorted by level
    });

    it('should filter only .yaml files', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(['lesson1.yaml', 'lesson2.yaml', 'readme.txt', 'config.json']);
      (mockFs.readFileSync as jest.Mock)
        .mockImplementationOnce(() => 'yaml content 1')
        .mockImplementationOnce(() => 'yaml content 2');
      (mockYAML.parse as jest.Mock)
        .mockImplementationOnce(() => mockLessons[0])
        .mockImplementationOnce(() => mockLessons[1]);

      const lessons = loadLessons();

      expect(lessons).toHaveLength(2);
      expect(mockFs.readFileSync).toHaveBeenCalledTimes(2);
      expect(mockFs.readFileSync).toHaveBeenCalledWith(
        expect.stringContaining('lesson1.yaml'),
        'utf-8'
      );
      expect(mockFs.readFileSync).toHaveBeenCalledWith(
        expect.stringContaining('lesson2.yaml'),
        'utf-8'
      );
    });

    it('should validate lesson structure', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(['lesson1.yaml']);
      (mockFs.readFileSync as jest.Mock).mockImplementationOnce(() => 'yaml content');
      (mockYAML.parse as jest.Mock).mockImplementationOnce(() => ({
        // Missing required fields
      }));

      expect(() => loadLessons()).toThrow('Lesson lesson1.yaml is missing required fields');
    });

    it('should handle file read errors', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(['lesson1.yaml']);
      (mockFs.readFileSync as jest.Mock).mockImplementationOnce(() => {
        throw new Error('File not found');
      });

      expect(() => loadLessons()).toThrow('File not found');
    });
  });

  describe('getLessonById', () => {
    it('should return a lesson by its ID', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(mockLessonFiles);
      (mockFs.readFileSync as jest.Mock)
        .mockImplementationOnce(() => 'yaml content 1')
        .mockImplementationOnce(() => 'yaml content 2');
      (mockYAML.parse as jest.Mock)
        .mockImplementationOnce(() => mockLessons[0])
        .mockImplementationOnce(() => mockLessons[1]);

      const lesson = getLessonById('lesson1');

      expect(lesson).toEqual(mockLessons[0]);
      expect(lesson?.id).toBe('lesson1');
    });

    it('should return undefined for non-existent lesson', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(mockLessonFiles);
      (mockFs.readFileSync as jest.Mock)
        .mockImplementationOnce(() => 'yaml content 1')
        .mockImplementationOnce(() => 'yaml content 2');
      (mockYAML.parse as jest.Mock)
        .mockImplementationOnce(() => mockLessons[0])
        .mockImplementationOnce(() => mockLessons[1]);

      const lesson = getLessonById('non-existent');

      expect(lesson).toBeUndefined();
    });
  });

  describe('getLessonsByLevel', () => {
    it('should return all lessons for a specific level', () => {
      // Add another lesson at level 1 for testing
      const additionalLesson: Lesson = {
        id: 'lesson3',
        title: 'More Home Row Practice',
        description: 'Additional practice with home row keys',
        level: 1,
        text: 'asdf jkl; fdsa ;lkj',
        targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
        minAccuracy: 85,
        unlockConditions: [],
        fingerMapping: {
          a: 'leftPinky',
          s: 'leftRing',
          d: 'leftMiddle',
          f: 'leftIndex',
          j: 'rightIndex',
          k: 'rightMiddle',
          l: 'rightRing',
          ';': 'rightPinky'
        }
      };

      (mockFs.readdirSync as jest.Mock).mockReturnValue(['lesson1.yaml', 'lesson2.yaml', 'lesson3.yaml']);
      (mockFs.readFileSync as jest.Mock)
        .mockImplementationOnce(() => 'yaml content 1')
        .mockImplementationOnce(() => 'yaml content 2')
        .mockImplementationOnce(() => 'yaml content 3');
      (mockYAML.parse as jest.Mock)
        .mockImplementationOnce(() => mockLessons[0])
        .mockImplementationOnce(() => mockLessons[1])
        .mockImplementationOnce(() => additionalLesson);

      const levelOneLessons = getLessonsByLevel(1);

      expect(levelOneLessons).toHaveLength(2);
      expect(levelOneLessons[0].level).toBe(1);
      expect(levelOneLessons[1].level).toBe(1);
    });

    it('should return empty array for level with no lessons', () => {
      (mockFs.readdirSync as jest.Mock).mockReturnValue(mockLessonFiles);
      (mockFs.readFileSync as jest.Mock)
        .mockImplementationOnce(() => 'yaml content 1')
        .mockImplementationOnce(() => 'yaml content 2');
      (mockYAML.parse as jest.Mock)
        .mockImplementationOnce(() => mockLessons[0])
        .mockImplementationOnce(() => mockLessons[1]);

      const lessons = getLessonsByLevel(5);

      expect(lessons).toHaveLength(0);
    });
  });
});