// Note frequencies and names for tuner
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Standard tunings
export const TUNINGS = {
  guitar: {
    name: 'Guitar (Standard)',
    strings: [
      { note: 'E2', frequency: 82.41, display: 'E' },
      { note: 'A2', frequency: 110.00, display: 'A' },
      { note: 'D3', frequency: 146.83, display: 'D' },
      { note: 'G3', frequency: 196.00, display: 'G' },
      { note: 'B3', frequency: 246.94, display: 'B' },
      { note: 'E4', frequency: 329.63, display: 'E' },
    ]
  },
  ukulele: {
    name: 'Ukulele (Standard)',
    strings: [
      { note: 'G4', frequency: 392.00, display: 'G' },
      { note: 'C4', frequency: 261.63, display: 'C' },
      { note: 'E4', frequency: 329.63, display: 'E' },
      { note: 'A4', frequency: 440.00, display: 'A' },
    ]
  },
  bass: {
    name: 'Bass (Standard)',
    strings: [
      { note: 'E1', frequency: 41.20, display: 'E' },
      { note: 'A1', frequency: 55.00, display: 'A' },
      { note: 'D2', frequency: 73.42, display: 'D' },
      { note: 'G2', frequency: 98.00, display: 'G' },
    ]
  }
};

// Convert frequency to note information
export function frequencyToNote(frequency) {
  if (!frequency || frequency < 20 || frequency > 5000) {
    return null;
  }

  // A4 = 440 Hz is our reference
  const A4 = 440;
  const C0 = A4 * Math.pow(2, -4.75);

  // Calculate semitones from C0
  const semitones = 12 * Math.log2(frequency / C0);
  const roundedSemitones = Math.round(semitones);

  // Calculate cents difference (how sharp or flat)
  const cents = Math.round((semitones - roundedSemitones) * 100);

  // Get octave and note index
  const octave = Math.floor(roundedSemitones / 12);
  const noteIndex = roundedSemitones % 12;

  return {
    note: NOTE_NAMES[noteIndex],
    octave,
    fullNote: `${NOTE_NAMES[noteIndex]}${octave}`,
    frequency,
    cents,
    inTune: Math.abs(cents) < 5,
    sharp: cents > 5,
    flat: cents < -5,
  };
}

// Find the closest string to a given frequency
export function findClosestString(frequency, tuning) {
  if (!frequency || !tuning) return null;

  let closest = null;
  let minCentsDiff = Infinity;

  tuning.strings.forEach((string, index) => {
    // Calculate cents difference for direct match
    const centsDiff = Math.abs(1200 * Math.log2(frequency / string.frequency));

    // Also check if detected frequency might be an octave above (we detected harmonic)
    const centsOctaveDown = Math.abs(1200 * Math.log2((frequency / 2) / string.frequency));

    // Also check if detected frequency might be an octave below (subharmonic detection)
    const centsOctaveUp = Math.abs(1200 * Math.log2((frequency * 2) / string.frequency));

    // Use the best match, but strongly prefer direct match
    let bestCents = centsDiff;
    let usedFrequency = frequency;

    // Only use octave adjustment if it's MUCH better (within 50 cents vs >200 cents)
    if (centsOctaveDown < centsDiff && centsOctaveDown < 100 && centsDiff > 200) {
      bestCents = centsOctaveDown;
      usedFrequency = frequency / 2;
    } else if (centsOctaveUp < centsDiff && centsOctaveUp < 100 && centsDiff > 200) {
      bestCents = centsOctaveUp;
      usedFrequency = frequency * 2;
    }

    if (bestCents < minCentsDiff) {
      minCentsDiff = bestCents;
      closest = {
        ...string,
        index,
        detectedFrequency: usedFrequency,
        originalFrequency: frequency
      };
    }
  });

  // Calculate cents difference from closest string using the adjusted frequency
  if (closest) {
    const targetFreq = closest.frequency;
    const freqToUse = closest.detectedFrequency || frequency;
    const cents = Math.round(1200 * Math.log2(freqToUse / targetFreq));
    closest.cents = cents;
    closest.inTune = Math.abs(cents) < 5;
    closest.sharp = cents > 5;
    closest.flat = cents < -5;
  }

  return closest;
}

