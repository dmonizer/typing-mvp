import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  MascotState,
  getBorderColor,
  MascotMsg,
  MascotFrames
} from '@/lib/mascotUtils';
import styles from './Mascot.module.css';

interface MascotContext {
  wpm: number;
  accuracy: number;
  errors: number;
  totalTyped: number;
  lessonProgress: number;
  char?: string;
  streak?: number;
  combo?: number;
}

export interface MascotMessage extends MascotMsg {}

interface MascotProps {
  typingState: MascotState;
  context: MascotContext;
  showMessage?: MascotMessage;
  position?: 'bottom-left' | 'bottom-right' | 'bottom-center' | 'top-left' | 'top-right';
  onStateChange?: (newState: MascotState) => void;
  enableParticles?: boolean;
  pixelArt?: boolean;
}

// Enhanced pixel art frames for different states
const ENHANCED_FRAMES: MascotFrames = {
  idle: [
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ • • ╰╮ '],
      [' │   ᴥ   │ '],
      [' ╰╮     ╭╯ '],
      ['  ╰──┬──╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲   ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ◕ ◕ ╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮     ╭╯ '],
      ['  ╰──┬──╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲   ']
    ]
  ],
  typing: [
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ > < ╰╮ '],
      [' │   ⌐   │ '],
      [' ╰╮⌐   ⌐╭╯ '],
      ['  ╰━━┳━━╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲💨  ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ≧◡≦ ╰╮ '],
      [' │   ▰   │ '],
      [' ╰╮⌐   ⌐╭╯ '],
      ['  ╰━━┳━━╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲💨  ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ◡ ◡ ◦ ╰╮ '],
      [' │   ⌐   │ '],
      [' ╰╮⌐   ⌐╭╯ '],
      ['  ╰━━┳━━╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲💨  ']
    ]
  ],
  error: [
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ × × ╰╮ '],
      [' │  ⌓_⌓  │ '],
      [' ╰╮   〠╭╯ '],
      ['  ╰──┬──╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲   ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ •_× ╰╮ '],
      [' │  ⌓_⌓  │ '],
      [' ╰╮   〠╭╯ '],
      ['  ╰──┬──╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲   ']
    ]
  ],
  success: [
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ^ ^ ╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮  ∇  ╭╯ '],
      ['  ╰━━┳━━╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲👍  ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ^ ^ ╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮  ∇  ╭╯ '],
      ['  ╰━━┳━━╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲🎉  ']
    ]
  ],
  celebration: [
    [
      ['    ╭─────╮    '],
      ['  ╭╯ ✯ ✯ ╰╮  '],
      [' ╭╯ ◕‿◕╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮ ╰─╯ ╭╯ '],
      ['  ╰══┳══╯  '],
      ['    │║     '],
      ['   ╱ ║ ╲   '],
      ['  ╱  🏆  ╲  ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯ 🎊🎊 ╰╮  '],
      [' ╭╯ ◕◡◕╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮ ╰┳╯ ╭╯ '],
      ['  ╰━━╋━╯  '],
      ['    │║     '],
      ['   ╱ ║ ╲   '],
      ['  ╱  🏆  ╲  ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯ 🎉🎉 ╰╮  '],
      [' ╭╯ ◕‿◕╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮ ╰─╯ ╭╯ '],
      ['  ╰══┳══╯  '],
      ['    │║     '],
      ['   ╱ ║ ╲   '],
      ['  ╱  🏆  ╲  ']
    ]
  ],
  thinking: [
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ • • ╰╮ '],
      [' │  ಠ_ಠ   │ '],
      [' ╰╮🤔   ╭╯ '],
      ['  ╰──┬──╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲   ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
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
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ^ ^ ╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮  つ  ╭╯ '],
      ['  ╰──┬──╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲👏  ']
    ],
    [
      ['    ╭─────╮    '],
      ['  ╭╯     ╰╮  '],
      [' ╭╯ ^ ^ ╰╮ '],
      [' │   ◡   │ '],
      [' ╰╮  ∇  ╭╯ '],
      ['  ╰━━┳━━╯  '],
      ['    ││     '],
      ['   ╱  ╲    '],
      ['  ╱    ╲👏  ']
    ]
  ]
};

