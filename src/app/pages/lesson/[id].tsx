'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import TypingArea from '../../components/TypingArea';
import { loadLessons, getLessonById } from '../../lib/lessons';

export default function LessonPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const lesson = getLessonById(params.id)!;
  const [metrics, setMetrics] = useState(null);

  const handleComplete = (m: any) => {
    setMetrics(m);
    console.log('Lesson completed:', m);
    // Here you can save to sessions.json and update progress.json
  };

  return (
    <div>
      <h1>{lesson.title}</h1>
      {!metrics ? (
        <TypingArea lesson={lesson} onComplete={handleComplete} />
      ) : (
        <div>
          <p>WPM: {metrics.WPM}</p>
          <p>CPM: {metrics.CPM}</p>
          <p>Errors: {metrics.errors}</p>
          <p>Accuracy: {metrics.accuracy}%</p>
          <button onClick={() => router.push('/')}>Back to Menu</button>
        </div>
      )}
    </div>
  );
}
