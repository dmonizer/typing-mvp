import { MascotState } from '@/app/components/Mascot';

export interface MascotFrames {
  idle: string[][][];
  typing: string[][][];
  error: string[][][];
  success: string[][][];
  celebration: string[][][];
  thinking: string[][][];
  encouraging: string[][][];
}

export interface TypingEvent {
  type: 'keyPress' | 'error' | 'success' | 'lessonComplete' | 'speedIncrease' | 'accuracyDrop';
  context: {
    char: string;
    wpm: number;
    accuracy: number;
    errors: number;
    totalTyped: number;
    lessonProgress: number;
  };
}

export interface MascotMessage {
  text: string;
  duration: number;
  priority: 'low' | 'medium' | 'high';
}

export const getMotivationalMessage = (
  state: MascotState,
  context: TypingEvent['context']
): MascotMessage => {
  const { wpm, accuracy, errors, lessonProgress } = context;

  switch (state) {
    case 'celebration':
      if (wpm >= 60 && accuracy >= 95) {
        return {
          text: "🚀 You're a typing superhero! Incredible!",
          duration: 4000,
          priority: 'high'
        };
      } else if (wpm >= 40 && accuracy >= 85) {
        return {
          text: "🎉 Fantastic work! You've mastered this lesson!",
          duration: 3500,
          priority: 'high'
        };
      } else {
        return {
          text: "Great job completing the lesson! Keep practicing!",
          duration: 3000,
          priority: 'medium'
        };
      }

    case 'success':
      return {
        text: accuracy >= 90
          ? "Perfect accuracy! You're getting faster! ⭐"
          : "Nice completion! Next time let's aim for even better accuracy! 💪",
        duration: 2500,
        priority: 'medium'
      };

    case 'error':
      if (accuracy < 50) {
        return {
          text: "Slow down and read carefully. You've got this! 🐢",
          duration: 3000,
          priority: 'high'
        };
      } else if (accuracy < 75) {
        return {
          text: "Focus on accuracy first, speed will come naturally! 💡",
          duration: 2500,
          priority: 'medium'
        };
      } else {
        return {
          text: "Almost perfect! Just a tiny mistake, keep going! 🔍",
          duration: 2000,
          priority: 'low'
        };
      }

    case 'typing':
      if (wpm > 50) {
        return {
          text: "Amazing speed! Your fingers are flying! ⚡",
          duration: 2000,
          priority: 'low'
        };
      } else if (wpm > 30) {
        return {
          text: "Great rhythm! Keep up the good work! 🎵",
          duration: 2000,
          priority: 'low'
        };
      } else if (wpm > 10 && accuracy > 85) {
        return {
          text: "Perfect accuracy! Speed will improve with practice! 🎯",
          duration: 2000,
          priority: 'low'
        };
      } else {
        return {
          text: "Nice steady progress! You're doing great! 👍",
          duration: 1500,
          priority: 'low'
        };
      }

    case 'thinking':
      return {
        text: "Take your time... Let your fingers find the right keys! 🧘‍♂️",
        duration: 3000,
        priority: 'medium'
      };

    case 'encouraging':
      if (lessonProgress > 0.5 && errors / context.totalTyped > 0.2) {
        return {
          text: "Don't get discouraged! Every expert was once a beginner! 🌱",
          duration: 3000,
          priority: 'high'
        };
      } else if (wpm < 15 && accuracy < 70) {
        return {
          text: "Remember: slow is smooth, smooth is fast! 🐌",
          duration: 2500,
          priority: 'medium'
        };
      } else {
        return {
          text: "You're improving every minute! Keep it up! 🌟",
          duration: 2000,
          priority: 'low'
        };
      }

    default: // idle
      return {
        text: "Ready to become a typing champion? Let's learn together! 🏆",
        duration: 2500,
        priority: 'low'
      };
  }
};

