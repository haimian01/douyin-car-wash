/**
 * Procedural Web Audio Engine combining:
 *  1. Complete 8-Step ASMR Car Detailing Sound Effects
 *  2. Original Copyright-Free Luxury Neo-Soul / Chill R&B BGM Groove (84 BPM swung Rhodes,
 *     deep 808 sub-bass, rimshot/finger-snap pocket, soft hi-hats, dreamy pentatonic plucks & tape delay)
 *     with automatic subtle ducking while actively washing!
 */

const MIDI_TO_HZ = (m) => 440 * Math.pow(2, (m - 69) / 12);

// 8-Bar Luxury Neo-Soul / R&B Progression in D♭ Major / B♭ Minor (E♭m9 -> A♭13 -> D♭maj9 -> B♭m9 -> G♭maj9 -> Fm9 -> B♭m11 -> E♭9/A♭13sus)
const RNB_PROGRESSION = [
  { bass: 39, altBass: 51, chord: [54, 58, 61, 65, 68], pluck: [73, 75, 77] }, // E♭m9
  { bass: 44, altBass: 44, chord: [54, 58, 60, 65, 63], pluck: [75, 73, 70] }, // A♭13
  { bass: 37, altBass: 49, chord: [53, 56, 60, 63, 68], pluck: [77, 80, 75] }, // D♭maj9
  { bass: 46, altBass: 44, chord: [53, 56, 60, 61, 65], pluck: [73, 70, 68] }, // B♭m9 -> pickup
  { bass: 42, altBass: 42, chord: [53, 56, 58, 61, 65], pluck: [77, 75, 73] }, // G♭maj9
  { bass: 41, altBass: 41, chord: [51, 55, 56, 60, 63], pluck: [75, 72, 70] }, // Fm9
  { bass: 46, altBass: 46, chord: [53, 56, 58, 63, 65], pluck: [73, 75, 77] }, // B♭m11
  { bass: 39, altBass: 44, chord: [55, 58, 61, 65, 68], chord2: [54, 58, 61, 65, 68], pluck: [80, 77, 75] }, // E♭9 -> A♭13sus4
];

