// Gentle Web Audio API music-box synthesizer for built-in Christmas stories.
// Runs entirely in the browser with zero external audio fetches.

interface StepNote {
  midi: number | null;
  beats: number;
}

const MELODIES: Record<'jingle' | 'silent' | 'wish', { tempoBpm: number; steps: StepNote[] }> = {
  jingle: {
    tempoBpm: 146,
    steps: [
      { midi: 76, beats: 1 }, { midi: 76, beats: 1 }, { midi: 76, beats: 2 },
      { midi: 76, beats: 1 }, { midi: 76, beats: 1 }, { midi: 76, beats: 2 },
      { midi: 76, beats: 1 }, { midi: 79, beats: 1 }, { midi: 72, beats: 1.5 }, { midi: 74, beats: 0.5 }, { midi: 76, beats: 4 },
      { midi: 77, beats: 1 }, { midi: 77, beats: 1 }, { midi: 77, beats: 1.5 }, { midi: 77, beats: 0.5 },
      { midi: 77, beats: 1 }, { midi: 76, beats: 1 }, { midi: 76, beats: 1 }, { midi: 76, beats: 0.5 }, { midi: 76, beats: 0.5 },
      { midi: 76, beats: 1 }, { midi: 74, beats: 1 }, { midi: 74, beats: 1 }, { midi: 76, beats: 1 }, { midi: 74, beats: 2 }, { midi: 79, beats: 2 },
      { midi: null, beats: 1 },
    ],
  },
  silent: {
    tempoBpm: 92,
    steps: [
      { midi: 79, beats: 1.5 }, { midi: 81, beats: 0.5 }, { midi: 79, beats: 1 }, { midi: 76, beats: 3 },
      { midi: 79, beats: 1.5 }, { midi: 81, beats: 0.5 }, { midi: 79, beats: 1 }, { midi: 76, beats: 3 },
      { midi: 86, beats: 2 }, { midi: 86, beats: 1 }, { midi: 83, beats: 3 },
      { midi: 84, beats: 2 }, { midi: 84, beats: 1 }, { midi: 79, beats: 3 },
      { midi: 81, beats: 2 }, { midi: 81, beats: 1 }, { midi: 84, beats: 1.5 }, { midi: 83, beats: 0.5 }, { midi: 81, beats: 1 },
      { midi: 79, beats: 1.5 }, { midi: 81, beats: 0.5 }, { midi: 79, beats: 1 }, { midi: 76, beats: 3 },
      { midi: null, beats: 1 },
    ],
  },
  wish: {
    tempoBpm: 132,
    steps: [
      { midi: 67, beats: 1 }, { midi: 72, beats: 1 }, { midi: 72, beats: 0.5 }, { midi: 74, beats: 0.5 }, { midi: 72, beats: 0.5 }, { midi: 71, beats: 0.5 },
      { midi: 69, beats: 1 }, { midi: 69, beats: 1 }, { midi: 69, beats: 1 },
      { midi: 74, beats: 1 }, { midi: 74, beats: 0.5 }, { midi: 76, beats: 0.5 }, { midi: 74, beats: 0.5 }, { midi: 72, beats: 0.5 },
      { midi: 71, beats: 1 }, { midi: 67, beats: 1 }, { midi: 67, beats: 1 },
      { midi: 76, beats: 1 }, { midi: 76, beats: 0.5 }, { midi: 77, beats: 0.5 }, { midi: 76, beats: 0.5 }, { midi: 74, beats: 0.5 },
      { midi: 72, beats: 1 }, { midi: 69, beats: 1 }, { midi: 67, beats: 0.5 }, { midi: 67, beats: 0.5 },
      { midi: 69, beats: 1 }, { midi: 74, beats: 1 }, { midi: 71, beats: 1 }, { midi: 72, beats: 2.5 },
      { midi: null, beats: 1.5 },
    ],
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private currentMelody: 'jingle' | 'silent' | 'wish' = 'jingle';
  private stepIndex = 0;
  private volume = 0.65;
  private muted = false;
  private speed = 1;
  private running = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playChime(midi: number, durationSec: number) {
    if (this.muted || this.volume <= 0.01) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    const gainLevel = Math.min(0.16, this.volume * 0.14);

    // Primary celesta bell sine
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Subtle harmonic overtone for music-box sparkle
    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(gainLevel * 0.2, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.45, durationSec * 0.6));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.5, durationSec * 1.45));

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(ctx.destination);
    env.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    const stopAt = now + Math.max(0.55, durationSec * 1.5);
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  private scheduleNext() {
    if (!this.running) return;
    const melody = MELODIES[this.currentMelody];
    const step = melody.steps[this.stepIndex % melody.steps.length];
    const beatMs = (60 / (melody.tempoBpm * Math.max(0.5, this.speed))) * 1000;
    const durMs = Math.max(120, step.beats * beatMs);

    if (step.midi !== null) {
      this.playChime(step.midi, durMs / 1000);
    }

    this.stepIndex = (this.stepIndex + 1) % melody.steps.length;
    this.timerId = window.setTimeout(() => this.scheduleNext(), durMs);
  }

  public start(melodyId: 'jingle' | 'silent' | 'wish', currentTimeSec: number) {
    this.ensureContext();
    if (this.currentMelody !== melodyId) {
      this.currentMelody = melodyId;
      this.stepIndex = 0;
    } else if (currentTimeSec <= 0.2) {
      this.stepIndex = 0;
    }
    this.stop();
    this.running = true;
    this.scheduleNext();
  }

  public stop() {
    this.running = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setVolume(volume: number, muted: boolean) {
    this.volume = volume;
    this.muted = muted;
  }

  public setSpeed(speed: number) {
    this.speed = speed;
  }
}

export const musicBox = new MusicBoxPlayer();