export const shouldChangeState = (
  currentState: MascotState,
  typingEvent: TypingEvent
): { shouldChange: boolean; newState: MascotState } => {
  const { type, context } = typingEvent;
  const { accuracy, wpm, errors, lessonProgress } = context;

  switch (type) {
    case 'keyPress':
      return { shouldChange: currentState !== 'typing', newState: 'typing' };

    case 'error':
      if (errors > 3 && accuracy < 80) {
        return { shouldChange: true, newState: 'error' };
      }
      return { shouldChange: false, newState: currentState };

    case 'success':
      if (lessonProgress >= 1 && accuracy >= 95 && wpm >= 50) {
        return { shouldChange: true, newState: 'celebration' };
      } else if (lessonProgress >= 1) {
        return { shouldChange: true, newState: 'success' };
      }
      return { shouldChange: false, newState: currentState };

    case 'lessonComplete':
      if (accuracy >= 95 && wpm >= 55) {
        return { shouldChange: true, newState: 'celebration' };
      } else {
        return { shouldChange: true, newState: 'success' };
      }

    case 'speedIncrease':
      if (currentState === 'thinking') {
        return { shouldChange: true, newState: 'typing' };
      }
      return { shouldChange: false, newState: currentState };

    case 'accuracyDrop':
      return { shouldChange: true, newState: 'error' };

    default:
      return { shouldChange: false, newState: currentState };
  }
};

export const getAnimationFrames = (): MascotFrames => {
  return {
    idle: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ • • ╰╮ '],
        [' │   ᴥ   │ '],
        [' ╰╮     ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲   ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ • • ╰╮ '],
        [' │   ᴥ   │ '],
        [' ╰╮     ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲   ']
      ]
    ],
    typing: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ > < ╰╮ '],
        [' │   ᴥ   │ '],
        [' ╰╮⌐   ⌐╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲💨 ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ ≧◡≦ ╰╮ '],
        [' │   ᴥ   │ '],
        [' ╰╮⌐   ⌐╭╯ '],
        ['  ╰━━┳━━╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲💨 ']
      ]
    ],
    error: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ • × ╰╮ '],
        [' │  ⌓_⌓  │ '],
        [' ╰╮   〠╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲   ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ × × ╰╮ '],
        [' │  ⌓_⌓  │ '],
        [' ╰╮     ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲   ']
      ]
    ],
    success: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ ^ ^ ╰╮ '],
        [' │   ◡   │ '],
        [' ╰╮  ∇  ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲👍 ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ ^ ^ ╰╮ '],
        [' │   ◡   │ '],
        [' ╰╮  ∇  ╭╯ '],
        ['  ╰━━┳━━╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲🎉 ']
      ]
    ],
    celebration: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ 🎉 🎉 ╰╮ '],
        [' │   ◕‿◕   │ '],
        [' ╰╮ ╰─╯  ╭╯ '],
        ['  ╰══┳══╯  '],
        ['    │║     '],
        ['   ╱ ║ ╲   '],
        ['  ╱  🏆  ╲  ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ 🎊 🎊 ╰╮ '],
        [' │   ◕◡◕   │ '],
        [' ╰╮ ╰┳╯  ╭╯ '],
        ['  ╰━━╋━╯  '],
        ['    │║     '],
        ['   ╱ ║ ╲   '],
        ['  ╱  🏆  ╲  ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ 🎉 🎉 ╰╮ '],
        [' │   ◕‿◕   │ '],
        [' ╰╮ ╰─╯  ╭╯ '],
        ['  ╰══┳══╯  '],
        ['    │║     '],
        ['   ╱ ║ ╲   '],
        ['  ╱  🏆  ╲  ']
      ]
    ],
    thinking: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ • • ╰╮ '],
        [' │  ಠ_ಠ   │ '],
        [' ╰╮🤔   ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲   ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ • ○ ╰╮ '],
        [' │  🤔    │ '],
        [' ╰╮  💭  ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲   ']
      ]
    ],
    encouraging: [
      [
        ['  ╭─────╮  '],
        [' ╭╯ ^ ^ ╰╮ '],
        [' │   ◡   │ '],
        [' ╰╮  つ  ╭╯ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╱    ╲👏 ']
      ],
      [
        ['  ╭─────╮  '],
        [' ╭╯ ^ ^ ╰╮ '],
        [' │   ◡   │ '],
        [' ♡╮  つ  ╭♡ '],
        ['  ╰──┬──╯  '],
        ['    ││     '],
        ['   ╱  ╲    '],
        ['  ╭    ╮   ']
      ]
    ]
  };
};

export const getBackgroundColor = (state: MascotState): string => {
  const colors = {
    idle: '#fef3c7',
    typing: '#dbeafe',
    error: '#fee2e2',
    success: '#dcfce7',
    celebration: '#f0abfc',
    thinking: '#e0e7ff',
    encouraging: '#fef3c7'
  };
  return colors[state];
};

export const getBorderColor = (state: MascotState): string => {
  const colors = {
    idle: '#fbbf24',
    typing: '#3b82f6',
    error: '#ef4444',
    success: '#22c55e',
    celebration: '#8b5cf6',
    thinking: '#6366f1',
    encouraging: '#f59e0b'
  };
  return colors[state];
};