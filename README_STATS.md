# Statistics Dashboard - README

## Overview

The Statistics Dashboard is a comprehensive analytics interface for the Typing MVP that provides data visualization and insights into typing performance. It uses **Recharts** for interactive charts and provides filtering capabilities for date ranges and lesson types.

## Features

### 📊 Charts & Visualizations

1. **WPM/CPM Trends Chart**
   - Line chart showing typing speed progression over time
   - Dual-axis display for both Words Per Minute (WPM) and Characters Per Minute (CPM)
   - Responsive design with tooltips and hover interactions

2. **Accuracy Improvement Chart**
   - Area chart showing typing accuracy progression
   - Target accuracy line (configurable, default 95%)
   - Percentage-based Y-axis with intuitive display

3. **Key Error Heatmap**
   - Visual keyboard layout with color-coded error rates
   - Size variation based on frequency of keys
   - Detailed tooltips showing stats for each key
   - Top problematic keys sidebar

### 🔍 Filtering

- **Date Range Filtering**
  - Preset options: Today, Last 7 days, Last 30 days, Last 3 months, All time
  - Custom date range picker with date inputs
  - Real-time filtering without page reload

- **Lesson Type Filtering**
  - Dynamic lesson type detection
  - Multi-select checkboxes
  - Select All / Deselect All functionality

### 📈 Statistics Summary

Four key performance indicators displayed as cards:
- **Total Sessions** - Complete session count
- **Average WPM** - Mean typing speed
- **Average Accuracy** - Precision percentage
- **Best WPM** - Personal record

## Tech Stack

- **Frontend**: React, Next.js 15, TypeScript
- **Styling**: TailwindCSS v4
- **Charts**: Recharts library
- **Data**: JSON file storage (sessions.json)
- **Responsive**: Mobile-first design with breakpoints

## File Structure

### Core Components
- `/src/app/stats/page.tsx` - Main dashboard page
- `/src/app/pages/stats/page.tsx` - Dashboard implementation

### Chart Components
- `/src/app/components/charts/WPMTrendsChart.tsx` - Speed trends chart
- `/src/app/components/charts/AccuracyChart.tsx` - Accuracy progress chart
- `/src/app/components/charts/KeyErrorHeatmap.tsx` - Error frequency visualization

### Filter Components
- `/src/app/components/charts/DateRangeFilter.tsx` - Date-based filtering
- `/src/app/components/charts/LessonTypeFilter.tsx` - Lesson category filtering

### Analytics Library
- `/src/lib/analytics.ts` - Data processing utilities

## Usage

### Navigation
Access the dashboard at `/stats` when the development server is running.

### Components

#### 1. WPMTrendsChart
```typescript
<WPMTrendsChart
  data={dailyMetrics}      // PerformanceMetrics[]
  title="Typing Speed"     // Optional chart title
  showWPM={true}           // Show WPM line
  showCPM={true}           // Show CPM line
/>
```

#### 2. AccuracyChart
```typescript
<AccuracyChart
  data={dailyMetrics}       // PerformanceMetrics[]
  title="Accuracy Progress" // Optional chart title
  showTargetLine={true}     // Show target accuracy line
  targetAccuracy={95}       // Target percentage (default: 95)
/>
```

#### 3. KeyErrorHeatmap
```typescript
<KeyErrorHeatmap
  data={keyErrorData}          // KeyErrorData[]
  title="Key Error Frequency"  // Optional title
/>
```

## Data Requirements

### Session Schema
Stored in `/src/data/sessions.json`, each session object contains:
```json
{
  "user": "string",
  "lessonId": "string",
  "date": "ISO date string",
  "WPM": number,
  "CPM": number,
  "errors": number,
  "accuracy": number
}
```

### Data Processing
The dashboard processes session data to create:
- **Daily metrics** - Aggregated WPM, CPM, accuracy, and error counts per day
- **Rolling averages** - 7-day rolling averages for smoother trends
- **Key error frequencies** - Stubbed data based on common typing patterns

## Styling & Responsive Design

- **Mobile-first** approach with breakpoints for tablets and desktops
- **Grid layouts** that adapt from single-column (mobile) to multi-column (desktop)
- **Responsive containers** for chart elements
- **Touch-friendly** interface elements for mobile devices

## Performance

- Lazy loading of data on component mount
- Memoized calculations for metrics
- Efficient re-rendering when filters change
- Optimized for Next.js server-side rendering

## Configuration

### Date Ranges
Pre-configured date ranges available:
- `week` - Last 7 days
- `month` - Last 30 days
- `quarter` - Last 3 months
- `all` - Lifetime data

### Target Accuracies
Configurable target accuracy levels for different lesson types.

## Future Enhancements

- Export stats as CSV/JSON
- Print-friendly dashboard view
- Real-time session updates
- More granular filtering (by difficulty level)
- Performance comparisons between users
- Achievement system integration
- Session notes/comments

## Troubleshooting

### Common Issues

1. **No data showing**
   - Check `/src/data/sessions.json` contains data
   - Verify date format in session records
   - Check console for JavaScript errors

2. **Charts not rendering**
   - Ensure Recharts is properly installed
   - Check for missing CSS imports
   - Verify JSON structure matches expected schema

3. **Filters not working**
   - Validate date range logic
   - Check lesson ID format consistency
   - Verify callback functions are properly bound