# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Development server
npm run dev              # Start dev server on http://localhost:3000 with Turbopack
npm run build            # Build for production with Turbopack
npm run start            # Start production server
npm run lint             # Run ESLint
```

## Project Architecture

**Typing MVP** is a Next.js typing tutor with real-time metrics and progressive lessons.

### ✅ MVP COMPLETE - Full Feature Architecture

- **Static YAML lessons** → **React components** → **Real-time metrics** → **JSON persistence**
- **Client-side state** with ref-based keyboard capture
- **TailwindCSS v4** styling with responsive design
- **TypeScript** with strict mode and path aliases `@/*`

### 👑 Enhanced Components Suite

- `TypingArea` - Complete typing interface with WPM/CPM calculations, sound integration, and mascot reactions
- `VisualKeyboard` - Pixel art interactive keyboard with finger mappings and real-time highlighting
- `Mascot` - Animated pixel art guide with 5 states and motivational messages
- `StatsDashboard` - Comprehensive analytics with Recharts and performance heatmaps
- `SoundControls` - Web Audio API sound system with 15 variations and volume controls
- `HomePage` - Gamified progress tracking with star ratings and achievements

### Data Flow

YAML lessons → Component props → State hooks → Metrics calculation → JSON storage

**Metrics Formula:**
- WPM = (characters / 5) / minutes
- CPM = characters / minutes
- Accuracy = (correct / total) * 100

### File Structure

```
src/
├── app/                 # Next.js App Router
│   ├── components/      # React components
│   │   ├── TypingArea.tsx           # Core typing interface
│   │   └── VisualKeyboard.tsx       # Virtual keyboard display
│   ├── page.tsx         # Home page
│   └── pages/lesson/[id].tsx        # Dynamic lesson pages
├── lib/                 # Business logic
│   ├── lessons.ts      # YAML loading and validation
│   ├── data.ts         # Data utilities
│   └── testData.ts     # Test data
├── types/               # TypeScript interfaces
│   ├── typing.ts       # TypingMetrics, WPM/CPM calculations
│   ├── lesson.ts       # Lesson interface with finger mappings
│   └── keyboard.ts     # Keyboard-related types
├── config/lessons/      # YAML lesson definitions
│   └── lesson1.yaml    # Lesson template
└── data/               # Runtime JSON storage
    ├── users.json
    ├── sessions.json
    └── progress.json
```

### Lesson System

- **YAML-based** lesson definitions with schema validation
- **Finger-to-key mapping** for technique instruction
- **Level progression** with unlock conditions
- **Real-time error tracking** during typing

### 🏆 Complete Feature Set
- **Pixel Art Design** - Child-friendly visual style across all components
- **Advanced Sound System** - Web Audio API with 15 sound variations and volume controls
- **Animated Mascot Guide** - 5-state reactive companion with motivational messages
- **Interactive Statistics** - Recharts dashboard with heatmaps and trend analysis
- **Full Gamification** - Stars, achievements, and lesson unlock system
- **Responsive Design** - Mobile-friendly with TailwindCSS v4
- **Comprehensive Testing** - Jest test suite covering all functionality
- **Production Ready** - Clean code, error handling, and PWA support

### 📊 Key Features & Formulas
**Metrics Formulas:**
- WPM = (characters / 5) / minutes
- CPM = characters / minutes
- Accuracy = (correct / total) * 100

**Gamification Logic:**
- ⭐ Stars: 1-3 based on performance (WPM + accuracy thresholds)
- 🏆 Achievements: First Steps, Speed Demon, Perfectionist, etc.
- 🔓 Unlocks: Progression-based lesson unlocking system

### 🚀 Quick Commands
```bash
npm run dev        # Start with Turbopack
npm run build      # Production build
npm run test       # Run test suite
npm run start      # Production server
```