export class AsmrAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmEnabled = true;
    this.unlocked = false;

    this.masterGain = null;
    this.washGain = null;
    this.motorGain = null;
    this.motorOsc = null;
    this.motorFilter = null;
    this.filterA = null;
    this.filterB = null;
    this.lastBubblePop = 0;

    // R&B BGM Studio Bus & Sequencer state
    this.bgmMasterGain = null;
    this.bgmDuckGain = null;
    this.bgmToneFilter = null;
    this.bgmDelay = null;
    this.bgmDelaySend = null;
    this.noiseBuffer = null;
    this.bgmTimer = null;
    this.bgmNextStepTime = 0;
    this.bgmStep = 0;
    this.bgmBar = 0;
    this.bgmBpm = 84;
    this.bgmRunning = false;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      if (this.bgmEnabled && !this.bgmRunning) this._startBgmLoop();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.76;
      this.masterGain.connect(this.ctx.destination);

      // Shared pink/white noise buffer for ASMR water/foam/towel AND R&B hi-hats/snaps!
      const sr = this.ctx.sampleRate;
      const len = sr * 3;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.19) * 1.45));
      }
      this.noiseBuffer = buf;

      // 1. ASMR Continuous Wash Bus
      const noiseSrc = this.ctx.createBufferSource();
      noiseSrc.buffer = buf;
      noiseSrc.loop = true;

      this.filterA = this.ctx.createBiquadFilter();
      this.filterA.type = 'bandpass';
      this.filterA.frequency.value = 1900;
      this.filterA.Q.value = 0.7;

      this.filterB = this.ctx.createBiquadFilter();
      this.filterB.type = 'highshelf';
      this.filterB.frequency.value = 3400;
      this.filterB.gain.value = 3;

      this.washGain = this.ctx.createGain();
      this.washGain.gain.value = 0.0;

      noiseSrc.connect(this.filterA);
      this.filterA.connect(this.filterB);
      this.filterB.connect(this.washGain);
      this.washGain.connect(this.masterGain);
      noiseSrc.start();

      // 2. Electric Motor Bus (DA Rotary Polisher Step 6 & Shop-Vac Step 8)
      this.motorOsc = this.ctx.createOscillator();
      this.motorOsc.type = 'sawtooth';
      this.motorOsc.frequency.value = 160;
      this.motorFilter = this.ctx.createBiquadFilter();
      this.motorFilter.type = 'lowpass';
      this.motorFilter.frequency.value = 340;
      this.motorGain = this.ctx.createGain();
      this.motorGain.gain.value = 0.0;

      this.motorOsc.connect(this.motorFilter);
      this.motorFilter.connect(this.motorGain);
      this.motorGain.connect(this.masterGain);
      this.motorOsc.start();

      // 3. Luxury Neo-Soul / R&B BGM Bus + Warm Tape Echo Delay Send
      this.bgmToneFilter = this.ctx.createBiquadFilter();
      this.bgmToneFilter.type = 'lowpass';
      this.bgmToneFilter.frequency.value = 6200;

      this.bgmDuckGain = this.ctx.createGain();
      this.bgmDuckGain.gain.value = 1.0;

      this.bgmMasterGain = this.ctx.createGain();
      this.bgmMasterGain.gain.value = this.bgmEnabled ? 0.44 : 0.0;

      this.bgmToneFilter.connect(this.bgmDuckGain);
      this.bgmDuckGain.connect(this.bgmMasterGain);
      this.bgmMasterGain.connect(this.masterGain);

      // Dotted-8th stereo-warm tape delay (84 BPM -> dotted-8th = 0.5357s)
      this.bgmDelay = this.ctx.createDelay(1.0);
      this.bgmDelay.delayTime.value = (60 / this.bgmBpm) * 0.75;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1650;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.28;
      this.bgmDelaySend = this.ctx.createGain();
      this.bgmDelaySend.gain.value = 0.34;

      this.bgmDelaySend.connect(this.bgmDelay);
      this.bgmDelay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.bgmDelay);
      delayFilter.connect(this.bgmToneFilter);

      // Keep scheduler clean if player leaves and returns to browser tab
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.bgmRunning) return;
        if (!document.hidden) {
          this.bgmNextStepTime = this.ctx.currentTime + 0.08;
        }
      });

      this.unlocked = true;
      if (this.bgmEnabled) this._startBgmLoop();
    } catch {
      // Ignore audio block
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.76, this.ctx.currentTime, 0.04);
    }
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = enabled;
    if (!this.unlocked || !this.ctx || !this.bgmMasterGain) return;
    const now = this.ctx.currentTime;
    this.bgmMasterGain.gain.setTargetAtTime(enabled ? 0.44 : 0.0, now, 0.12);
    if (enabled && !this.bgmRunning) {
      this._startBgmLoop();
    }
  }

  // ==================== NEO-SOUL / CHILL R&B SEQUENCER (84 BPM) ====================

  _startBgmLoop() {
    if (!this.ctx || this.bgmRunning) return;
    this.bgmRunning = true;
    this.bgmStep = 0;
    this.bgmBar = 0;
    this.bgmNextStepTime = this.ctx.currentTime + 0.08;

    const stepDur = 60 / this.bgmBpm / 4; // 16th-note duration (~0.1785s)
    const swingOffset = stepDur * 0.15;   // Laid-back ~57.5% R&B pocket swing

    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.bgmEnabled || this.muted) {
        if (this.ctx) this.bgmNextStepTime = this.ctx.currentTime + 0.08;
        return;
      }
      const lookahead = 0.14;
      while (this.bgmNextStepTime < this.ctx.currentTime + lookahead) {
        const swungTime = this.bgmNextStepTime + (this.bgmStep % 2 === 1 ? swingOffset : 0);
        this._scheduleRnbStep(this.bgmBar, this.bgmStep, swungTime, stepDur);
        this.bgmNextStepTime += stepDur;
        this.bgmStep++;
        if (this.bgmStep >= 16) {
          this.bgmStep = 0;
          this.bgmBar = (this.bgmBar + 1) % RNB_PROGRESSION.length;
        }
      }
    }, 32);
  }

  _scheduleRnbStep(bar, step, time, stepDur) {
    const prog = RNB_PROGRESSION[bar];
    const barDur = stepDur * 16;

    // 1. Lush Rolled Fender Rhodes Neo-Soul Chords
    if (step === 0) {
      this._playRhodesChord(prog.chord, time, barDur * 0.92, 0.19);
    } else if (step === 8 && prog.chord2) {
      // Bar 8 turnaround chord shift (E♭9 -> A♭13sus4)
      this._playRhodesChord(prog.chord2, time, stepDur * 7.8, 0.17);
    } else if ((bar % 2 === 0 && step === 6) || (bar % 2 === 1 && step === 11)) {
      // Soft syncopated Neo-Soul chord ghost comp
      this._playRhodesChord(prog.chord.slice(1, 4), time, stepDur * 3.4, 0.085);
    }

    // 2. Deep Buttery 808 / Moog R&B Sub-Bass
    if (step === 0) {
      this._playRnbBass(prog.bass, time, stepDur * 6.4, 0.34);
    } else if (step === 7) {
      this._playRnbBass(prog.bass, time, stepDur * 2.8, 0.25);
    } else if (step === 10) {
      const note = prog.chord2 ? prog.altBass : prog.bass;
      this._playRnbBass(note, time, stepDur * 4.2, 0.28);
    } else if (step === 14 && bar % 2 === 1) {
      // Tasteful R&B octave / fifth turnaround pickup
      this._playRnbBass(prog.altBass + (bar === 3 ? 0 : 7), time, stepDur * 1.9, 0.20);
    }

    // 3. Pillowy R&B Kick Drum (deep pocket syncopation)
    if (step === 0 || step === 7 || step === 10 || (bar % 2 === 1 && step === 14)) {
      const vel = step === 0 ? 0.50 : step === 14 ? 0.26 : 0.38;
      this._playRnbKick(time, vel);
    }

    // 4. Crisp Layered Rimshot + Stereo Finger Snap on Beats 2 & 4
    if (step === 4 || step === 12) {
      this._playRnbRimSnap(time, step === 12 ? 0.26 : 0.22);
    }

    // 5. Swung Velvet Hi-Hats & Soft Ghost Shakers
    if (step % 2 === 0) {
      const accent = step === 0 || step === 8 ? 0.11 : step === 4 || step === 12 ? 0.095 : 0.065;
      this._playRnbHiHat(time, accent, 0.042);
    } else if (step === 3 || step === 9 || step === 15) {
      // Swung 16th ghost hat ticks
      this._playRnbHiHat(time, 0.042, 0.028);
    }

    // 6. Silky Pentatonic R&B Guitar/Bell Sparkle Fills (into warm dotted-8th echo!)
    if (prog.pluck && bar % 2 === 1) {
      if (step === 6) this._playRnbPluck(prog.pluck[0], time, 0.11);
      else if (step === 11) this._playRnbPluck(prog.pluck[1], time, 0.10);
      else if (step === 14) this._playRnbPluck(prog.pluck[2], time, 0.12);
    } else if (prog.pluck && bar % 2 === 0 && step === 13) {
      this._playRnbPluck(prog.pluck[0], time, 0.085);
    }
  }

  _playRhodesChord(midiNotes, startTime, duration, volume) {
    const ctx = this.ctx;
    midiNotes.forEach((midi, idx) => {
      const t = startTime + idx * 0.016; // Human rolled-chord strum
      const freq = MIDI_TO_HZ(midi);
      const noteGain = volume / Math.sqrt(midiNotes.length);

      // Warm sine body + subtle electric-piano bell tine overtone (3x harmonic quick decay)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.setValueAtTime((idx - 2) * 3.5, t); // Lush subtle analog chorus spread

      const tine = ctx.createOscillator();
      tine.type = 'triangle';
      tine.frequency.setValueAtTime(freq * 2.0, t);

      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(0.0001, t);
      tineGain.gain.linearRampToValueAtTime(noteGain * 0.24, t + 0.012);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(noteGain, t + 0.024);
      env.gain.exponentialRampToValueAtTime(noteGain * 0.42, t + duration * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1950, t);
      lp.frequency.exponentialRampToValueAtTime(760, t + duration * 0.85);

      osc.connect(env);
      tine.connect(tineGain);
      tineGain.connect(lp);
      env.connect(lp);
      lp.connect(this.bgmToneFilter);
      lp.connect(this.bgmDelaySend);

      osc.start(t);
      tine.start(t);
      osc.stop(t + duration + 0.04);
      tine.stop(t + 0.26);
    });
  }

  _playRnbBass(midi, time, duration, volume) {
    const ctx = this.ctx;
    const freq = MIDI_TO_HZ(midi);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.018);
    env.gain.exponentialRampToValueAtTime(volume * 0.65, time + duration * 0.5);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const subMix = ctx.createGain();
    subMix.gain.value = 0.25;

    osc.connect(lp);
    sub.connect(subMix);
    subMix.connect(lp);
    lp.connect(env);
    env.connect(this.bgmToneFilter);

    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.03);
    sub.stop(time + duration + 0.03);
  }

  _playRnbKick(time, volume) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(124, time);
    osc.frequency.exponentialRampToValueAtTime(43, time + 0.075);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(env);
    env.connect(this.bgmToneFilter);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  _playRnbRimSnap(time, volume) {
    const ctx = this.ctx;
    // Layer 1: Warm wood rim knock
    const rim = ctx.createOscillator();
    rim.type = 'triangle';
    rim.frequency.setValueAtTime(440, time);
    rim.frequency.exponentialRampToValueAtTime(210, time + 0.025);
    const rimEnv = ctx.createGain();
    rimEnv.gain.setValueAtTime(volume * 0.65, time);
    rimEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.038);
    rim.connect(rimEnv);
    rimEnv.connect(this.bgmToneFilter);
    rim.start(time);
    rim.stop(time + 0.045);

    // Layer 2: Double-layered crisp R&B finger snap (two micro-staggered bursts 14ms apart!)
    if (!this.noiseBuffer) return;
    [0, 0.014].forEach((offset, i) => {
      const t = time + offset;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(i === 0 ? 1950 : 2650, t);
      bp.Q.value = 1.8;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(volume * (i === 0 ? 0.72 : 0.92), t + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

      src.connect(bp);
      bp.connect(env);
      env.connect(this.bgmToneFilter);
      env.connect(this.bgmDelaySend);
      src.start(t, Math.random() * 1.5, 0.09);
    });
  }

  _playRnbHiHat(time, volume, decay) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    src.connect(hp);
    hp.connect(env);
    env.connect(this.bgmToneFilter);
    src.start(time, Math.random() * 1.8, decay + 0.02);
  }

  _playRnbPluck(midi, time, volume) {
    const ctx = this.ctx;
    const freq = MIDI_TO_HZ(midi);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, time);
    lp.frequency.exponentialRampToValueAtTime(620, time + 0.36);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);

    osc.connect(lp);
    lp.connect(env);
    env.connect(this.bgmToneFilter);
    env.connect(this.bgmDelaySend);
    osc.start(time);
    osc.stop(time + 0.46);
  }

  // ==================== 8-STEP CAR DETAILING ASMR SYNTH ====================

  updateContinuous(isActive, stageIndex, pointerSpeed) {
    if (!this.unlocked || !this.ctx || !this.washGain) return;
    const now = this.ctx.currentTime;

    // Gentle auto-ducking of R&B BGM when spraying/polishing so ASMR textures remain crisp!
    if (this.bgmDuckGain) {
      const targetDuck = isActive ? 0.62 : 1.0;
      this.bgmDuckGain.gain.setTargetAtTime(targetDuck, now, isActive ? 0.14 : 0.42);
    }

    if (!isActive || this.muted) {
      this.washGain.gain.setTargetAtTime(0.0, now, 0.05);
      this.motorGain.gain.setTargetAtTime(0.0, now, 0.06);
      return;
    }

    const spd = Math.min(1.5, pointerSpeed);

    if (stageIndex === 0 || stageIndex === 3) {
      // 150-bar High-Pressure Water Jet
      this.filterA.type = 'bandpass';
      this.filterA.frequency.setTargetAtTime(2250 + spd * 800, now, 0.04);
      this.filterA.Q.setTargetAtTime(0.58, now, 0.05);
      this.filterB.gain.setTargetAtTime(6.0, now, 0.05);
      this.washGain.gain.setTargetAtTime(0.28 + spd * 0.08, now, 0.03);
      this.motorGain.gain.setTargetAtTime(0.0, now, 0.05);
    } else if (stageIndex === 1) {
      // Snow Foam Cannon
      this.filterA.type = 'bandpass';
      this.filterA.frequency.setTargetAtTime(1250 + spd * 420, now, 0.05);
      this.filterA.Q.setTargetAtTime(1.05, now, 0.05);
      this.filterB.gain.setTargetAtTime(2.0, now, 0.05);
      this.washGain.gain.setTargetAtTime(0.23 + spd * 0.07, now, 0.04);
      this.motorGain.gain.setTargetAtTime(0.0, now, 0.05);
      this._maybeBubblePop(now, 0.13);
    } else if (stageIndex === 2) {
      // Plush Chenille Wash Mitt Scrubbing Lather
      const moveGain = Math.min(0.24, 0.05 + spd * 0.22);
      this.filterA.type = 'lowpass';
      this.filterA.frequency.setTargetAtTime(720 + spd * 850, now, 0.04);
      this.filterA.Q.setTargetAtTime(1.4, now, 0.05);
      this.filterB.gain.setTargetAtTime(-3.5, now, 0.05);
      this.washGain.gain.setTargetAtTime(moveGain, now, 0.04);
      this.motorGain.gain.setTargetAtTime(0.0, now, 0.05);
      if (spd > 0.12) this._maybeBubblePop(now, 0.10);
    } else if (stageIndex === 4) {
      // Waffle Microfiber Towel Drying Glide
      const moveGain = Math.min(0.16, 0.02 + spd * 0.16);
      this.filterA.type = 'bandpass';
      this.filterA.frequency.setTargetAtTime(2500 + spd * 950, now, 0.04);
      this.filterA.Q.setTargetAtTime(1.6, now, 0.05);
      this.filterB.gain.setTargetAtTime(3.0, now, 0.05);
      this.washGain.gain.setTargetAtTime(moveGain, now, 0.04);
      this.motorGain.gain.setTargetAtTime(0.0, now, 0.05);
    } else if (stageIndex === 5) {
      // DA Rotary Machine Polisher (low purring rotary motor + soft pad friction!)
      this.filterA.type = 'bandpass';
      this.filterA.frequency.setTargetAtTime(1450 + spd * 600, now, 0.05);
      this.filterA.Q.setTargetAtTime(1.2, now, 0.05);
      this.washGain.gain.setTargetAtTime(0.09 + spd * 0.06, now, 0.04);

      this.motorOsc.frequency.setTargetAtTime(148 + spd * 24, now, 0.05);
      this.motorFilter.frequency.setTargetAtTime(320 + spd * 110, now, 0.05);
      this.motorGain.gain.setTargetAtTime(0.075, now, 0.05);
    } else if (stageIndex === 6) {
      // Tire Dressing Foam Applicator Sponge (soft damp rubber-gel glide!)
      const moveGain = Math.min(0.18, 0.025 + spd * 0.16);
      this.filterA.type = 'bandpass';
      this.filterA.frequency.setTargetAtTime(1150 + spd * 620, now, 0.04);
      this.filterA.Q.setTargetAtTime(1.85, now, 0.05);
      this.filterB.gain.setTargetAtTime(-1.5, now, 0.05);
      this.washGain.gain.setTargetAtTime(moveGain, now, 0.04);
      this.motorGain.gain.setTargetAtTime(0.0, now, 0.05);
    } else if (stageIndex === 7) {
      // Shop-Vac Interior Vacuum Cleaner (rushing suction tube hiss + turbine hum!)
      this.filterA.type = 'bandpass';
      this.filterA.frequency.setTargetAtTime(1050 + spd * 240, now, 0.05);
      this.filterA.Q.setTargetAtTime(0.95, now, 0.05);
      this.filterB.gain.setTargetAtTime(2.5, now, 0.05);
      this.washGain.gain.setTargetAtTime(0.22, now, 0.04);

      this.motorOsc.frequency.setTargetAtTime(215 + spd * 18, now, 0.05);
      this.motorFilter.frequency.setTargetAtTime(480, now, 0.05);
      this.motorGain.gain.setTargetAtTime(0.06, now, 0.05);
    }
  }

  /**
   * Crisp satisfying ASMR "tick-clack" sound when sand/crumbs get sucked into the vacuum nozzle!
   */
  playDebrisSuctionTick(count = 1) {
    if (!this.unlocked || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const n = Math.min(3, count);
    for (let i = 0; i < n; i++) {
      const t = now + i * 0.032;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const f = 920 + Math.random() * 980;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.025);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.034);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.038);
    }
  }

  _maybeBubblePop(now, interval) {
    if (now - this.lastBubblePop < interval) return;
    this.lastBubblePop = now + Math.random() * 0.09;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const baseFreq = 540 + Math.random() * 680;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 0.042);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.042, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.052);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.058);
  }

  playStageComplete(isFinal = false) {
    if (!this.unlocked || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Harmonized in D♭ Major / B♭ Minor to blend silkily with the R&B BGM!
    const notes = isFinal
      ? [554.37, 698.46, 830.61, 1046.5, 1244.51, 1661.22] // D♭maj9 arpeggio!
      : [554.37, 698.46, 830.61, 1108.73];                  // D♭ major triad + octave

    notes.forEach((freq, i) => {
      const t = now + i * (isFinal ? 0.085 : 0.065);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(isFinal ? 0.13 : 0.095, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (isFinal ? 0.85 : 0.45));

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + (isFinal ? 0.9 : 0.5));
    });
  }
}
