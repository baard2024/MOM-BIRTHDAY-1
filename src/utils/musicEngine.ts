/**
 * Modular, zero-error audio engine for the birthday website.
 *
 * Priority:
 *  1. User-selected local MP3 file (if chosen via the music panel)
 *  2. Local ./music.mp3 placed inside /public/music.mp3 (only if served with audio Content-Type)
 *  3. Built-in tender Web Audio felt-piano & warm pad lullaby (100% offline, zero errors)
 *
 * Strictly starts only after a direct user gesture to comply with browser autoplay policies.
 */

export type MusicSourceKind = 'synth' | 'local-file' | 'custom-upload';

interface MusicStateListener {
  (state: { isPlaying: boolean; volume: number; source: MusicSourceKind; fileName?: string }): void;
}

const MELODY_NOTES: ReadonlyArray<{ freq: number; beat: number; dur: number; vel: number }> = [
  // Tender waltz phrase in F Major (gentle, emotional, warm)
  { freq: 349.23, beat: 0, dur: 1.9, vel: 0.24 },   // F4
  { freq: 440.0, beat: 1, dur: 1.5, vel: 0.22 },    // A4
  { freq: 523.25, beat: 2, dur: 2.2, vel: 0.28 },   // C5
  { freq: 587.33, beat: 4, dur: 1.8, vel: 0.24 },   // D5
  { freq: 523.25, beat: 5, dur: 2.6, vel: 0.26 },   // C5

  { freq: 466.16, beat: 8, dur: 1.9, vel: 0.23 },   // Bb4
  { freq: 440.0, beat: 9, dur: 1.6, vel: 0.22 },    // A4
  { freq: 392.0, beat: 10, dur: 2.3, vel: 0.25 },   // G4
  { freq: 349.23, beat: 12, dur: 2.9, vel: 0.26 },  // F4

  { freq: 440.0, beat: 16, dur: 1.7, vel: 0.24 },   // A4
  { freq: 523.25, beat: 17, dur: 1.6, vel: 0.26 },  // C5
  { freq: 659.25, beat: 18, dur: 2.4, vel: 0.28 },  // E5
  { freq: 698.46, beat: 20, dur: 2.8, vel: 0.30 },  // F5

  { freq: 587.33, beat: 24, dur: 1.7, vel: 0.25 },  // D5
  { freq: 523.25, beat: 25, dur: 1.7, vel: 0.23 },  // C5
  { freq: 440.0, beat: 26, dur: 2.2, vel: 0.24 },   // A4
  { freq: 392.0, beat: 28, dur: 3.1, vel: 0.22 },   // G4
];

const CHORDS: ReadonlyArray<{ notes: ReadonlyArray<number>; beat: number; dur: number }> = [
  { notes: [174.61, 220.0, 261.63], beat: 0, dur: 7.4 },  // Fmaj
  { notes: [146.83, 174.61, 220.0], beat: 8, dur: 7.4 },  // Dm
  { notes: [116.54, 174.61, 220.0], beat: 16, dur: 7.4 }, // Bbmaj7
  { notes: [130.81, 196.0, 261.63], beat: 24, dur: 7.4 }, // C
];

class BirthdayMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private synthTimer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private probedLocalMp3 = false;
  private localMp3Url: string | null = null;

  private isPlaying = false;
  private volume = 0.6;
  private source: MusicSourceKind = 'synth';
  private fileName: string | undefined = undefined;
  private listeners = new Set<MusicStateListener>();

  subscribe(listener: MusicStateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      volume: this.volume,
      source: this.source,
      fileName: this.fileName,
    };
  }

  private emit() {
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.52;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private async probeLocalMp3(): Promise<string | null> {
    if (this.probedLocalMp3) return this.localMp3Url;
    this.probedLocalMp3 = true;

    // Never issue fetch() on file:/// (Chrome blocks fetch over file:// via CORS)
    if (typeof window === 'undefined' || window.location.protocol === 'file:') {
      this.localMp3Url = null;
      return null;
    }

    const candidates = ['./assets/music.mp3', './music.mp3'];
    for (const url of candidates) {
      try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('audio')) {
          this.localMp3Url = url;
          return url;
        }
      } catch {
        // Missing local MP3 or offline: try next candidate or fall back to synth
      }
    }

    this.localMp3Url = null;
    return null;
  }

  private playFeltPianoNote(ctx: AudioContext, freq: number, startTime: number, dur: number, vel: number) {
    if (!this.masterGain) return;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.16, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, startTime);
    filter.frequency.exponentialRampToValueAtTime(520, startTime + dur);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vel, startTime + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + dur + 0.08);
    harmonic.stop(startTime + dur + 0.08);
  }

  private playWarmPadChord(ctx: AudioContext, notes: ReadonlyArray<number>, startTime: number, dur: number) {
    if (!this.masterGain) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.085, startTime + 1.2);
    env.gain.setValueAtTime(0.075, startTime + Math.max(1.4, dur - 1.6));
    env.gain.exponentialRampToValueAtTime(0.0006, startTime + dur);

    filter.connect(env);
    env.connect(this.masterGain);

    for (const freq of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.1);
    }
  }

  private startSynthLoop() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopSynthLoop();
    const beatSec = 0.68;
    const cycleBeats = 32;
    const cycleMs = cycleBeats * beatSec * 1000;

    const schedulePhrase = () => {
      if (!this.isPlaying || this.source !== 'synth') return;
      const now = ctx.currentTime + 0.06;
      for (const ch of CHORDS) {
        this.playWarmPadChord(ctx, ch.notes, now + ch.beat * beatSec, ch.dur * beatSec);
      }
      for (const n of MELODY_NOTES) {
        this.playFeltPianoNote(ctx, n.freq, now + n.beat * beatSec, n.dur * beatSec, n.vel);
      }
    };

    schedulePhrase();
    this.synthTimer = window.setInterval(schedulePhrase, cycleMs);
  }

  private stopSynthLoop() {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  private async ensureAudioElement(url: string): Promise<boolean> {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
    }
    this.audioEl.src = url;
    this.audioEl.volume = this.volume;
    try {
      await this.audioEl.play();
      return true;
    } catch {
      return false;
    }
  }

  async play(): Promise<void> {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.emit();

    if (this.source === 'custom-upload' && this.customObjectUrl) {
      this.stopSynthLoop();
      const ok = await this.ensureAudioElement(this.customObjectUrl);
      if (ok) return;
      // Fallback cleanly to synth if playback fails
      this.source = 'synth';
      this.fileName = undefined;
      this.emit();
    }

    if (this.source !== 'custom-upload') {
      const localUrl = await this.probeLocalMp3();
      if (!this.isPlaying) return;
      if (localUrl) {
        this.source = 'local-file';
        this.fileName = 'music.mp3';
        this.stopSynthLoop();
        const ok = await this.ensureAudioElement(localUrl);
        if (ok) {
          this.emit();
          return;
        }
        this.source = 'synth';
        this.fileName = undefined;
      }
    }

    this.emit();
    this.startSynthLoop();
  }

  pause(): void {
    this.isPlaying = false;
    this.stopSynthLoop();
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.emit();
  }

  async toggle(): Promise<void> {
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  setVolume(nextVolume: number): void {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    this.volume = clamped;
    if (this.audioEl) {
      this.audioEl.volume = clamped;
    }
    if (this.masterGain && this.ctx) {
      const target = clamped * 0.52;
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
    this.emit();
  }

  async loadCustomFile(file: File): Promise<void> {
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
    }
    this.customObjectUrl = URL.createObjectURL(file);
    this.source = 'custom-upload';
    this.fileName = file.name;
    this.stopSynthLoop();
    this.isPlaying = true;
    const ok = await this.ensureAudioElement(this.customObjectUrl);
    if (!ok) {
      this.source = 'synth';
      this.fileName = undefined;
      this.startSynthLoop();
    }
    this.emit();
  }

  switchToDefaultSynth(): void {
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.source = 'synth';
    this.fileName = undefined;
    if (this.isPlaying) {
      this.startSynthLoop();
    }
    this.emit();
  }

  /** Soft gentle chimes synchronized with each gift tap */
  playStageChime(stage: 1 | 2 | 3): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + 0.01;
    if (stage === 1) {
      this.playFeltPianoNote(ctx, 523.25, now, 1.1, 0.2);
      this.playFeltPianoNote(ctx, 659.25, now + 0.09, 1.2, 0.16);
    } else if (stage === 2) {
      this.playFeltPianoNote(ctx, 587.33, now, 1.2, 0.2);
      this.playFeltPianoNote(ctx, 783.99, now + 0.09, 1.35, 0.2);
      this.playFeltPianoNote(ctx, 880.0, now + 0.18, 1.5, 0.18);
    } else {
      // Emotional blooming Fmaj9 arpeggio for the big reveal
      const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        this.playFeltPianoNote(ctx, f, now + idx * 0.095, 2.8, 0.22 - idx * 0.018);
      });
    }
  }

  /** Soft gentle wish chime played after candles extinguish (only if music is active) */
  playWishChime(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.02;
    this.playFeltPianoNote(ctx, 523.25, now, 1.8, 0.16);
    this.playFeltPianoNote(ctx, 659.25, now + 0.14, 1.9, 0.17);
    this.playFeltPianoNote(ctx, 783.99, now + 0.28, 2.3, 0.15);
  }
}

export const musicEngine = new BirthdayMusicEngine();
