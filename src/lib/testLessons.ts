import { loadLessons, getLessonById } from './lessons';

const allLessons = loadLessons();
console.log('All lessons:', allLessons);

const lesson1 = getLessonById('lesson1');
console.log('Lesson1:', lesson1);
