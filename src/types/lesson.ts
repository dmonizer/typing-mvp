export interface Lesson {
  id: string;
  title: string;
  description: string;
  level: number;
  text: string;
  targetKeys: string[];
  minAccuracy: number;
  unlockConditions: string[];
  fingerMapping: Record<string, string>;
}