// Median filter to remove outliers
function medianFilter(arr) {
  if (arr.length === 0) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Pitch detection using autocorrelation with improved stability
export class PitchDetector {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.mediaStream = null;
    this.isListening = false;

    // Smoothing and stability
    this.pitchHistory = [];
    this.historySize = 8; // Number of readings to average
    this.confidenceThreshold = 0.35; // Minimum correlation confidence (lowered for bass)
    this.volumeThreshold = 0.012; // Minimum volume to detect (lowered for bass)
    this.lastValidPitch = null;
    this.stableCount = 0;
    this.requiredStableCount = 3; // Readings needed before reporting
  }

  async init() {
    if (this.audioContext) return true;

    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      // Larger FFT for better low-frequency resolution
      this.analyser.fftSize = 8192;
      this.analyser.smoothingTimeConstant = 0.85;
      return true;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
      return false;
    }
  }

  async startListening() {
    try {
      await this.init();

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });

      const source = this.audioContext.createMediaStreamSource(this.mediaStream);

      // Add a low-pass filter to reduce high-frequency noise
      const lowPassFilter = this.audioContext.createBiquadFilter();
      lowPassFilter.type = 'lowpass';
      lowPassFilter.frequency.value = 1200;
      lowPassFilter.Q.value = 0.7;

      // Add a high-pass filter to reduce low-frequency rumble (but keep low E at 82 Hz)
      const highPassFilter = this.audioContext.createBiquadFilter();
      highPassFilter.type = 'highpass';
      highPassFilter.frequency.value = 35; // Lower cutoff to allow bass frequencies
      highPassFilter.Q.value = 0.5; // Gentler slope

      source.connect(highPassFilter);
      highPassFilter.connect(lowPassFilter);
      lowPassFilter.connect(this.analyser);

      this.isListening = true;
      this.pitchHistory = [];
      this.lastValidPitch = null;
      this.stableCount = 0;
      return true;
    } catch (error) {
      console.error('Failed to access microphone:', error);
      return false;
    }
  }

  stopListening() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    this.isListening = false;
    this.pitchHistory = [];
    this.lastValidPitch = null;
    this.stableCount = 0;
  }

  detectPitchRaw() {
    if (!this.analyser || !this.isListening) return null;

    const bufferLength = this.analyser.fftSize;
    const buffer = new Float32Array(bufferLength);
    this.analyser.getFloatTimeDomainData(buffer);

    // Calculate RMS for volume check
    let rms = 0;
    for (let i = 0; i < bufferLength; i++) {
      rms += buffer[i] * buffer[i];
    }
    rms = Math.sqrt(rms / bufferLength);

    if (rms < this.volumeThreshold) return null; // Too quiet

    // Apply simple noise gate - zero out samples below threshold
    const noiseFloor = rms * 0.1;
    for (let i = 0; i < bufferLength; i++) {
      if (Math.abs(buffer[i]) < noiseFloor) {
        buffer[i] = 0;
      }
    }

    // Normalized autocorrelation for pitch detection
    const correlation = new Float32Array(bufferLength);

    // Calculate autocorrelation with normalization
    for (let lag = 0; lag < bufferLength / 2; lag++) {
      let sum = 0;
      let norm1 = 0;
      let norm2 = 0;

      for (let i = 0; i < bufferLength / 2; i++) {
        sum += buffer[i] * buffer[i + lag];
        norm1 += buffer[i] * buffer[i];
        norm2 += buffer[i + lag] * buffer[i + lag];
      }

      const normFactor = Math.sqrt(norm1 * norm2);
      correlation[lag] = normFactor > 0 ? sum / normFactor : 0;
    }

    // Find the best peak using NSDF (Normalized Square Difference Function) approach
    const minLag = Math.floor(this.audioContext.sampleRate / 900); // ~900 Hz max
    const maxLag = Math.floor(this.audioContext.sampleRate / 40);  // ~40 Hz min (lower for bass)

    // Find peaks in the correlation
    const peaks = [];
    for (let lag = minLag; lag < maxLag - 1; lag++) {
      if (correlation[lag] > correlation[lag - 1] &&
          correlation[lag] > correlation[lag + 1] &&
          correlation[lag] > this.confidenceThreshold) {
        peaks.push({ lag, value: correlation[lag] });
      }
    }

    if (peaks.length === 0) return null;

    // Sort peaks by correlation value and take the best one
    peaks.sort((a, b) => b.value - a.value);

    // Use the first significant peak (highest correlation)
    let bestPeak = peaks[0];

    // But prefer earlier peaks if they're nearly as good (fundamental vs harmonic)
    for (const peak of peaks) {
      if (peak.lag < bestPeak.lag && peak.value > bestPeak.value * 0.85) {
        bestPeak = peak;
        break;
      }
    }

    const peakLag = bestPeak.lag;
    const confidence = bestPeak.value;

    // Refine the peak using parabolic interpolation
    const y1 = correlation[peakLag - 1] || 0;
    const y2 = correlation[peakLag];
    const y3 = correlation[peakLag + 1] || 0;

    const denom = 2 * (y1 - 2 * y2 + y3);
    const refinedLag = denom !== 0 ? peakLag + (y1 - y3) / denom : peakLag;

    const frequency = this.audioContext.sampleRate / refinedLag;

    // Sanity check frequency range (40 Hz to 900 Hz covers bass to high strings)
    if (frequency < 40 || frequency > 900) {
      return null;
    }

    return { frequency, confidence };
  }

  detectPitch() {
    const result = this.detectPitchRaw();

    if (!result) {
      // Decay the history when no signal
      if (this.pitchHistory.length > 0) {
        this.pitchHistory.shift();
      }
      this.stableCount = Math.max(0, this.stableCount - 1);

      // Return last valid pitch if we still have some history
      if (this.pitchHistory.length >= 2 && this.stableCount > 0) {
        return medianFilter(this.pitchHistory);
      }
      return null;
    }

    const { frequency, confidence } = result;

    // Add to history
    this.pitchHistory.push(frequency);
    if (this.pitchHistory.length > this.historySize) {
      this.pitchHistory.shift();
    }

    // Check if the new reading is consistent with history
    if (this.pitchHistory.length >= 3) {
      const median = medianFilter(this.pitchHistory);
      const deviation = Math.abs(frequency - median) / median;

      // If the new reading is too different, it might be noise
      if (deviation > 0.1) {
        // Remove the outlier
        this.pitchHistory.pop();
        this.stableCount = Math.max(0, this.stableCount - 1);
        return this.pitchHistory.length >= 2 ? medianFilter(this.pitchHistory) : null;
      }
    }

    // Increment stable count
    this.stableCount = Math.min(this.stableCount + 1, this.requiredStableCount + 2);

    // Only return a value if we have enough stable readings
    if (this.stableCount >= this.requiredStableCount && this.pitchHistory.length >= 3) {
      const smoothedPitch = medianFilter(this.pitchHistory);
      this.lastValidPitch = smoothedPitch;
      return smoothedPitch;
    }

    return this.lastValidPitch;
  }

  getVolume() {
    if (!this.analyser || !this.isListening) return 0;

    const bufferLength = this.analyser.fftSize;
    const buffer = new Float32Array(bufferLength);
    this.analyser.getFloatTimeDomainData(buffer);

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += buffer[i] * buffer[i];
    }

    return Math.sqrt(sum / bufferLength);
  }

  // Get current confidence level (0-1)
  getConfidence() {
    return this.stableCount / (this.requiredStableCount + 2);
  }
}

export const pitchDetector = new PitchDetector();