export const Mascot: React.FC<MascotProps> = ({
  typingState,
  context,
  showMessage,
  position = 'bottom-left',
  enableParticles = true,
  pixelArt = true
}) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [messageVisible, setMessageVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [consoleLines, setConsoleLines] = useState<string[]>([]);
  const messageTimeoutRef = useRef<NodeJS.Timeout>();

  // Advanced context-based messages
  const getDynamicMessage = useCallback((state: MascotState, context: MascotContext): string => {
    const { wpm, accuracy, errors, streak = 0, combo = 0, lessonProgress } = context;

    // Combo-based messages
    if (combo >= 10) {
      return "🔥 INCREDIBLE COMBO! You're unstoppable!";
    } else if (combo >= 5) {
      return "⚡ Great combo! Keep it flowing!";
    }

    // Streak-based messages
    if (streak >= 20) {
      return "🎯 Perfect streak! You're a typing master!";
    } else if (streak >= 10) {
      return "✨ Amazing streak! Almost there!";
    }

    // Progress-based messages
    const progressPercent = Math.round(lessonProgress * 100);
    if (progressPercent >= 90) {
      return `🚀 Final stretch! ${100 - progressPercent}% to victory!`;
    } else if (progressPercent >= 50) {
      return `💪 Over halfway there! ${progressPercent}% complete!`;
    } else if (progressPercent > 0) {
      return `📈 ${progressPercent}% complete - keep going!`;
    }

    // Speed and accuracy based messages
    switch (state) {
      case 'celebration':
        if (wpm >= 60 && accuracy >= 95) {
          return "🎊 LEGENDARY! You've achieved mastery!";
        } else if (wpm >= 50) {
          return "🌟 Outstanding performance! You're a star!";
        } else {
          return "🎉 Congratulations! Lesson completed!";
        }

      case 'success':
        if (accuracy >= 95) {
          return "👑 Perfect accuracy! You're the king/queen of typing!";
        } else if (accuracy >= 85) {
          return "⭐ Excellent job! Your accuracy is impressive!";
        } else {
          return "👏 Good completion! Practice makes perfect!";
        }

      case 'error':
        if (errors > 5) {
          return "💡 Slow and steady wins the race! Take your time!";
        } else if (accuracy < 70) {
          return "🔍 Focus on one key at a time - you've got this!";
        } else {
          return "✨ Tiny mistake! You're doing great overall!";
        }

      case 'typing':
        if (wpm > 40) {
          return 'You are typing like a superhero! 🦸‍♀️';
        } else if (wpm > 25) {
          return "⚡ Fantastic speed! Your fingers are dancing!";
        } else {
          return "🎯 Perfect rhythm! Quality over speed!";
        }

      case 'thinking':
        return "🧠 Your brain is working magic! Take your time!";

      case 'encouraging':
        if (wpm < 15 && errors > 3) {
          return "🌱 Every expert started as a beginner! Keep learning!";
        } else if (accuracy < 80) {
          return "💪 You're getting better every moment!";
        } else {
          return "🌟 Your potential is limitless! Keep going!";
        }

      default:
        return "👋 Welcome, typing hero! Your adventure begins now!";
    }
  }, []);

  const getEnhancedSprite = useCallback((state: MascotState, frame: number): string[] => {
    const frames = ENHANCED_FRAMES[state] || ENHANCED_FRAMES.idle;
    const animationFrame = frame % frames.length;
    return frames[animationFrame]?.[0] || ENHANCED_FRAMES.idle[0][0];
  }, []);

  const getPositionClass = () => {
    const positions = {
      'bottom-left': styles.bottomLeft,
      'bottom-right': styles.bottomRight,
      'bottom-center': styles.bottomCenter,
      'top-left': styles.topLeft,
      'top-right': styles.topRight
    };
    return positions[position] || styles.bottomLeft;
  };

  const getStateClass = () => {
    const states = {
      idle: styles.idleState,
      typing: styles.typingState,
      error: styles.errorState,
      success: styles.successState,
      celebration: styles.celebrationState,
      thinking: styles.thinkingState,
      encouraging: styles.encouragingState
    };
    return states[typingState] || styles.idleState;
  };

  const getStateColor = (state: MascotState): string => {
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

  // Enhanced animation sequence
  useEffect(() => {
    if (enableParticles) {
      const interval = setInterval(() => {
        setCurrentFrame((prev) => (prev + 1) % 4);
      }, state === 'celebration' ? 400 : state === 'typing' ? 300 : 800);

      return () => clearInterval(interval);
    }
  }, [typingState, enableParticles]);

  // Smart message system with context awareness
  useEffect(() => {
    if (showMessage) {
      setCurrentMessage(showMessage.text);
      setMessageVisible(true);

      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }

      messageTimeoutRef.current = setTimeout(() => {
        setMessageVisible(false);
      }, showMessage.duration);

      return () => {
        if (messageTimeoutRef.current) {
          clearTimeout(messageTimeoutRef.current);
        }
      };
    } else {
      // Generate context-aware messages
      const message = getDynamicMessage(typingState, context);
      if (typingState !== 'idle' || Math.random() > 0.7) {
        setCurrentMessage(message);
        setMessageVisible(true);

        const dynamicDuration = message.length > 50 ? 4000 : 2500;
        messageTimeoutRef.current = setTimeout(() => {
          setMessageVisible(false);
        }, dynamicDuration);
      }
    }
  }, [typingState, context, showMessage, getDynamicMessage]);

  // Console log feature for game-like feedback
  useEffect(() => {
    if (context.wpm > 0 || context.errors > 0) {
      const log = [
        `🎮 STATE: ${typingState.toUpperCase()}`,
        `⚡ WPM: ${Math.round(context.wpm)}`,
        `🎯 ACCURACY: ${Math.round(context.accuracy)}%`,
        `❤️ STREAK: ${context.streak || 0}`,
        `🔥 COMBO: ${context.combo || 0}`,
        `📊 PROGRESS: ${Math.round(context.lessonProgress * 100)}%`
      ];
      setConsoleLines(log);
    }
  }, [context, typingState]);

  const renderEnhancedSprite = useCallback(() => {
    const sprite = getEnhancedSprite(typingState, currentFrame);

    // Split the sprite into multiple lines for better rendering
    return sprite.map((line, index) => (
      <div key={index} className="text-[8px] leading-none font-mono text-center" style={{ fontFamily: 'Courier, monospace' }}>
        {line.join('')}
      </div>
    ));
  }, [typingState, currentFrame]);

  const renderParticles = () => {
    if (!enableParticles) return null;

    const particleStyles = {
      idle: ['✨', '⭐', '💫'],
      typing: ['⚡', '💨', '🌟'],
      error: ['⚠️', '💔', '❌'],
      success: ['🎉', '✨', '⭐'],
      celebration: ['🎊', '🌟', '💎', '🎆', '🎇'],
      thinking: ['💭', '❓', '💡'],
      encouraging: ['💖', '⭐️', '🌈']
    }[typingState] || ['✨'];

    return (
      <div className="absolute inset-0 pointer-events-none overflow-visible">
        {particleStyles.map((particle, index) => (
          <span
            key={particle}
            className="absolute text-xs animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${index * 0.5}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          >
            {particle}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`${styles.enhancedMascotContainer} ${getPositionClass()} ${enableParticles ? styles.particles : ''}`}
      style={{
        backgroundColor: getStateColor(typingState),
        borderColor: getBorderColor(typingState)
      }}
    >
      <div className={`${styles.enhancedMascot} ${getStateClass()}`}>
        {renderParticles()}

        <div className="text-center" style={{ fontFamily: 'Courier, monospace' }}>
          {/* Enhanced sprite rendering */}
          <div className="mb-2">
            {renderEnhancedSprite()}
          </div>

          {/* Console-like display for metrics */}
          {consoleLines.length > 0 && (
            <div className="bg-black bg-opacity-75 rounded text-[6px] text-green-400 p-1 mt-1 max-w-xs">
              {consoleLines.slice(-3).map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}
        </div>

        {/* Enhanced message bubble with better positioning */}
        {messageVisible && (
          <div
            className={`${styles.enhancedMessageBubble} ${messageVisible ? styles.show : styles.hide} bg-white border-2 shadow-lg rounded-lg p-3 max-w-[200px]`}
            style={{ borderColor: getBorderColor(typingState) }}
          >
            <div
              className={styles.enhancedMessageTail}
              style={{ borderTopColor: getBorderColor(typingState) }}
            />
            <div className="font-mono text-[9px] font-bold leading-tight text-center">
              {currentMessage}
            </div>

            {/* Typing speed indicator when typing */}
            {typingState === 'typing' && context.wpm > 0 && (
              <div className="text-[7px] text-blue-600 mt-1 text-center">
                {Math.round(context.wpm)} WPM
              </div>
            )}
          </div>
        )}

        {/* Game-like status bar */}
        <div className="absolute -bottom-4 left-0 right-0">
          <div className="bg-black bg-opacity-20 rounded-full h-1 mx-2">
            <div
              className="bg-green-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${context.lessonProgress * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Mascot;
