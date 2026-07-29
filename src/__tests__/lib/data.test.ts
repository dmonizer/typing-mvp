import fs from 'fs';
import path from 'path';
import {
  getUsers,
  addUser,
  getSessions,
  addSession,
  getProgress,
  setProgress
} from '../../lib/data';
import { User, Session, Progress } from '../../types/data';

// Mock fs operations
jest.mock('fs');

const mockFs = fs as jest.Mocked<typeof fs>;

describe('Data Utilities', () => {
  const mockUsers: User[] = [
    {
      name: 'test-user',
      createdAt: '2023-01-01T00:00:00Z',
      settings: {
        sound: {
          enabled: true,
          volume: 0.7,
          muteOnError: false,
          keypressVariation: 'medium'
        },
        keyboard: {
          style: 'classic',
          showFingerLegends: true,
          showFingerIndicators: true,
          showNextKey: true
        }
      }
    }
  ];

  const mockSessions: Session[] = [
    {
      user: 'test-user',
      lessonId: 'lesson1',
      date: '2023-01-01T00:00:00Z',
      WPM: 45,
      CPM: 225,
      errors: 3,
      accuracy: 95
    }
  ];

  const mockProgress: Progress = {
    user: 'test-user',
    currentLevel: 2,
    stars: 5,
    achievements: ['first-lesson', 'consistent-learner'],
    lessonStars: {
      'lesson1': 3,
      'lesson2': 2
    },
    unlockedLevels: [1, 2],
    totalWPM: 180,
    totalAccuracy: 370,
    sessionsCompleted: 4,
    totalTimeSpent: 25
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('User Data Operations', () => {
    it('should read users from JSON file', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockUsers));

      const users = getUsers();

      expect(users).toEqual(mockUsers);
      expect(mockFs.readFileSync).toHaveBeenCalledWith(
        expect.stringContaining('users.json'),
        'utf-8'
      );
    });

    it('should add a new user to the users file', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockUsers));
      (mockFs.writeFileSync as jest.Mock).mockImplementation();

      const newUser: User = {
        name: 'new-user',
        createdAt: '2023-01-02T00:00:00Z',
        settings: {
          sound: {
            enabled: true,
            volume: 0.5,
            muteOnError: true,
            keypressVariation: 'soft'
          },
          keyboard: {
            style: 'pixel-art',
            showFingerLegends: false,
            showFingerIndicators: true,
            showNextKey: false
          }
        }
      };

      addUser(newUser);

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('users.json'),
        JSON.stringify([...mockUsers, newUser], null, 2)
      );
    });

    it('should create users file if it does not exist', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValueOnce(false);
      (mockFs.writeFileSync as jest.Mock).mockImplementationOnce(() => {}); // For creating the file
      (mockFs.readFileSync as jest.Mock).mockReturnValueOnce('[]'); // For reading after creation

      const users = getUsers();

      expect(users).toEqual([]);
      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('users.json'),
        '[]'
      );
    });
  });

  describe('Session Data Operations', () => {
    it('should read sessions from JSON file', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockSessions));

      const sessions = getSessions();

      expect(sessions).toEqual(mockSessions);
      expect(mockFs.readFileSync).toHaveBeenCalledWith(
        expect.stringContaining('sessions.json'),
        'utf-8'
      );
    });

    it('should add a new session to the sessions file', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockSessions));
      (mockFs.writeFileSync as jest.Mock).mockImplementation();

      const newSession: Session = {
        user: 'test-user',
        lessonId: 'lesson3',
        date: '2023-01-02T00:00:00Z',
        WPM: 50,
        CPM: 250,
        errors: 2,
        accuracy: 98
      };

      addSession(newSession);

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('sessions.json'),
        JSON.stringify([...mockSessions, newSession], null, 2)
      );
    });
  });

  describe('Progress Data Operations', () => {
    it('should read progress from JSON file', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify([mockProgress]));

      const progress = getProgress();

      expect(progress).toEqual([mockProgress]);
      expect(mockFs.readFileSync).toHaveBeenCalledWith(
        expect.stringContaining('progress.json'),
        'utf-8'
      );
    });

    it('should add new progress when user does not exist', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify([]));
      (mockFs.writeFileSync as jest.Mock).mockImplementation();

      setProgress(mockProgress);

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('progress.json'),
        JSON.stringify([mockProgress], null, 2)
      );
    });

    it('should update existing progress when user exists', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify([mockProgress]));
      (mockFs.writeFileSync as jest.Mock).mockImplementation();

      const updatedProgress: Progress = {
        ...mockProgress,
        stars: 8,
        lessonStars: {
          ...mockProgress.lessonStars,
          'lesson3': 3
        }
      };

      setProgress(updatedProgress);

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('progress.json'),
        JSON.stringify([updatedProgress], null, 2)
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle JSON parse errors gracefully', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockReturnValue('invalid json');

      expect(() => getUsers()).toThrow();
    });

    it('should handle file read errors gracefully', () => {
      (mockFs.existsSync as jest.Mock).mockReturnValue(true);
      (mockFs.readFileSync as jest.Mock).mockImplementationOnce(() => {
        throw new Error('File read error');
      });

      expect(() => getUsers()).toThrow('File read error');
    });
  });
});