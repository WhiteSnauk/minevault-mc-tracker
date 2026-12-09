export interface ChordStep {
  pad: number[];
  bass: number;
  melody: Array<number | null>;
}

export interface AmbientTrack {
  id: string;
  title: string;
  artist: string;
  notes: number[];
  tempoMs: number;
  progression: ChordStep[];
}

// Note frequencies (Hz) for warm Minecraft-inspired felt piano & pad voicings
const N = {
  A2: 110.0,
  B2: 123.47,
  Cs3: 138.59,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  Gs3: 207.65,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Ds4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0
};

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: "calm_night",
    title: "Calm Night",
    artist: "Felt Piano · D Major",
    notes: [N.D4, N.Fs4, N.A4, N.Cs5],
    tempoMs: 1150,
    progression: [
      // Dmaj7
      { pad: [N.D3, N.Fs3, N.A3, N.Cs4], bass: N.D3 / 2, melody: [N.Fs4, N.A4, N.D5, null] },
      // Bm7
      { pad: [N.B2, N.D3, N.Fs3, N.A3], bass: N.B2, melody: [N.Cs5, N.B4, null, N.A4] },
      // F#m7
      { pad: [N.Fs3, N.A3, N.Cs4, N.E4], bass: N.Fs3 / 2, melody: [N.A4, N.Fs4, N.E4, null] },
      // A6
      { pad: [N.A2, N.E3, N.Cs4, N.Fs4], bass: N.A2, melody: [N.E4, N.Fs4, N.A4, null] }
    ]
  },
  {
    id: "cherry_rain",
    title: "Cherry Blossom",
    artist: "Dreamy Keys · C Major",
    notes: [N.C4, N.E4, N.G4, N.B4],
    tempoMs: 1020,
    progression: [
      // Cmaj9
      { pad: [N.C4 / 2, N.G3, N.B3, N.D4], bass: N.C4 / 2, melody: [N.E4, N.G4, N.B4, N.D5] },
      // Am9
      { pad: [N.A2, N.E3, N.B3, N.C4], bass: N.A2, melody: [N.C5, N.B4, null, N.G4] },
      // Fmaj7
      { pad: [N.F4 / 2, N.C4 / 2, N.E3, N.A3], bass: N.F4 / 2, melody: [N.A4, N.G4, N.E4, null] },
      // G6
      { pad: [N.G3, N.B3, N.D4, N.E4], bass: N.G3 / 2, melody: [N.D4, N.E4, N.G4, null] }
    ]
  },
  {
    id: "obsidian_echo",
    title: "Obsidian Echo",
    artist: "Deep Cave · C# Minor",
    notes: [N.Cs4, N.E4, N.Gs4, N.B4],
    tempoMs: 1480,
    progression: [
      // C#m7
      { pad: [N.Cs3, N.Gs3, N.B3, N.E4], bass: N.Cs3 / 2, melody: [N.Gs4, null, N.E4, null] },
      // Aadd9
      { pad: [N.A2, N.E3, N.B3, N.Cs4], bass: N.A2, melody: [N.Cs5, N.B4, null, null] },
      // F#m9
      { pad: [N.Fs3, N.Cs4, N.E4, N.Gs4], bass: N.Fs3 / 2, melody: [N.E4, N.Fs4, null, N.Cs4] },
      // G#sus4
      { pad: [N.Gs3, N.Cs4, N.Ds4, N.Gs4], bass: N.Gs3 / 2, melody: [N.B3, N.E4, null, null] }
    ]
  },
  {
    id: "dawn_overworld",
    title: "Overworld Dawn",
    artist: "Nostalgic Strings · G Major",
    notes: [N.G4, N.B4, N.D5, N.Fs5],
    tempoMs: 1080,
    progression: [
      // Gmaj7
      { pad: [N.G3, N.B3, N.D4, N.Fs4], bass: N.G3 / 2, melody: [N.B4, N.D5, N.Fs5, null] },
      // Em9
      { pad: [N.E3, N.B3, N.Fs4, N.G4], bass: N.E3 / 2, melody: [N.E5, N.D5, N.B4, null] },
      // Cmaj9
      { pad: [N.C4 / 2, N.G3, N.B3, N.D4], bass: N.C4 / 2, melody: [N.G4, N.A4, N.B4, null] },
      // D6
      { pad: [N.D3, N.A3, N.B3, N.Fs4], bass: N.D3, melody: [N.A4, N.Fs4, N.D4, null] }
    ]
  }
];

function createHallReverbBuffer(ctx: AudioContext, durationSec = 3.2, decay = 2.4): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      // Exponential tail with gentle one-pole lowpass damping for warm wooden/stone hall acoustic
      const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (sampleRate * 0.03)));
      const white = Math.random() * 2 - 1;
      lp = lp * 0.72 + white * 0.28;
      channelData[i] = lp * env;
    }
  }
  return buffer;
}

class AmbientAudioPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private volume = 0.6;
  private activeNodes: Set<AudioScheduledSourceNode> = new Set();

  private ensureCtx() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.38;

      // Master compressor prevents any peaks when lush chords overlap in reverb
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;

      // Global warm tone filter removes any brittle digital edge
      const masterTone = this.ctx.createBiquadFilter();
      masterTone.type = "lowpass";
      masterTone.frequency.value = 2600;
      masterTone.Q.value = 0.5;

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.52;

      this.wetBus = this.ctx.createGain();
      this.wetBus.gain.value = 0.62;

      const convolver = this.ctx.createConvolver();
      convolver.buffer = createHallReverbBuffer(this.ctx, 3.3, 2.5);

      this.dryBus.connect(masterTone);
      this.wetBus.connect(convolver);
      convolver.connect(masterTone);

      masterTone.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.38, this.ctx.currentTime, 0.08);
    }
  }

  private trackSource(node: AudioScheduledSourceNode) {
    this.activeNodes.add(node);
    node.onended = () => {
      this.activeNodes.delete(node);
    };
  }

  private playFeltPiano(freq: number, startTime: number, durationSec: number, velocity = 0.28) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(1800, freq * 4.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), startTime + durationSec * 0.85);
    filter.Q.value = 0.7;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    // Soft felt hammer onset (~35ms) — zero percussive knock!
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.038);
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, startTime + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    // Dual warm detuned oscillators + gentle octave shimmer
    const oscMain = this.ctx.createOscillator();
    oscMain.type = "sine";
    oscMain.frequency.setValueAtTime(freq, startTime);

    const oscWarm = this.ctx.createOscillator();
    oscWarm.type = "triangle";
    oscWarm.frequency.setValueAtTime(freq * 1.0018, startTime);

    const warmGain = this.ctx.createGain();
    warmGain.gain.value = 0.22;

    oscMain.connect(filter);
    oscWarm.connect(warmGain);
    warmGain.connect(filter);

    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.wetBus);

    this.trackSource(oscMain);
    this.trackSource(oscWarm);

    oscMain.start(startTime);
    oscWarm.start(startTime);
    oscMain.stop(startTime + durationSec + 0.1);
    oscWarm.stop(startTime + durationSec + 0.1);
  }

  private playWarmPad(chordFreqs: number[], bassFreq: number, startTime: number, durationSec: number) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;

    // Slow atmospheric pad swell
    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(520, startTime);
    padFilter.frequency.linearRampToValueAtTime(860, startTime + durationSec * 0.45);
    padFilter.frequency.linearRampToValueAtTime(460, startTime + durationSec);

    const padEnv = this.ctx.createGain();
    padEnv.gain.setValueAtTime(0.0001, startTime);
    padEnv.gain.linearRampToValueAtTime(0.065, startTime + durationSec * 0.35);
    padEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.4);

    padFilter.connect(padEnv);
    padEnv.connect(this.dryBus);
    padEnv.connect(this.wetBus);

    for (const f of chordFreqs) {
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, startTime);
      osc.detune.value = (Math.random() - 0.5) * 8;
      osc.connect(padFilter);
      this.trackSource(osc);
      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.5);
    }

    // Deep sub-bass anchor
    const bassOsc = this.ctx.createOscillator();
    const bassEnv = this.ctx.createGain();
    bassOsc.type = "sine";
    bassOsc.frequency.setValueAtTime(bassFreq, startTime);
    bassEnv.gain.setValueAtTime(0.0001, startTime);
    bassEnv.gain.linearRampToValueAtTime(0.16, startTime + 0.35);
    bassEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.25);

    bassOsc.connect(bassEnv);
    bassEnv.connect(this.dryBus);
    this.trackSource(bassOsc);
    bassOsc.start(startTime);
    bassOsc.stop(startTime + durationSec + 0.35);
  }

  start(track: AmbientTrack) {
    this.stop();
    this.ensureCtx();
    if (!this.ctx || !this.masterGain) return;

    this.masterGain.gain.setTargetAtTime(this.volume * 0.38, this.ctx.currentTime, 0.08);
    this.step = 0;

    const totalSteps = track.progression.length * 4;
    const stepSec = track.tempoMs / 1000;

    const tick = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + 0.03;
      const barIdx = Math.floor((this.step % totalSteps) / 4);
      const beatIdx = this.step % 4;
      const chord = track.progression[barIdx];

      // Trigger sustained pad chord & root bass on beat 0 of every 4-beat bar
      if (beatIdx === 0) {
        this.playWarmPad(chord.pad, chord.bass, now, stepSec * 4.2);
      }

      // Trigger sparse expressive felt-piano note (with natural rests)
      const melodyFreq = chord.melody[beatIdx];
      if (melodyFreq !== null) {
        const humanOffset = Math.random() * 0.025;
        const humanVel = 0.24 + Math.random() * 0.07;
        this.playFeltPiano(melodyFreq, now + humanOffset, stepSec * 3.1, humanVel);
      } else if (beatIdx === 2 || beatIdx === 3) {
        // Occasional gentle inner-harmony piano resonance on rest beats
        const innerFreq = chord.pad[(barIdx + beatIdx) % chord.pad.length] * 2;
        this.playFeltPiano(innerFreq, now + 0.04, stepSec * 2.4, 0.11);
      }

      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, track.tempoMs);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      for (const node of this.activeNodes) {
        try {
          node.stop(now + 0.12);
        } catch {
          // Ignore already stopped sources
        }
      }
    }
    this.activeNodes.clear();
  }
}

export const ambientAudio = new AmbientAudioPlayer();
