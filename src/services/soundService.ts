import { Platform } from 'react-native';

class SoundService {
  private enabled: boolean = true;
  private audioCtx: any = null;

  constructor() {
    this.initWebAudio();
  }

  private initWebAudio() {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
        }
      } catch {
        // Ignore if not supported
      }
    }
  }

  private resumeWebContext() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public playTap() {
    if (!this.enabled) return;
    if (Platform.OS === 'web' && this.audioCtx) {
      try {
        this.resumeWebContext();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const now = this.audioCtx.currentTime;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.04);
      } catch {
        // Silent catch
      }
    }
  }

  public playCorrectWord() {
    if (!this.enabled) return;
    if (Platform.OS === 'web' && this.audioCtx) {
      try {
        this.resumeWebContext();
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        const now = this.audioCtx.currentTime;

        notes.forEach((freq, idx) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          const noteTime = now + idx * 0.07;

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, noteTime);

          gain.gain.setValueAtTime(0.12, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.18);

          osc.connect(gain);
          gain.connect(this.audioCtx.destination);

          osc.start(noteTime);
          osc.stop(noteTime + 0.18);
        });
      } catch {
        // Silent catch
      }
    }
  }

  public playError() {
    if (!this.enabled) return;
    if (Platform.OS === 'web' && this.audioCtx) {
      try {
        this.resumeWebContext();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const now = this.audioCtx.currentTime;

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.12);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
      } catch {
        // Silent catch
      }
    }
  }

  public playHint() {
    if (!this.enabled) return;
    if (Platform.OS === 'web' && this.audioCtx) {
      try {
        this.resumeWebContext();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const now = this.audioCtx.currentTime;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.2);
      } catch {
        // Silent catch
      }
    }
  }

  public playLevelVictory() {
    if (!this.enabled) return;
    if (Platform.OS === 'web' && this.audioCtx) {
      try {
        this.resumeWebContext();
        // Fanfare: C5 -> G5 -> C6 -> E6 -> G6 (Arpeggiated triumph)
        const notes = [
          { f: 523.25, d: 0.12 },
          { f: 659.25, d: 0.12 },
          { f: 783.99, d: 0.12 },
          { f: 1046.5, d: 0.2 },
          { f: 1318.51, d: 0.4 },
        ];
        const now = this.audioCtx.currentTime;
        let cumulativeTime = now;

        notes.forEach((note) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(note.f, cumulativeTime);

          gain.gain.setValueAtTime(0.15, cumulativeTime);
          gain.gain.exponentialRampToValueAtTime(0.001, cumulativeTime + note.d);

          osc.connect(gain);
          gain.connect(this.audioCtx.destination);

          osc.start(cumulativeTime);
          osc.stop(cumulativeTime + note.d);

          cumulativeTime += note.d * 0.75;
        });
      } catch {
        // Silent catch
      }
    }
  }

  public playCoin() {
    if (!this.enabled) return;
    if (Platform.OS === 'web' && this.audioCtx) {
      try {
        this.resumeWebContext();
        const now = this.audioCtx.currentTime;
        const notes = [987.77, 1318.51]; // B5, E6

        notes.forEach((freq, idx) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          const noteTime = now + idx * 0.08;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, noteTime);

          gain.gain.setValueAtTime(0.12, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.15);

          osc.connect(gain);
          gain.connect(this.audioCtx.destination);

          osc.start(noteTime);
          osc.stop(noteTime + 0.15);
        });
      } catch {
        // Silent catch
      }
    }
  }
}

export const soundService = new SoundService();
