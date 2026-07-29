/**
 * Script to create minimal WAV files for testing sound system
 * These are simple placeholder sounds - replace with actual sound effects
 */

const fs = require('fs');
const path = require('path');

// Simple WAV file headers and minimal audio data
const sounds = {
  // Keypress sounds
  'public/sounds/effects/keypress.wav': {
    samples: [0, 0.2, 0.4, 0.3, 0.1, 0, 0, 0],
    frequency: 800,
    duration: 0.05
  },

  // Success sounds
  'public/sounds/effects/success.wav': {
    samples: [0, 0.1, 0.3, 0.7, 1.0, 0.8, 0.6, 0.4, 0.2, 0.1],
    frequency: 1000,
    duration: 0.1
  },

  // Error sounds
  'public/sounds/effects/error.wav': {
    samples: [0, -0.5, 0.3, -0.7, 0.4, -0.4],
    frequency: 300,
    duration: 0.15
  },

  // Celebration sounds
  'public/sounds/effects/celebration.wav': {
    samples: [0, 0.2, 0.5, 0.8, 1.0, 0.7, 0.9, 1.0],
    frequency: 1200,
    duration: 0.3
  },

  // Completion sounds
  'public/sounds/effects/complete.wav': {
    samples: [0, 0.1, 0.2, 0.4, 0.7, 1.0],
    frequency: 1500,
    duration: 0.2
  }
};

// Variations
const variations = {
  // Keypress variations
  'public/sounds/variations/typing/keypress-soft.wav': { ...sounds['public/sounds/effects/keypress.wav'], frequency: 600 },
  'public/sounds/variations/typing/keypress-sharp.wav': { ...sounds['public/sounds/effects/keypress.wav'], frequency: 1000 },
  'public/sounds/variations/typing/keypress-resonant.wav': { samples: [0, 0.3, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1], frequency: 700, duration: 0.08 },

  // Success variations
  'public/sounds/variations/correct/success-soft.wav': { ...sounds['public/sounds/effects/success.wav'], frequency: 800, duration: 0.08 },
  'public/sounds/variations/correct/success-medium.wav': sounds['public/sounds/effects/success.wav'],
  'public/sounds/variations/correct/success-strong.wav': { samples: [0, 0.2, 0.6, 1.0, 1.0, 0.9, 0.8, 0.6, 0.4, 0.2], frequency: 1200, duration: 0.12 },

  // Error variations
  'public/sounds/variations/incorrect/error-soft.wav': { ...sounds['public/sounds/effects/error.wav'], frequency: 200, duration: 0.1 },
  'public/sounds/variations/incorrect/error-medium.wav': sounds['public/sounds/effects/error.wav'],
  'public/sounds/variations/incorrect/error-strong.wav': { samples: [0, -0.7, 0.5, -0.9, 0.6, -0.6], frequency: 400, duration: 0.2 }
};

// Function to create a WAV file
function createWavFile(samples, sampleRate = 22050, filename) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // WAV header
  const writeString = (offset, string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  // Audio data
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, value < 0 ? value * 0x8000 : value * 0x7FFF, true);
  }

  return Buffer.from(buffer);
}

// Create all sound files
Object.entries({ ...sounds, ...variations }).forEach(([filename, soundData]) => {
  const dir = path.dirname(filename);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (soundData.samples) {
    // Generate actual samples based on frequency and duration
    const numSamples = Math.floor(soundData.duration * 22050);
    const samples = [];
    const omega = 2 * Math.PI * soundData.frequency / 22050;

    for (let i = 0; i < numSamples; i++) {
      const envelope = Math.exp(-i / (numSamples * 0.7)); // Natural decay
      let sample = Math.sin(omega * i) * envelope;

      // Apply custom samples if provided
      if (soundData.samples && i < soundData.samples.length) {
        sample *= soundData.samples[i];
      }

      samples.push(sample);
    }

    const wavData = createWavFile(samples, 22050, filename);
    fs.writeFileSync(filename, wavData);
    console.log(`Created: ${filename}`);
  } else {
    // Fallback: create empty WAV file
    const emptyWav = createWavFile([0], 22050, filename);
    fs.writeFileSync(filename, emptyWav);
  }
});

console.log('Sound files created successfully!');