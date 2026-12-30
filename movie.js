(() => {
  const data = window.MOVIE_DATA;
  if (!data || !Array.isArray(data.months)) return;

  // ============================================================
  // BUILT-IN CINEMATIC AMBIENT SCORE (Web Audio API)
  // ============================================================
  class AmbientScore {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.running = false;
      this.muted = false;
      this.ducked = false;
      this.stepTimer = null;
      this.step = 0;
      this.wiiRunning = false;
      this.wiiTimer = null;
      this.wiiStep = 0;
      // Warm nostalgic progression: Fmaj7 -> C/E -> Dm7 -> Bbmaj7 (Hz)
      this.chords = [
        { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], melody: [349.23, 440.0, 523.25, 659.25] },
        { bass: 82.41, pad: [164.81, 196.0, 261.63, 329.63], melody: [329.63, 392.0, 523.25, 587.33] },
        { bass: 73.42, pad: [146.83, 220.0, 261.63, 349.23], melody: [349.23, 440.0, 523.25, 698.46] },
        { bass: 58.27, pad: [116.54, 174.61, 220.0, 293.66], melody: [293.66, 349.23, 440.0, 587.33] }
      ];
    }

    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0001;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.85;

      // Warm low-pass filter + gentle echo tail
      this.lpf = this.ctx.createBiquadFilter();
      this.lpf.type = "lowpass";
      this.lpf.frequency.value = 1150;
      this.lpf.Q.value = 0.7;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.42;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.32;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.28;

      this.lpf.connect(this.musicGain);
      this.lpf.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(this.musicGain);

      this.musicGain.connect(this.master);
      this.master.connect(this.ctx.destination);
    }

    start() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      if (this.running) return;
      this.running = true;
      this.step = 0;

      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 0.42, now + 1.8);

      this.tick();
    }

    stop() {
      this.running = false;
      this.stopWiiMusic();
      if (this.stepTimer) {
        clearTimeout(this.stepTimer);
        this.stepTimer = null;
      }
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
        this.master.gain.linearRampToValueAtTime(0.0001, now + 0.6);
      }
    }

    setDuck(ducked) {
      this.ducked = ducked;
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(ducked ? 0.14 : 0.85, now + 0.5);
    }

    setMuted(muted) {
      this.muted = muted;
      if (muted) this.stopWiiMusic();
      if (this.lettersAudio) {
        this.lettersAudio.muted = !!muted;
      }
      if (!this.ctx || !this.master) return;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.42, now + 0.25);
    }

    // Cozy looping background music across all of Part VIII (Christmas Letters)
    startLettersBgm() {
      this.lettersRunning = true;
      if (!this.lettersAudio) {
        this.lettersAudio = new Audio("letters-bgm.mp3");
        this.lettersAudio.loop = true;
        this.lettersAudio.preload = "auto";
      }
      this.lettersAudio.muted = !!this.muted;
      this.lettersAudio.volume = 0.16;
      if (this.lettersAudio.paused) {
        const p = this.lettersAudio.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    }

    pauseLettersBgm() {
      if (this.lettersAudio && !this.lettersAudio.paused) {
        try { this.lettersAudio.pause(); } catch {}
      }
    }

    stopLettersBgm(reset = false) {
      this.lettersRunning = false;
      if (this.lettersAudio) {
        try {
          this.lettersAudio.pause();
          if (reset) this.lettersAudio.currentTime = 0;
          this.lettersAudio.volume = 0.16;
        } catch {}
      }
    }

    // Playful Wii Mii Channel BGM (real YouTube track wii-music.mp3) for fast-forward sleep cam
    startWiiMusic() {
      if (this.muted || this.wiiRunning) return;
      this.wiiRunning = true;
      if (!this.wiiAudio) {
        this.wiiAudio = new Audio("wii-music.mp3");
        this.wiiAudio.loop = true;
        this.wiiAudio.volume = 0.42;
        this.wiiAudio.preload = "auto";
      }
      this.wiiAudio.muted = false;
      this.wiiAudio.volume = 0.42;
      const playPromise = this.wiiAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }

    stopWiiMusic(reset = false) {
      this.wiiRunning = false;
      if (this.wiiAudio) {
        try {
          this.wiiAudio.pause();
          if (reset) this.wiiAudio.currentTime = 0;
        } catch {}
      }
    }

    playVoice(freq, dur, type, peakGain, attack = 0.05) {
      if (!this.ctx || !this.running) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(this.lpf);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    // Mechanical clock/flip-date tick during backward date roll
    playDateTick(speedNorm = 0) {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 620 + speedNorm * 420;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.028);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    }

    // Soft resonant settle chime when landing on January 1, 2026
    playDateLand() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [523.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.25);
      });
    }

    // Mechanical typewriter clack (metal hammer snap + platen thump + micro-rebound)
    playWriteTap(isSpace = false) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      // 1. Sharp hammer-on-ribbon noise snap
      const len = Math.floor(this.ctx.sampleRate * 0.032);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const chData = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 3.6);
        chData[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const bpf = this.ctx.createBiquadFilter();
      bpf.type = "bandpass";
      bpf.frequency.value = isSpace ? (1050 + Math.random() * 250) : (2700 + Math.random() * 1100);
      bpf.Q.value = isSpace ? 1.4 : 2.1;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(isSpace ? 0.36 : 0.62, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

      noise.connect(bpf);
      bpf.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);

      // 2. Solid rubber-roller platen thud
      const osc = this.ctx.createOscillator();
      const oGain = this.ctx.createGain();
      osc.type = "triangle";
      const f0 = isSpace ? (145 + Math.random() * 20) : (230 + Math.random() * 55);
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(isSpace ? 52 : 72, now + 0.024);
      oGain.gain.setValueAtTime(isSpace ? 0.34 : 0.3, now);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      osc.connect(oGain);
      oGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);

      // 3. Tiny lever return micro-click 11ms later
      if (!isSpace) {
        const click = this.ctx.createOscillator();
        const cGain = this.ctx.createGain();
        click.type = "square";
        click.frequency.setValueAtTime(1600 + Math.random() * 500, now + 0.011);
        click.frequency.exponentialRampToValueAtTime(650, now + 0.019);
        cGain.gain.setValueAtTime(0.075, now + 0.011);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.021);
        click.connect(cGain);
        cGain.connect(this.ctx.destination);
        click.start(now + 0.011);
        click.stop(now + 0.024);
      }
    }

    // Subtle vintage typewriter carriage bell at end of line
    playTypeBell() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [2240, 4480].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.07 : 0.022, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);
      });
    }

    // Tape rewind chirp sweep when rewinding 2026 dates or jumping sections
    playRewindSweep() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [0, 0.14, 0.28].forEach((off, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520 + i * 240, now + off);
        osc.frequency.exponentialRampToValueAtTime(1480 + i * 320, now + off + 0.11);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.08, now + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.13);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + off);
        osc.stop(now + off + 0.15);
      });
    }

    // Distinct sonic sting per chapter/part (sparkles, vinyl scratch pop, villain brass)
    playPartSting(kind = "gifts") {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;

      if (kind === "evil") {
        // Dark cinema tritone sting (D2 + G#2 + F3) + sub impact
        [73.42, 103.83, 174.61].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const filt = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = i === 0 ? "sawtooth" : "triangle";
          osc.frequency.setValueAtTime(freq * 1.03, now);
          osc.frequency.exponentialRampToValueAtTime(freq, now + 0.12);
          filt.type = "lowpass";
          filt.frequency.setValueAtTime(1400, now);
          filt.frequency.exponentialRampToValueAtTime(320, now + 0.9);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.1, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.98);
          osc.connect(filt);
          filt.connect(g);
          g.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 1.05);
        });
        return;
      }

      if (kind === "funny") {
        // Record-scratch noise zip + quirky comedic double-pop
        const len = Math.floor(this.ctx.sampleRate * 0.14);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const bpf = this.ctx.createBiquadFilter();
        bpf.type = "bandpass";
        bpf.frequency.setValueAtTime(2400, now);
        bpf.frequency.exponentialRampToValueAtTime(520, now + 0.13);
        bpf.Q.value = 3.2;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.28, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        src.connect(bpf); bpf.connect(ng); ng.connect(this.ctx.destination);
        src.start(now);

        [[0.16, 523.25], [0.27, 783.99]].forEach(([off, f]) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f * 0.88, now + off);
          osc.frequency.exponentialRampToValueAtTime(f, now + off + 0.045);
          g.gain.setValueAtTime(0.0001, now + off);
          g.gain.linearRampToValueAtTime(0.18, now + off + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.22);
          osc.connect(g); g.connect(this.ctx.destination);
          osc.start(now + off); osc.stop(now + off + 0.25);
        });
        return;
      }

      if (kind === "letters") {
        // Christmas music-box "Jingle Bells" hook (E E E · E E E · E G C D E) + sleigh-bell shimmer
        const E5 = 659.25, G5 = 783.99, C5 = 523.25, D5 = 587.33;
        const jingle = [
          [E5, 0.00, 0.14], [E5, 0.17, 0.14], [E5, 0.34, 0.32],
          [E5, 0.68, 0.14], [E5, 0.85, 0.14], [E5, 1.02, 0.32],
          [E5, 1.36, 0.14], [G5, 1.53, 0.14], [C5, 1.70, 0.20], [D5, 1.90, 0.12], [E5, 2.04, 0.70]
        ];
        jingle.forEach(([freq, off, len], i) => {
          const osc = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "triangle";
          osc2.type = "sine";
          osc.frequency.setValueAtTime(freq, now + off);
          osc2.frequency.setValueAtTime(freq * 2, now + off);
          g.gain.setValueAtTime(0.0001, now + off);
          g.gain.linearRampToValueAtTime(0.12, now + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + off + len + 0.55);
          osc.connect(g);
          osc2.connect(g);
          g.connect(this.ctx.destination);
          osc.start(now + off);
          osc2.start(now + off);
          osc.stop(now + off + len + 0.6);
          osc2.stop(now + off + len + 0.6);
          // tiny high sleigh-bell ting on every note
          const bell = this.ctx.createOscillator();
          const bg = this.ctx.createGain();
          bell.type = "sine";
          bell.frequency.setValueAtTime(3136 + (i % 3) * 330, now + off);
          bg.gain.setValueAtTime(0.0001, now + off);
          bg.gain.linearRampToValueAtTime(0.045, now + off + 0.008);
          bg.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.32);
          bell.connect(bg);
          bg.connect(this.ctx.destination);
          bell.start(now + off);
          bell.stop(now + off + 0.35);
        });
        return;
      }

      if (kind === "special") {
        // Grand celebration fanfare chord (C5 -> E5 -> G5 -> B5 -> C6)
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, i) => {
          const off = i * 0.085;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = i % 2 === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, now + off);
          g.gain.setValueAtTime(0.0001, now + off);
          g.gain.linearRampToValueAtTime(0.13, now + off + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, now + off + 1.1);
          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(now + off);
          osc.stop(now + off + 1.15);
        });
        return;
      }

      if (kind === "match") {
        // Heroic championship brass chord rise + gong shimmer (C4 -> G4 -> C5 -> E5)
        [261.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
          const off = i * 0.065;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = i === 0 ? "sawtooth" : "triangle";
          osc.frequency.setValueAtTime(freq, now + off);
          g.gain.setValueAtTime(0.0001, now + off);
          g.gain.linearRampToValueAtTime(0.11, now + off + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.92);
          osc.connect(g); g.connect(this.ctx.destination);
          osc.start(now + off); osc.stop(now + off + 0.96);
        });
        return;
      }

      if (kind === "fam") {
        // Upbeat arcade party-game fanfare (E5 -> G#5 -> B5 -> E6)
        [659.25, 830.61, 987.77, 1318.51].forEach((freq, i) => {
          const off = i * 0.07;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = i === 3 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(freq, now + off);
          g.gain.setValueAtTime(0.0001, now + off);
          g.gain.linearRampToValueAtTime(0.13, now + off + 0.018);
          g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.65);
          osc.connect(g); g.connect(this.ctx.destination);
          osc.start(now + off); osc.stop(now + off + 0.7);
        });
        return;
      }

      // Default / gifts: shimmering celebration chime arpeggio
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((freq, i) => {
        const off = i * 0.075;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.11, now + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.75);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.8);
      });
    }

    // Airy cinema transition whoosh + warm sub thump on switches/skips
    playTransitionWhoosh() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.24);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = "bandpass";
      bpf.frequency.setValueAtTime(340, now);
      bpf.frequency.exponentialRampToValueAtTime(1900, now + 0.22);
      bpf.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(bpf); bpf.connect(g); g.connect(this.ctx.destination);
      src.start(now);
    }

    // Sparkly gift coin/crystal cascade
    playCoinShimmer() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [987.77, 1318.51, 1567.98, 1975.53].forEach((f, i) => {
        const off = i * 0.045;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.085, now + off + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.34);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.38);
      });
    }

    // Playful comedy rimshot + boing pop (Part III funny moments)
    playRimshot() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      // Cartoon pitch-boing
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.14);
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.13, now + 0.015);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(og); og.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.24);
      // Hi-hat / rimshot snap
      const len = Math.floor(this.ctx.sampleRate * 0.09);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const ns = this.ctx.createBufferSource(); ns.buffer = buf;
      const hpf = this.ctx.createBiquadFilter(); hpf.type = "highpass"; hpf.frequency.value = 3200;
      const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.16, now + 0.12);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      ns.connect(hpf); hpf.connect(ng); ng.connect(this.ctx.destination);
      ns.start(now + 0.12);
    }

    // High-tech crimson villain sniper lock double-chirp + low sub
    playSniperLock() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [[0, 1244.51], [0.075, 1661.22]].forEach(([off, f]) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.045, now + off + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.065);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.075);
      });
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = "triangle";
      sub.frequency.setValueAtTime(86, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.28);
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.16, now + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      sub.connect(sg); sg.connect(this.ctx.destination);
      sub.start(now); sub.stop(now + 0.32);
    }

    // Comedic vinyl record scratch zip
    playRecordScratch() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      const dur = 0.34;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        const u = i / ch.length;
        const grain = Math.sin(2 * Math.PI * (920 - 760 * u + 190 * Math.sin(u * 26)) * (i / this.ctx.sampleRate));
        ch[i] = (grain * 0.65 + (Math.random() * 2 - 1) * 0.35) * Math.sin(Math.PI * u);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = "bandpass";
      bpf.frequency.setValueAtTime(1650, now);
      bpf.frequency.exponentialRampToValueAtTime(420, now + dur);
      bpf.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(bpf); bpf.connect(g); g.connect(this.ctx.destination);
      src.start(now);
    }

    // Iconic dramatic Vine Boom deep 808 impact
    playVineBoom() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(132, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.72);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.42, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(340, now);
      lpf.frequency.exponentialRampToValueAtTime(95, now + 0.55);
      sub.connect(lpf); lpf.connect(g); g.connect(this.ctx.destination);
      sub.start(now); sub.stop(now + 0.82);

      // Punchy mid-thump transient
      const punch = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      punch.type = "triangle";
      punch.frequency.setValueAtTime(190, now);
      punch.frequency.exponentialRampToValueAtTime(52, now + 0.11);
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(0.22, now + 0.006);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      punch.connect(pg); pg.connect(this.ctx.destination);
      punch.start(now); punch.stop(now + 0.18);
    }

    // Classic dramatic DUN-DUN-DUUUN villain reveal chord
    playDunDunDun() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      const hits = [
        { off: 0.0, dur: 0.22, notes: [196.0, 293.66, 392.0], gain: 0.09 },
        { off: 0.24, dur: 0.22, notes: [185.0, 277.18, 369.99], gain: 0.1 },
        { off: 0.48, dur: 1.05, notes: [130.81, 155.56, 196.0, 311.13], gain: 0.12 }
      ];
      hits.forEach((h) => {
        h.notes.forEach((freq) => {
          const osc = this.ctx.createOscillator();
          const lpf = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now + h.off);
          lpf.type = "lowpass";
          lpf.frequency.setValueAtTime(1150, now + h.off);
          lpf.frequency.exponentialRampToValueAtTime(420, now + h.off + h.dur);
          g.gain.setValueAtTime(0.0001, now + h.off);
          g.gain.linearRampToValueAtTime(h.gain, now + h.off + 0.018);
          g.gain.exponentialRampToValueAtTime(0.0001, now + h.off + h.dur);
          osc.connect(lpf); lpf.connect(g); g.connect(this.ctx.destination);
          osc.start(now + h.off); osc.stop(now + h.off + h.dur + 0.03);
        });
      });
    }

    // Comedic awkward-silence cricket chirps
    playCrickets() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [0.0, 0.72, 1.55].forEach((burstOff) => {
        [0, 0.055, 0.11].forEach((pulseOff) => {
          const t0 = now + burstOff + pulseOff;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(4320, t0);
          osc.frequency.linearRampToValueAtTime(4480, t0 + 0.036);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.038, t0 + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);
          osc.connect(g); g.connect(this.ctx.destination);
          osc.start(t0); osc.stop(t0 + 0.048);
        });
      });
    }

    // Ominous villain-origin heartbeat + dark tension swell
    playVillainHeartbeat() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [0.0, 0.24, 1.05, 1.29, 2.05, 2.28].forEach((off, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        const isSecond = idx % 2 === 1;
        osc.frequency.setValueAtTime(isSecond ? 68 : 82, now + off);
        osc.frequency.exponentialRampToValueAtTime(34, now + off + 0.18);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(isSecond ? 0.16 : 0.24, now + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.22);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.24);
      });
      // Subtle sinister sub-drone riser
      const drone = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const dg = this.ctx.createGain();
      drone.type = "sawtooth";
      drone.frequency.setValueAtTime(65.41, now);
      drone.frequency.linearRampToValueAtTime(73.42, now + 2.6);
      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(180, now);
      lpf.frequency.linearRampToValueAtTime(520, now + 2.5);
      dg.gain.setValueAtTime(0.0001, now);
      dg.gain.linearRampToValueAtTime(0.045, now + 1.4);
      dg.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);
      drone.connect(lpf); lpf.connect(dg); dg.connect(this.ctx.destination);
      drone.start(now); drone.stop(now + 2.8);
    }

    // Short pop / alert ding when a kinetic Director Commentary banner appears
    playCalloutPop(tone = "gift") {
      if (tone === "match-bell") { this.playMatchBellSfx(); return; }
      if (tone === "match-boost") { this.playMatchBoostSfx(); return; }
      if (tone === "match-win") { this.playMatchWinSfx(); return; }
      if (tone === "match-drama") { this.playMatchDramaSfx(); return; }
      if (tone === "record-scratch") { this.playRecordScratch(); return; }
      if (tone === "vine-boom") { this.playVineBoom(); return; }
      if (tone === "dun-dun-dun") { this.playDunDunDun(); return; }
      if (tone === "crickets") { this.playCrickets(); return; }
      if (tone === "villain-heartbeat") { this.playVillainHeartbeat(); return; }
      if (tone === "boom-rimshot") { this.playVineBoom(); this.playRimshot(); return; }
      if (tone === "evil") { this.playSniperLock(); return; }
      if (tone === "lol") { this.playRimshot(); return; }
      this.playCoinShimmer();
    }

    // Championship boxing bell + sub thump on match kickoff
    playMatchBellSfx() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [659.25, 987.77, 1318.51, 1975.53].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 1.0);
      });
    }

    // Electrifying multiplier surge (x2 / x3 / x5 Glove / Booster)
    playMatchBoostSfx() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880, 1174.66].forEach((f, i) => {
        const off = i * 0.048;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        const filt = this.ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(2400, now + off);
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.065, now + off + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.24);
        osc.connect(filt); filt.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.26);
      });
    }

    // Championship victory fanfare chord + bright shimmer
    playMatchWinSfx() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [[0, 523.25], [0.09, 659.25], [0.18, 783.99], [0.27, 1046.5]].forEach(([off, f]) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.13, now + off + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.72);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.76);
      });
    }

    // Dramatic upset / penalty shock chord
    playMatchDramaSfx() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [220, 207.65, 146.83].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = "lowpass";
        lpf.frequency.setValueAtTime(1100, now);
        lpf.frequency.exponentialRampToValueAtTime(240, now + 0.55);
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 0.55);
        g.gain.setValueAtTime(0.0001, now + idx * 0.06);
        g.gain.linearRampToValueAtTime(0.085, now + idx * 0.06 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
        osc.connect(lpf); lpf.connect(g); g.connect(this.ctx.destination);
        osc.start(now + idx * 0.06); osc.stop(now + 0.65);
      });
    }

    // Crisp tactical scan chime when jumping between analyzed timestamps
    playMatchScanSfx() {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      [[0, 1174.66], [0.055, 1760]].forEach(([off, f]) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.09, now + off + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.14);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now + off); osc.stop(now + off + 0.16);
      });
    }

    // Soft click + warm subtle boom for Netflix profile / launch UI
    playNfSelect(heavy = false) {
      this.init();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(heavy ? 110 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(heavy ? 52 : 165, now + (heavy ? 0.28 : 0.08));
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(heavy ? 0.26 : 0.14, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.34 : 0.1));
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);

      if (heavy) {
        const boom2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        boom2.type = "triangle";
        boom2.frequency.setValueAtTime(164.81, now + 0.16);
        boom2.frequency.exponentialRampToValueAtTime(82.41, now + 0.72);
        g2.gain.setValueAtTime(0.0001, now + 0.16);
        g2.gain.linearRampToValueAtTime(0.22, now + 0.19);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
        boom2.connect(g2);
        g2.connect(this.ctx.destination);
        boom2.start(now + 0.16);
        boom2.stop(now + 0.82);
      }
    }

    tick() {
      if (!this.running) return;
      const chordIdx = Math.floor(this.step / 4) % this.chords.length;
      const beatInBar = this.step % 4;
      const chord = this.chords[chordIdx];

      // Downbeat: swell warm pad + soft bass root
      if (beatInBar === 0) {
        this.playVoice(chord.bass, 4.4, "sine", 0.24, 0.35);
        chord.pad.forEach((f) => this.playVoice(f, 4.6, "triangle", 0.075, 0.85));
      }

      // Gentle felt-piano melody notes
      const noteOrder = [0, 2, 1, 3];
      const noteFreq = chord.melody[noteOrder[beatInBar]];
      if (beatInBar !== 2 || Math.random() > 0.35) {
        this.playVoice(noteFreq, 1.9, "sine", 0.09, 0.03);
      }

      this.step += 1;
      this.stepTimer = setTimeout(() => this.tick(), 1050);
    }
  }

  // ============================================================
  // LONG MOVIE PLAYER (pure cinema, zero UI overlays)
  // ============================================================
  const PHOTO_PACE_MS = 650;
  const COVERAGE_PCT = 95;
  const score = new AmbientScore();
  const state = {
    queue: [],
    idx: 0,
    playing: false,
    muted: false,
    timer: null,
    subRaf: null,
    introFxRaf: null,
    introSpeedNorm: 0,
    introProgressTarget: 0,
    introProgressCur: 0,
    introLandAt: 0,
    totgaMode: false,
    totgaCues: [],
    totgaLastCueIdx: -1,
    totgaLyricCues: [],
    totgaLastLyricIdx: -1,
    totgaLastWordIdx: -1,
    lastCalloutKey: "",
    totgaActiveCard: null,
    totgaDust: [],
    totgaDustLastAt: 0,
    totgaRaf: null,
    totgaDur: 269.08,
    totgaCache: new Map(),
    photoBank: new Map(),
    photoPreloadStarted: false,
    photoPreloadLoaded: 0,
    photoPreloadTotal: 0,
    photoPreloadDone: false,
    giftsMode: false,
    seqPartKey: "gifts",
    giftsIdx: 0,
    giftsFxRaf: null,
    giftsParticles: [],
    matchFreezeTimer: null,
    matchFreezeInterval: null,
    matchFrozenKeys: new Set(),
    lastMatchAnnotKey: "",
    scrubbingGlobal: false,
    scrubbingVid: false,
    lastChapterId: null,
    lastBrowseView: "home",
    totalDurationSec: 0,
    preload: []
  };

  const els = {
    startBtn: document.getElementById("startBtn"),
    btnStage: document.getElementById("btnStage"),
    nfScreen: document.getElementById("nfScreen"),
    nfEmberCanvas: document.getElementById("nfEmberCanvas"),
    nfIntroStinger: document.getElementById("nfIntroStinger"),
    nfIntroVideo: document.getElementById("nfIntroVideo"),
    nfStingerSkip: document.getElementById("nfStingerSkip"),
    nfProfilesView: document.getElementById("nfProfilesView"),
    nfHomeView: document.getElementById("nfHomeView"),
    nfHomeNav: document.getElementById("nfHomeNav"),
    nfHomeNavTop: document.getElementById("nfHomeNavTop"),
    nfHomeNavSeries: document.getElementById("nfHomeNavSeries"),
    nfHomeNavVideos: document.getElementById("nfHomeNavVideos"),
    nfSearchInput: document.getElementById("nfSearchInput"),
    nfHomeSoundBtn: document.getElementById("nfHomeSoundBtn"),
    nfHighlightChips: document.getElementById("nfHighlightChips"),
    nfHomeSwitchProfile: document.getElementById("nfHomeSwitchProfile"),
    nfHomeActiveBadge: document.getElementById("nfHomeActiveBadge"),
    nfHomeActiveName: document.getElementById("nfHomeActiveName"),
    nfHomeMetaStats: document.getElementById("nfHomeMetaStats"),
    nfHomeAmbient: document.getElementById("nfHomeAmbient"),
    nfHeroKicker: document.getElementById("nfHeroKicker"),
    nfHomeHeroTitle: document.getElementById("nfHomeHeroTitle"),
    nfHeroRankText: document.getElementById("nfHeroRankText"),
    nfHomeHeroDesc: document.getElementById("nfHomeHeroDesc"),
    nfHomePlayBtn: document.getElementById("nfHomePlayBtn"),
    nfHomeMoreInfoBtn: document.getElementById("nfHomeMoreInfoBtn"),
    nfSurpriseBtn: document.getElementById("nfSurpriseBtn"),
    nfShowcaseBackImg: document.getElementById("nfShowcaseBackImg"),
    nfShowcaseFrontImg: document.getElementById("nfShowcaseFrontImg"),
    nfShowcasePill: document.getElementById("nfShowcasePill"),
    nfShowcaseDate: document.getElementById("nfShowcaseDate"),
    nfHeroDots: document.getElementById("nfHeroDots"),
    nfStatMemories: document.getElementById("nfStatMemories"),
    nfStatChapters: document.getElementById("nfStatChapters"),
    nfStatVideos: document.getElementById("nfStatVideos"),
    nfFilterBar: document.getElementById("nfFilterBar"),
    nfContinueSection: document.getElementById("nfContinueSection"),
    nfContinueTitle: document.getElementById("nfContinueTitle"),
    nfContinueRow: document.getElementById("nfContinueRow"),
    nfTopSection: document.getElementById("nfTopSection"),
    nfTopRow: document.getElementById("nfTopRow"),
    nfChaptersSection: document.getElementById("nfChaptersSection"),
    nfChaptersSeeAll: document.getElementById("nfChaptersSeeAll"),
    nfChaptersRow: document.getElementById("nfChaptersRow"),
    nfVideosSection: document.getElementById("nfVideosSection"),
    nfVideosRow: document.getElementById("nfVideosRow"),
    nfFooterStats: document.getElementById("nfFooterStats"),
    nfHubView: document.getElementById("nfHubView"),
    nfHubNavHome: document.getElementById("nfHubNavHome"),
    nfSwitchProfile: document.getElementById("nfSwitchProfile"),
    nfActiveBadge: document.getElementById("nfActiveBadge"),
    nfActiveName: document.getElementById("nfActiveName"),
    nfMetaStats: document.getElementById("nfMetaStats"),
    nfPlayBtn: document.getElementById("nfPlayBtn"),
    nfJumpEpisodesBtn: document.getElementById("nfJumpEpisodesBtn"),
    nfNavHome: document.getElementById("nfNavHome"),
    nfNavEpisodes: document.getElementById("nfNavEpisodes"),
    nfEpisodesSection: document.getElementById("nfEpisodesSection"),
    nfEpisodesList: document.getElementById("nfEpisodesList"),
    movieScreen: document.getElementById("movieScreen"),
    mvStage: document.getElementById("mvStage"),
    mvBackHub: document.getElementById("mvBackHub"),
    mvReplayBtn: document.getElementById("mvReplayBtn"),
    mvCreditsBackBtn: document.getElementById("mvCreditsBackBtn"),
    mediaWrap: document.getElementById("mvMediaWrap"),
    matchOverlayWrap: document.getElementById("mvMatchOverlayWrap"),
    matchOverlay: document.getElementById("mvMatchOverlay"),
    freezeBadge: document.getElementById("mvFreezeBadge"),
    lyricDock: document.getElementById("mvLyricDock"),
    flamingo: document.getElementById("mvFlamingo"),
    lyricCanvas: document.getElementById("mvLyricCanvas"),
    storyIntro: document.getElementById("mvStoryIntro"),
    introCanvas: document.getElementById("mvIntroCanvas"),
    introMemories: document.getElementById("mvIntroMemories"),
    introMonths: document.getElementById("mvIntroMonths"),
    introHud: document.getElementById("mvIntroHud"),
    hudWarp: document.getElementById("mvHudWarp"),
    hudCache: document.getElementById("mvHudCache"),
    dateRollWrap: document.getElementById("mvDateRollWrap"),
    dateGhost: document.getElementById("mvDateGhost"),
    dateDayTag: document.getElementById("mvDateDayTag"),
    dateSeason: document.getElementById("mvDateSeason"),
    dateMilestone: document.getElementById("mvDateMilestone"),
    dateRoll: document.getElementById("mvDateRoll"),
    dateProgressFill: document.getElementById("mvDateProgressFill"),
    krHand: document.getElementById("mvKrHand"),
    enSub: document.getElementById("mvEnSub"),
    titleCard: document.getElementById("mvTitleCard"),
    cardCollage: document.getElementById("mvCardCollage"),
    cardKicker: document.getElementById("mvCardKicker"),
    cardTitle: document.getElementById("mvCardTitle"),
    cardSub: document.getElementById("mvCardSub"),
    cardHookKo: document.getElementById("mvCardHookKo"),
    cardHookEn: document.getElementById("mvCardHookEn"),
    creditsCard: document.getElementById("mvCreditsCard"),
    creditsStats: document.getElementById("mvCreditsStats"),
    dateLabel: document.getElementById("mvDateLabel"),
    giftsCanvas: document.getElementById("mvGiftsCanvas"),
    beatVignette: document.getElementById("mvBeatVignette"),
    stageFlash: document.getElementById("mvStageFlash"),
    giftsHud: document.getElementById("mvGiftsHud"),
    giftsKickerText: document.getElementById("mvGiftsKickerText"),
    giftsName: document.getElementById("mvGiftsName"),
    giftsFrom: document.getElementById("mvGiftsFrom"),
    giftsCounter: document.getElementById("mvGiftsCounter"),
    songLyrics: document.getElementById("mvSongLyrics"),
    songTitle: document.getElementById("mvSongTitle"),
    songKo: document.getElementById("mvSongKo"),
    songEn: document.getElementById("mvSongEn"),
    songNext: document.getElementById("mvSongNext"),
    subtitles: document.getElementById("mvSubtitles"),
    subKo: document.getElementById("mvSubKo"),
    subEn: document.getElementById("mvSubEn"),
    subNote: document.getElementById("mvSubNote"),
    videoBar: document.getElementById("mvVideoBar"),
    vidPrev: document.getElementById("mvVidPrev"),
    vidRewind: document.getElementById("mvVidRewind"),
    vidPlay: document.getElementById("mvVidPlay"),
    vidForward: document.getElementById("mvVidForward"),
    vidSeek: document.getElementById("mvVidSeek"),
    vidTime: document.getElementById("mvVidTime"),
    vidNext: document.getElementById("mvVidNext"),
    globalBar: document.getElementById("mvGlobalBar"),
    globalPlay: document.getElementById("mvGlobalPlay"),
    globalSeek: document.getElementById("mvGlobalSeek"),
    globalTime: document.getElementById("mvGlobalTime"),
    matchAnalysis: document.getElementById("mvMatchAnalysis"),
    partNav: document.getElementById("mvPartNav"),
    jumpPart1Btn: document.getElementById("mvJumpPart1Btn"),
    jumpSpecialBtn: document.getElementById("mvJumpSpecialBtn"),
    jumpGiftsBtn: document.getElementById("mvJumpGiftsBtn"),
    jumpMatchBtn: document.getElementById("mvJumpMatchBtn"),
    jumpFunnyBtn: document.getElementById("mvJumpFunnyBtn"),
    jumpEvilBtn: document.getElementById("mvJumpEvilBtn"),
    jumpFamBtn: document.getElementById("mvJumpFamBtn"),
    jumpLettersBtn: document.getElementById("mvJumpLettersBtn"),
    jumpWwtbamBtn: document.getElementById("mvJumpWwtbamBtn"),
    jumpCreditsBtn: document.getElementById("mvJumpCreditsBtn"),
    jumpCookieBtn: document.getElementById("mvJumpCookieBtn"),
    wwtbamStage: document.getElementById("mvWwtbamStage"),
    nightwalkStage: document.getElementById("mvNightwalkStage"),
    fadeCurtain: document.getElementById("mvFadeCurtain")
  };

  function setPartJumpButtons(activePartKey) {
    const showNav = !!activePartKey;
    if (els.partNav) els.partNav.hidden = !showNav;
    const map = [
      [els.jumpPart1Btn, "totga"],
      [els.jumpSpecialBtn, "special"],
      [els.jumpGiftsBtn, "gifts"],
      [els.jumpMatchBtn, "match"],
      [els.jumpFunnyBtn, "funny"],
      [els.jumpEvilBtn, "evil"],
      [els.jumpFamBtn, "fam"],
      [els.jumpLettersBtn, "letters"],
      [els.jumpWwtbamBtn, "wwtbam"],
      [els.jumpCreditsBtn, "credits"],
      [els.jumpCookieBtn, "cookie"]
    ];
    map.forEach(([btnEl, key]) => {
      if (!btnEl) return;
      btnEl.hidden = !showNav;
      btnEl.classList.toggle("is-active", activePartKey === key);
      btnEl.setAttribute("aria-current", activePartKey === key ? "true" : "false");
    });
  }

  function itemDurationSec(item) {
    if (item.type === "video") return item.dur > 0 ? item.dur : 15;
    return PHOTO_PACE_MS / 1000;
  }

  function computeTimelineOffsets() {
    let acc = 0;
    state.queue.forEach((item) => {
      item.startOffset = acc;
      item.durationSec = itemDurationSec(item);
      acc += item.durationSec;
    });
    state.totalDurationSec = acc;
  }

  function updateGlobalBar(withinItemSec = 0) {
    if (state.totgaMode) {
      const dur = (totgaAudio && Number.isFinite(totgaAudio.duration) && totgaAudio.duration > 0)
        ? totgaAudio.duration
        : state.totgaDur;
      const elapsed = Math.min(dur, Math.max(0, withinItemSec));
      els.globalSeek.max = dur;
      if (!state.scrubbingGlobal) els.globalSeek.value = elapsed;
      els.globalTime.textContent = `${fmtTime(elapsed)} / ${fmtTime(dur)}`;
      els.globalPlay.textContent = state.playing ? "⏸" : "▶";
      return;
    }
    if (state.giftsMode) {
      const part = SEQ_PARTS[state.seqPartKey] || SEQ_PARTS.gifts;
      const clips = part.clips;
      const partTotal = clips.reduce((sum, g) => sum + g.dur, 0);
      let acc = 0;
      for (let i = 0; i < state.giftsIdx; i++) acc += clips[i].dur;
      const curDur = (clips[state.giftsIdx] && clips[state.giftsIdx].dur) || 30;
      const elapsed = Math.min(partTotal, acc + Math.max(0, Math.min(curDur, withinItemSec)));
      els.globalSeek.max = partTotal;
      if (!state.scrubbingGlobal) els.globalSeek.value = elapsed;
      els.globalTime.textContent = `${fmtTime(elapsed)} / ${fmtTime(partTotal)}`;
      els.globalPlay.textContent = state.playing ? "⏸" : "▶";
      return;
    }
    if (!state.queue.length || !state.totalDurationSec) return;
    const item = state.queue[Math.min(state.idx, state.queue.length - 1)];
    const clampedWithin = item ? Math.min(withinItemSec, item.durationSec) : 0;
    const elapsed = Math.min(state.totalDurationSec, (item ? item.startOffset : 0) + clampedWithin);
    els.globalSeek.max = state.totalDurationSec;
    if (!state.scrubbingGlobal) {
      els.globalSeek.value = elapsed;
    }
    els.globalTime.textContent = `${fmtTime(elapsed)} / ${fmtTime(state.totalDurationSec)}`;
    els.globalPlay.textContent = state.playing ? "⏸" : "▶";
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function encodeSrc(path) {
    if (typeof window.resolveMediaUrl === "function") {
      return window.resolveMediaUrl(path);
    }
    return path.split("/").map(encodeURIComponent).join("/");
  }

  function buildQueue(coveragePct) {
    const all = [];
    data.months.forEach((m) => {
      if (!m.items || m.items.length === 0) return;
      m.items.forEach((item) => {
        all.push({
          ...item,
          chapterId: m.id,
          chapterLabel: m.label,
          chapterTitle: m.title,
          chapterSub: m.sub
        });
      });
    });

    if (coveragePct >= 100) return all;

    const targetCount = Math.round(all.length * 0.95);
    const toDrop = Math.max(0, all.length - targetCount);
    const dropped = new Set();

    let prevTs = null;
    for (let i = 0; i < all.length && dropped.size < toDrop; i++) {
      const it = all[i];
      if (it.type !== "photo") {
        prevTs = null;
        continue;
      }
      if (prevTs !== null && Math.abs((it.ts || 0) - prevTs) <= 4) {
        dropped.add(i);
      } else {
        prevTs = it.ts || null;
      }
    }

    if (dropped.size < toDrop) {
      const photoIdxs = [];
      all.forEach((it, i) => {
        if (it.type === "photo" && !dropped.has(i)) photoIdxs.push(i);
      });
      const stillNeed = toDrop - dropped.size;
      const step = Math.max(1, Math.floor(photoIdxs.length / stillNeed));
      for (let k = 0; k < photoIdxs.length && dropped.size < toDrop; k += step) {
        dropped.add(photoIdxs[k]);
      }
    }

    return all.filter((_, idx) => !dropped.has(idx));
  }

  function clearTimer() {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    if (state.subRaf) {
      cancelAnimationFrame(state.subRaf);
      state.subRaf = null;
    }
    if (state.totgaRaf) {
      cancelAnimationFrame(state.totgaRaf);
      state.totgaRaf = null;
    }
    if (state.introFxRaf) {
      cancelAnimationFrame(state.introFxRaf);
      state.introFxRaf = null;
    }
  }

  // ============================================================
  // "THE ONE THAT GOT AWAY" BEAT & LYRIC PHOTO MONTAGE
  // ============================================================
  const TOTGA_SRC = "The One That Got Away Extended Version - Katy Perry - Jaime Eduardo (480p, h264).mp4";
  const PART1_RIDERS = [
    { src: "ikuk-flamingo-rider.png?v=4", cls: "is-rider-flamingo" },
    { src: "fam-rider-bluebird.png", cls: "is-rider-bluebird" },
    { src: "fam-rider-princess.png?v=2", cls: "is-rider-princess" },
    { src: "fam-rider-dragon.png", cls: "is-rider-dragon" },
    { src: "fam-rider-hobbit.png", cls: "is-rider-hobbit" },
    { src: "fam-rider-shepherd.png", cls: "is-rider-shepherd" },
    { src: "fam-rider-moon.png?v=2", cls: "is-rider-moon" },
    { src: "fam-rider-dog.png", cls: "is-rider-dog" },
    { src: "fam-rider-cat.png", cls: "is-rider-cat" },
    { src: "fam-rider-tiger.png", cls: "is-rider-tiger" },
    { src: "fam-rider-butterfly.png", cls: "is-rider-butterfly" },
    { src: "fam-rider-sparkle.png", cls: "is-rider-sparkle" },
    { src: "fam-rider-sloth.png", cls: "is-rider-sloth" },
    { src: "fam-rider-redpanda.png", cls: "is-rider-redpanda" },
    { src: "fam-rider-hoya.png?v=2", cls: "is-rider-hoya" },
    { src: "fam-rider-cas.png", cls: "is-rider-cas" }
  ];
  PART1_RIDERS.forEach((r) => {
    const im = new Image();
    im.src = r.src;
    if (im.decode) im.decode().catch(() => {});
  });
  let currentMascotRiderIdx = 0;
  function setMascotRider(riderIdx) {
    const nextIdx = ((riderIdx % PART1_RIDERS.length) + PART1_RIDERS.length) % PART1_RIDERS.length;
    if (!els.flamingo) return;
    if (nextIdx === currentMascotRiderIdx && els.flamingo.dataset.riderInit === "1") return;
    currentMascotRiderIdx = nextIdx;
    els.flamingo.dataset.riderInit = "1";
    const spec = PART1_RIDERS[nextIdx];
    const imgEl = els.flamingo.querySelector("img");
    if (imgEl && imgEl.getAttribute("src") !== spec.src) {
      imgEl.src = spec.src;
    }
    for (const r of PART1_RIDERS) els.flamingo.classList.remove(r.cls);
    els.flamingo.classList.add(spec.cls);
  }
  const totgaAudio = document.createElement("video");
  totgaAudio.preload = "auto";
  totgaAudio.playsInline = true;
  totgaAudio.hidden = true;
  totgaAudio.src = encodeSrc(TOTGA_SRC);
  document.body.appendChild(totgaAudio);

  function primeTotgaAudio() {
    totgaAudio.muted = true;
    totgaAudio.currentTime = 0;
    totgaAudio.play().then(() => {
      if (!state.totgaMode) {
        totgaAudio.pause();
        totgaAudio.currentTime = 0;
      }
    }).catch(() => {});
  }

  function collectAllPhotos() {
    const photos = [];
    data.months.forEach((m) => {
      if (!m.items) return;
      m.items.forEach((it) => {
        if (it.type === "photo") {
          photos.push({ ...it, chapterId: m.id, chapterTitle: m.title });
        }
      });
    });
    return photos;
  }

  function buildTotgaPhotoCues(photos) {
    if (!photos.length) return [];

    // Measured across all 9 song sections from totga.wav: 134.000 BPM, Beat 0 = 20.647s (-17ms paint lead -> 20.630s)
    const BEAT = 60.0 / 134.000;
    const T0 = 20.630;
    const bt = (beatIdx) => T0 + beatIdx * BEAT;

    const times = [0.0]; // Photo #0 shows cleanly through opening countdown (0.00s..5.40s)

    // 1. Piano Intro (-34..-2 step 2: gentle 1-2 pulse) + pick-up fill (-1, 0) + Verse 1 (Beat 1..93 step 1: crisp 1-2 quarter beat)
    for (let b = -34; b <= -2; b += 2) times.push(bt(b));
    times.push(bt(-1), bt(0));
    for (let b = 1; b <= 93; b += 1) times.push(bt(b));

    // 2. Chorus 1 Spam: faster on-beat double-time 1-2 (every 0.5 beat, 224ms)
    for (let b = 94; b <= 159.5; b += 0.5) times.push(bt(b));

    // 3. Verse 2 (Beat 160..225 step 1: crisp 1-2 quarter beat)
    for (let b = 160; b <= 225; b += 1) times.push(bt(b));

    // 4. Chorus 2 + Extended Synth Break Spam: faster on-beat double-time 1-2 (every 0.5 beat)
    for (let b = 226; b <= 323.5; b += 0.5) times.push(bt(b));

    // 5. Bridge (Beat 324..385 step 1: crisp 1-2 quarter beat)
    for (let b = 324; b <= 385; b += 1) times.push(bt(b));

    // 6. Final Double Chorus Spam: faster on-beat double-time 1-2 (every 0.5 beat)
    for (let b = 386; b <= 513.5; b += 0.5) times.push(bt(b));

    // 7. Outro Fade Strings (Beat 514..267.8s step 2: gentle 1-2 outro pulse)
    for (let b = 514; bt(b) < 267.8; b += 2) times.push(bt(b));

    // Guarantee every single photo (0..N-1) is shown chronologically without any adjacent duplicate holds
    const pCount = photos.length;
    return times.map((time, idx) => {
      const photoIdx = idx < pCount
        ? idx
        : (((idx - pCount) * 19 + 7) % pCount);
      return {
        time,
        photo: photos[photoIdx]
      };
    });
  }

  function updateIntroCacheBadge() {
    if (!els.hudCache) return;
    if (state.photoPreloadTotal <= 0) {
      els.hudCache.textContent = "2026 MEMORY REEL";
      return;
    }
    if (state.photoPreloadDone || state.photoPreloadLoaded >= state.photoPreloadTotal) {
      els.hudCache.textContent = `✨ ALL ${state.photoPreloadTotal} PHOTOS READY`;
    } else {
      const pct = Math.min(99, Math.round((state.photoPreloadLoaded / state.photoPreloadTotal) * 100));
      els.hudCache.textContent = `LOADING PHOTOS · ${state.photoPreloadLoaded}/${state.photoPreloadTotal} (${pct}%)`;
    }
  }

  // High-speed concurrent photo & audio preloader — runs during the 365-day countdown (and warms gently on Hub)
  // so every single Part I photo & audio track is cached in RAM before the rapid-fire beat montage begins!
  function preloadAllRecapPhotos(concurrency = 12) {
    // Also pre-warm Part I audio track so it starts with 0ms buffer lag
    try {
      if (totgaAudio && totgaAudio.readyState < 2) totgaAudio.load();
    } catch {}
    // Pre-warm all Part I pixel rider sprites
    PART1_RIDERS.forEach((r) => {
      if (!state.photoBank.has(r.src)) {
        const im = new Image();
        im.src = r.src;
        state.photoBank.set(r.src, im);
      }
    });

    if (state.photoPreloadStarted) {
      // Boost concurrency if we started gently on Hub and now entered the countdown!
      state._preloadConcurrency = Math.max(state._preloadConcurrency || 4, concurrency);
      updateIntroCacheBadge();
      return;
    }
    state.photoPreloadStarted = true;
    state._preloadConcurrency = concurrency;

    const seen = new Set();
    const queue = [];
    (data.months || []).forEach((m) => {
      (m.items || []).forEach((it) => {
        if (it.type === "photo" && it.src && !seen.has(it.src)) {
          seen.add(it.src);
          queue.push(it.src);
        }
      });
    });
    state.photoPreloadTotal = queue.length;
    state.photoPreloadLoaded = 0;
    state.photoPreloadDone = queue.length === 0;
    updateIntroCacheBadge();
    if (!queue.length) return;

    let cursor = 0;
    let activeWorkers = 0;
    const launchWorkers = () => {
      const target = state._preloadConcurrency || concurrency;
      while (activeWorkers < target && cursor < queue.length) {
        activeWorkers++;
        (function runWorker() {
          if (cursor >= queue.length) {
            activeWorkers--;
            if (activeWorkers === 0) {
              state.photoPreloadDone = true;
              updateIntroCacheBadge();
            }
            return;
          }
          const rawSrc = queue[cursor++];
          const existing = state.photoBank.get(rawSrc);
          if (existing && (existing._decoded || existing.complete)) {
            state.photoPreloadLoaded++;
            if (state.photoPreloadLoaded % 8 === 0 || state.photoPreloadLoaded >= state.photoPreloadTotal) {
              updateIntroCacheBadge();
            }
            runWorker();
            return;
          }
          const img = new Image();
          img.className = "beat-cut";
          img.decoding = "async";
          img._decoded = false;
          state.photoBank.set(rawSrc, img);
          const finish = () => {
            img._decoded = true;
            state.photoPreloadLoaded++;
            if (state.photoPreloadLoaded % 6 === 0 || state.photoPreloadLoaded >= state.photoPreloadTotal) {
              updateIntroCacheBadge();
            }
            // Spawn extra workers immediately if countdown boosted concurrency
            if (activeWorkers < (state._preloadConcurrency || concurrency) && cursor < queue.length) {
              launchWorkers();
            }
            runWorker();
          };
          img.onload = () => {
            if (img.decode) img.decode().then(finish, finish);
            else finish();
          };
          img.onerror = finish;
          img.src = encodeSrc(rawSrc);
        })();
      }
    };
    launchWorkers();
  }

  function preloadTotgaAhead(fromIdx) {
    const keepStart = Math.max(0, fromIdx - 2);
    const keepEnd = Math.min(state.totgaCues.length - 1, fromIdx + 65);
    for (const [k] of state.totgaCache) {
      if (k < keepStart || k > keepEnd) state.totgaCache.delete(k);
    }
    for (let i = keepStart; i <= keepEnd; i++) {
      if (!state.totgaCache.has(i)) {
        const rawSrc = state.totgaCues[i].photo.src;
        const banked = state.photoBank.get(rawSrc);
        if (banked && banked.src) {
          state.totgaCache.set(i, banked);
        } else {
          const img = new Image();
          img.className = "beat-cut";
          img.decoding = "sync";
          img._decoded = false;
          img.src = encodeSrc(rawSrc);
          if (img.decode) {
            img.decode().then(() => { img._decoded = true; }).catch(() => {});
          }
          state.photoBank.set(rawSrc, img);
          state.totgaCache.set(i, img);
        }
      }
    }
  }

  function findTotgaCueIdx(t) {
    const cues = state.totgaCues;
    if (!cues.length) return 0;
    let lo = 0;
    let hi = cues.length - 1;
    let ans = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (cues[mid].time <= t) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }

  function triggerStageFlash() {
    if (!els.stageFlash) return;
    els.stageFlash.classList.remove("is-go");
    void els.stageFlash.offsetWidth;
    els.stageFlash.classList.add("is-go");
  }

  function promoteTotgaImage(imgEl, expectedIdx) {
    if (!state.totgaMode || state.totgaLastCueIdx !== expectedIdx || !els.mediaWrap) return;
    imgEl.classList.remove("is-beat-a", "is-beat-b");
    void imgEl.offsetWidth;
    imgEl.classList.add(expectedIdx % 2 === 0 ? "is-beat-a" : "is-beat-b");
    if (els.beatVignette) {
      els.beatVignette.hidden = false;
      els.beatVignette.classList.remove("pulse");
      void els.beatVignette.offsetWidth;
      els.beatVignette.classList.add("pulse");
    }
    if (imgEl.parentNode !== els.mediaWrap) {
      els.mediaWrap.appendChild(imgEl);
    } else if (els.mediaWrap.lastElementChild !== imgEl) {
      els.mediaWrap.appendChild(imgEl);
    }
    // Remove older photo layer only on the next animation frame so zero blank frame ever flashes
    requestAnimationFrame(() => {
      if (!imgEl.isConnected || state.totgaLastCueIdx !== expectedIdx) return;
      while (els.mediaWrap.children.length > 1 && els.mediaWrap.firstElementChild !== imgEl) {
        els.mediaWrap.firstElementChild.remove();
      }
    });
  }

  function renderTotgaCue(idx) {
    const cue = state.totgaCues[idx];
    if (!cue) return;
    state.totgaLastCueIdx = idx;
    preloadTotgaAhead(idx);

    let img = state.totgaCache.get(idx) || state.photoBank.get(cue.photo.src);
    if (!img) {
      img = new Image();
      img.className = "beat-cut";
      img.decoding = "sync";
      img._decoded = false;
      img.src = encodeSrc(cue.photo.src);
      state.photoBank.set(cue.photo.src, img);
    }
    state.totgaCache.set(idx, img);
    img.alt = cue.photo.date || "";

    if (img._decoded || (img.complete && img.naturalWidth > 0)) {
      if (!img._decoded && img.decode) {
        img.decode().then(() => {
          img._decoded = true;
          promoteTotgaImage(img, idx);
        }).catch(() => promoteTotgaImage(img, idx));
      } else {
        promoteTotgaImage(img, idx);
      }
    } else if (img.decode) {
      img.decode().then(() => {
        img._decoded = true;
        promoteTotgaImage(img, idx);
      }).catch(() => {});
    } else {
      img.onload = () => promoteTotgaImage(img, idx);
    }

    els.dateLabel.textContent = cue.photo.date || "";
    els.dateLabel.hidden = !cue.photo.date;
    els.subtitles.hidden = true;
  }

  function allocateEnglishWordTimings(text, start, singEnd) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const span = Math.max(0.24, singEnd - start);
    const weights = words.map((w, idx) => {
      const syl = (w.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g) || []).length;
      let wt = Math.max(1, syl);
      if (/[,.!?—]$/.test(w)) wt += 0.3;
      if (/^(whoa|no|away|stay|girl|world)$/i.test(w.replace(/[^a-z']/gi, "")) && idx === words.length - 1) wt += 1.45;
      if (idx === words.length - 1) wt += 0.25;
      return wt;
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let acc = start;
    return words.map((word, idx) => {
      const dur = (weights[idx] / totalW) * span;
      const item = { word, start: acc, end: acc + dur };
      acc += dur;
      return item;
    });
  }

  function buildTotgaLyricCues() {
    // Exact word-level vocal timestamps verified directly against Extended Version MP4 audio
    // Format: [dispEndSec, [[wordStartSec, wordEndSec, wordText], ...], koText]
    const raw = [
      [37.2,[[33.87,34.51,"Summer"],[34.51,34.97,"after"],[34.97,35.31,"high"],[35.31,35.59,"school,"],[35.59,35.97,"when"],[35.97,36.23,"we"],[36.23,36.63,"first"],[36.63,37.07,"met"]],"고등학교 졸업 후 여름, 우리가 처음 만났을 때"],
      [40.71,[[37.35,37.71,"We'd"],[37.71,38.03,"make"],[38.03,38.25,"out"],[38.25,38.47,"in"],[38.47,38.63,"your"],[38.63,39.13,"Mustang"],[39.13,39.53,"to"],[39.53,40.53,"Radiohead"]],"네 머스탱 안에서 라디오헤드를 들으며 입을 맞췄지"],
      [45.59,[[40.91,41.31,"And"],[41.31,41.59,"on"],[41.59,41.83,"my"],[41.83,42.33,"eighteenth"],[42.33,42.75,"birthday,"],[42.75,43.13,"we"],[43.13,43.59,"got"],[43.59,44.33,"matching"],[44.33,45.15,"tattoos"]],"그리고 내 18번째 생일엔 커플 타투를 새겼어"],
      [51.62,[[47.87,48.27,"Used"],[48.27,48.49,"to"],[48.49,48.75,"steal"],[48.75,48.93,"your"],[48.93,49.39,"parents'"],[49.51,49.85,"liquor"],[49.85,50.27,"and"],[50.27,50.53,"climb"],[50.53,50.73,"to"],[50.73,50.95,"the"],[50.95,51.53,"roof"]],"부모님 술을 몰래 훔쳐 지붕 위로 올라가곤 했지"],
      [55.15,[[51.71,52.21,"Talked"],[52.27,52.77,"about"],[52.77,52.99,"our"],[52.99,53.41,"future"],[53.41,53.91,"like"],[53.91,54.13,"we"],[54.13,54.43,"had"],[54.43,54.61,"a"],[54.61,54.97,"clue"]],"마치 다 아는 것처럼 우리의 미래를 이야기했어"],
      [60.04,[[55.35,55.91,"Never"],[55.91,56.39,"planned"],[56.39,56.59,"that"],[56.59,56.91,"one"],[56.91,57.37,"day"],[57.53,57.93,"I'd"],[57.93,58.23,"be"],[58.23,58.93,"losing"],[58.93,59.6,"you"]],"언젠가 널 잃게 될 거라곤 상상조차 못 했어"],
      [67.34,[[60.7,61.21,"In"],[61.21,62.13,"another"],[62.13,63.75,"life,"],[64.43,64.97,"I"],[64.97,65.29,"would"],[65.29,65.71,"be"],[65.71,66.19,"your"],[66.19,67.01,"girl"]],"또 다른 삶에서는, 난 너의 여자가 되었을 텐데"],
      [74.53,[[67.7,68.27,"We'd"],[68.27,68.77,"keep"],[68.77,69.43,"all"],[69.43,69.75,"our"],[69.75,70.89,"promises,"],[71.4,71.71,"be"],[71.71,72.35,"us"],[72.35,73.01,"against"],[73.01,73.45,"the"],[73.45,74.09,"world"]],"우리가 한 모든 약속들을 지키며, 온 세상에 맞선 우리였을 텐데"],
      [81.42,[[75,75.59,"In"],[75.59,76.55,"another"],[76.55,77.95,"life,"],[78.67,79.23,"I"],[79.23,79.53,"would"],[79.53,80.01,"make"],[80.01,80.39,"you"],[80.39,81.07,"stay"]],"또 다른 삶에서는, 널 붙잡아 두었을 텐데"],
      [88.61,[[81.8,82.41,"So"],[82.41,82.75,"I"],[82.75,83.13,"don't"],[83.13,83.49,"have"],[83.49,83.87,"to"],[83.87,84.57,"say"],[84.57,85.11,"you"],[85.11,85.39,"were"],[85.39,85.91,"the"],[85.91,86.49,"one"],[86.49,86.87,"that"],[86.87,87.41,"got"],[87.41,88.21,"away"]],"이런 말을 하지 않아도 되게, 넌 내가 놓쳐버린 단 한 사람이라고"],
      [92.14,[[89.05,89.63,"The"],[89.63,90.01,"one"],[90.01,90.45,"that"],[90.45,90.95,"got"],[90.95,91.7,"away"]],"내가 놓쳐버린 단 한 사람"],
      [96.28,[[92.9,93.47,"I"],[93.47,93.73,"was"],[93.73,94.03,"June,"],[94.03,94.25,"and"],[94.25,94.49,"you"],[94.49,94.67,"were"],[94.67,95.07,"my"],[95.07,95.47,"Johnny"],[95.47,96.17,"Cash"]],"난 준이었고, 넌 나의 조니 캐시였지"],
      [99.99,[[96.4,96.77,"Never"],[96.77,97.13,"one"],[97.13,97.43,"without"],[97.43,97.83,"the"],[97.83,98.23,"other,"],[98.37,98.69,"we"],[98.69,99.03,"made"],[99.03,99.25,"a"],[99.25,99.85,"pact"]],"서로 없인 살 수 없다며 맹세까지 했었잖아"],
      [106.64,[[100.15,100.75,"Sometimes"],[100.75,101.17,"when"],[101.17,101.35,"I"],[101.35,101.65,"miss"],[101.65,101.85,"you,"],[101.99,102.25,"I"],[102.25,102.61,"put"],[102.61,103.07,"those"],[103.07,103.85,"records"],[103.85,104.7,"on,"],[105.1,106.2,"whoa"]],"가끔 네가 그리울 때면 그 레코드를 틀어놓곤 해, 워—"],
      [110.76,[[107.35,107.95,"Someone"],[107.95,108.31,"said"],[108.31,108.47,"you"],[108.47,108.85,"had"],[108.85,109.05,"your"],[109.05,109.71,"tattoo"],[109.71,110.63,"removed"]],"누군가 네가 그 타투를 지웠다고 하더라"],
      [114.22,[[110.9,111.37,"Saw"],[111.37,111.63,"you"],[111.63,112.3,"downtown,"],[112.81,113.37,"singing"],[113.37,113.67,"the"],[113.67,114.09,"blues"]],"시내에서 우울한 노래를 부르는 널 봤대"],
      [119.2,[[114.37,114.81,"It's"],[114.81,115.05,"time"],[115.05,115.23,"to"],[115.23,115.53,"face"],[115.53,115.71,"the"],[115.71,116.15,"music,"],[116.29,116.71,"I'm"],[116.71,116.95,"no"],[116.95,117.73,"longer"],[117.73,118.23,"your"],[118.23,118.87,"muse"]],"이젠 현실을 마주할 때야, 난 더 이상 네 뮤즈가 아니니까"],
      [126.56,[[119.55,119.87,"But"],[119.87,120.43,"in"],[120.43,121.35,"another"],[121.35,122.87,"life,"],[123.41,124.03,"I"],[124.03,124.37,"would"],[124.37,124.79,"be"],[124.79,125.29,"your"],[125.29,126.29,"girl"]],"하지만 또 다른 삶에서는, 난 너의 여자가 되었을 텐데"],
      [133.77,[[126.85,127.43,"We'd"],[127.43,127.93,"keep"],[127.93,128.53,"all"],[128.53,128.87,"our"],[128.87,130.03,"promises,"],[130.51,130.79,"be"],[130.79,131.45,"us"],[131.45,132.05,"against"],[132.05,132.59,"the"],[132.59,133.41,"world"]],"우리가 한 모든 약속들을 지키며, 온 세상에 맞선 우리였을 텐데"],
      [140.65,[[134.15,134.75,"In"],[134.75,135.67,"another"],[135.67,137.17,"life,"],[137.73,138.35,"I"],[138.35,138.65,"would"],[138.65,139.19,"make"],[139.19,139.51,"you"],[139.51,140.37,"stay"]],"또 다른 삶에서는, 널 붙잡아 두었을 텐데"],
      [147.77,[[140.95,141.55,"So"],[141.55,141.91,"I"],[141.91,142.27,"don't"],[142.27,142.63,"have"],[142.63,142.99,"to"],[142.99,143.65,"say"],[143.65,144.23,"you"],[144.23,144.49,"were"],[144.49,145.03,"the"],[145.03,145.59,"one"],[145.59,145.97,"that"],[145.97,146.47,"got"],[146.47,147.37,"away"]],"이런 말을 하지 않아도 되게, 넌 내가 놓쳐버린 단 한 사람이라고"],
      [151.29,[[148.2,148.77,"The"],[148.77,149.17,"one"],[149.17,149.61,"that"],[149.61,150.09,"got"],[150.09,150.85,"away"]],"내가 놓쳐버린 단 한 사람"],
      [154.74,[[151.72,152.10,"The"],[152.10,154.35,"one"]],"단 한 사람"],
      [158.3,[[155.32,155.70,"The"],[155.70,157.90,"one"]],"단 한 사람"],
      [161.82,[[158.88,159.26,"The"],[159.26,161.45,"one"]],"단 한 사람"],
      [165.32,[[162.28,162.68,"The"],[162.68,163.10,"one"],[163.10,163.56,"that"],[163.56,164.04,"got"],[164.04,165.05,"away"]],"내가 놓쳐버린 단 한 사람"],
      [172.58,[[165.6,166.2,"All"],[166.2,166.46,"this"],[166.46,166.86,"money"],[166.86,167.34,"can't"],[167.34,167.6,"buy"],[167.6,167.84,"me"],[167.84,168.28,"a"],[168.28,168.82,"time"],[168.82,170.23,"machine,"],[170.58,172.23,"no"]],"이 많은 돈으로도 타임머신은 살 수 없어, 아니"],
      [179.58,[[172.98,173.68,"Can't"],[173.68,174.26,"replace"],[174.36,174.76,"you"],[174.76,175.04,"with"],[175.04,175.32,"a"],[175.32,176.26,"million"],[176.26,177.25,"rings,"],[177.6,179.18,"no"]],"수백만 개의 반지로도 널 대신할 순 없어, 아니"],
      [186.8,[[180.0,180.64,"I"],[180.64,181.44,"should've"],[181.44,181.86,"told"],[181.86,182.12,"you"],[182.12,182.38,"what"],[182.38,182.56,"you"],[182.56,183.08,"meant"],[183.08,183.54,"to"],[183.54,184.63,"me,"],[184.98,186.43,"whoa"]],"네가 내게 얼마나 소중했는지 말했어야 했는데, 워—"],
      [191.02,[[187.2,187.84,"'Cause"],[187.84,188.24,"now"],[188.24,188.56,"I"],[188.56,189.06,"pay"],[189.06,189.42,"the"],[189.42,190.72,"price"]],"이젠 내가 그 대가를 치르고 있으니까"],
      [197.86,[[191.3,191.92,"In"],[191.92,192.68,"another"],[192.68,194.12,"life,"],[194.58,195.3,"I"],[195.3,195.62,"would"],[195.62,196.08,"be"],[196.08,196.62,"your"],[196.62,197.56,"girl"]],"또 다른 삶에서는, 난 너의 여자가 되었을 텐데"],
      [204.95,[[198.18,198.74,"We'd"],[198.74,199.26,"keep"],[199.26,199.82,"all"],[199.82,200.12,"our"],[200.12,201.28,"promises,"],[201.78,202.08,"be"],[202.08,202.7,"us"],[202.7,203.32,"against"],[203.32,203.86,"the"],[203.86,204.52,"world"]],"우리가 한 모든 약속들을 지키며, 온 세상에 맞선 우리였을 텐데"],
      [211.9,[[205.38,206.02,"In"],[206.02,206.96,"another"],[206.96,208.34,"life,"],[209.06,209.6,"I"],[209.6,209.94,"would"],[209.94,210.4,"make"],[210.4,210.76,"you"],[210.76,211.6,"stay"]],"또 다른 삶에서는, 널 붙잡아 두었을 텐데"],
      [218.88,[[212.2,212.84,"So"],[212.84,213.16,"I"],[213.16,213.54,"don't"],[213.54,213.9,"have"],[213.9,214.28,"to"],[214.28,215.0,"say"],[215.0,215.48,"you"],[215.48,215.76,"were"],[215.76,216.3,"the"],[216.3,216.78,"one"],[216.78,217.24,"that"],[217.24,217.88,"got"],[217.88,218.42,"away"]],"이런 말을 하지 않아도 되게, 넌 내가 놓쳐버린 단 한 사람이라고"],
      [222.58,[[219.38,220.01,"The"],[220.01,220.39,"one"],[220.39,220.81,"that"],[220.81,221.31,"got"],[221.31,222.25,"away"]],"내가 놓쳐버린 단 한 사람"],
      [226.35,[[222.95,223.38,"The"],[223.38,224.62,"one"],[224.85,225.22,"(The"],[225.22,226.15,"one)"]],"단 한 사람 (단 한 사람)"],
      [229.95,[[226.58,226.98,"The"],[226.98,228.25,"one"],[228.48,228.86,"(The"],[228.86,229.78,"one)"]],"단 한 사람 (단 한 사람)"],
      [233.70,[[230.20,230.62,"The"],[230.62,231.90,"one"],[232.10,232.48,"(The"],[232.48,233.48,"one)"]],"단 한 사람 (단 한 사람)"],
      [240.5,[[234.20,234.78,"In"],[234.78,235.60,"another"],[235.60,237.14,"life,"],[237.66,238.22,"I"],[238.22,238.54,"would"],[238.54,239.02,"make"],[239.02,239.4,"you"],[239.4,240.16,"stay"]],"또 다른 삶에서는, 널 붙잡아 두었을 텐데"],
      [247.6,[[240.88,241.5,"So"],[241.5,241.82,"I"],[241.82,242.16,"don't"],[242.16,242.58,"have"],[242.58,242.92,"to"],[242.92,243.74,"say"],[243.74,244.26,"you"],[244.26,244.42,"were"],[244.42,244.94,"the"],[244.94,245.52,"one"],[245.52,245.92,"that"],[245.92,246.5,"got"],[246.5,247.18,"away"]],"이런 말을 하지 않아도 되게, 넌 내가 놓쳐버린 단 한 사람이라고"],
      [251.9,[[248.0,248.68,"The"],[248.68,249.12,"one"],[249.12,249.58,"that"],[249.58,249.98,"got"],[249.98,251.25,"away"]],"내가 놓쳐버린 단 한 사람"]
    ];

    // Exact ear-verified audio-synced timestamps (-0.08s offset + 0.08s lead = crisp 160ms vocal sync!)
    const TOTGA_OFFSET = -0.08;
    let prevEnd = 0;
    return raw.map(([rawEnd, wordTuples, koText], idx) => {
      const end = Number(Math.max(0, rawEnd + TOTGA_OFFSET).toFixed(3));
      const words = wordTuples.map(([wStart, wEnd, word]) => ({
        word,
        start: Number(Math.max(0, wStart + TOTGA_OFFSET).toFixed(3)),
        end: Number(Math.max(0, wEnd + TOTGA_OFFSET).toFixed(3))
      }));
      const start = words[0].start;
      const singEnd = words[words.length - 1].end;
      const appear = idx === 0
        ? Math.max(0, start - 0.34)
        : Math.max(prevEnd, start - 0.34);
      prevEnd = end;
      const enText = words.map((w) => w.word).join(" ");
      return {
        idx,
        appear,
        start,
        singEnd,
        end,
        enText,
        words,
        koText
      };
    });
  }

  function findTotgaLyricIdx(t) {
    const cues = state.totgaLyricCues;
    for (let i = 0; i < cues.length; i++) {
      if (t >= cues[i].appear && t <= cues[i].end) return i;
    }
    return -1;
  }

  function resetTotgaLyrics() {
    state.totgaLastLyricIdx = -1;
    state.totgaLastWordIdx = -1;
    state.totgaActiveCard = null;
    state.totgaFlSpring = null;
    state.totgaDust = [];
    state.totgaDustLastAt = performance.now();
    if (els.lyricDock) els.lyricDock.innerHTML = "";
    if (els.flamingo) els.flamingo.hidden = true;
    if (els.lyricCanvas) {
      const c = els.lyricCanvas;
      const ctx = c.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, c.width, c.height);
    }
  }

  function mountTotgaLyricCard(cue) {
    if (!els.lyricDock) return;
    const card = document.createElement("div");
    card.className = "ly-card";

    const enWrap = document.createElement("div");
    enWrap.className = "ly-en-line";

    const enBase = document.createElement("span");
    enBase.className = "ly-en-base";
    enBase.setAttribute("aria-hidden", "true");
    cue.words.forEach((wItem, wIdx) => {
      if (wIdx > 0) enBase.appendChild(document.createTextNode(" "));
      const bs = document.createElement("span");
      bs.className = "ly-en-word";
      bs.textContent = wItem.word;
      enBase.appendChild(bs);
    });

    const enSpan = document.createElement("span");
    enSpan.className = "ly-en-sweep";
    enSpan.style.setProperty("--sweep", "0%");

    const wordEls = cue.words.map((wItem, wIdx) => {
      if (wIdx > 0) enSpan.appendChild(document.createTextNode(" "));
      const ws = document.createElement("span");
      ws.className = "ly-en-word";
      ws.textContent = wItem.word;
      enSpan.appendChild(ws);
      return ws;
    });
    enWrap.appendChild(enBase);
    enWrap.appendChild(enSpan);

    const headerRow = document.createElement("div");
    headerRow.className = "ly-header-row";
    headerRow.innerHTML = `<span class="ly-eq" aria-hidden="true"><i></i><i></i><i></i></span><span>THE ONE THAT GOT AWAY · 2026 RECAP</span>`;

    const koPlain = document.createElement("div");
    koPlain.className = "ly-ko-plain";
    koPlain.textContent = cue.koText;

    card.appendChild(headerRow);
    card.appendChild(enWrap);
    card.appendChild(koPlain);
    els.lyricDock.replaceChildren(card);

    // Keep complete lyric line + twin portals 100% INSIDE the glass card with generous margin (zero overflow ever!)
    if (els.mvStage && window.innerWidth > 820) {
      const stageW = els.mvStage.clientWidth || window.innerWidth;
      const stageH = els.mvStage.clientHeight || window.innerHeight;
      const wingW = Math.max(290, (stageW - stageH * 0.4615) * 0.5);
      const dockMaxW = Math.min(595, Math.max(290, stageW * 0.385), wingW - 36);
      // 92px = 46px left + 46px right card padding (which comfortably houses both portals!) + 16px safety slack
      const maxEnW = Math.max(190, dockMaxW - 108);
      enWrap.style.fontSize = "";
      const natW = enWrap.scrollWidth;
      if (natW > maxEnW && natW > 0) {
        const curPx = parseFloat(getComputedStyle(enWrap).fontSize) || 22;
        const fitPx = Math.max(13, curPx * (maxEnW / natW));
        enWrap.style.fontSize = `${fitPx.toFixed(2)}px`;
      }
    }

    state.totgaLastWordIdx = -1;
    state.totgaFlSpring = null;
    setMascotRider(cue.idx % PART1_RIDERS.length);
    state.totgaActiveCard = {
      cue,
      card,
      enWrap,
      enBase,
      enSpan,
      wordEls,
      cachedPts: null,
      cachedStageKey: "",
      exiting: false,
      prevBeamX: 0,
      smoothBeamX: null
    };
  }

  function drawPortalVortex(ctx, x, y, radius, phase, colorInner, colorOuter) {
    if (radius <= 1) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 1.45);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    glow.addColorStop(0.32, colorInner);
    glow.addColorStop(0.7, colorOuter);
    glow.addColorStop(1, "rgba(120, 80, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.15, radius * 1.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twin swirling neon vortex arc rings + inner golden sparkle halo
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle = ring === 0
        ? "rgba(244, 114, 182, 0.96)"
        : (ring === 1 ? "rgba(103, 232, 249, 0.96)" : "rgba(253, 224, 71, 0.85)");
      ctx.lineWidth = ring === 0 ? 3.0 : (ring === 1 ? 2.2 : 1.5);
      const startA = phase * (ring === 0 ? 1.15 : (ring === 1 ? -1.55 : 2.1));
      ctx.beginPath();
      ctx.ellipse(x, y, radius * (0.64 + ring * 0.24), radius * (0.96 + ring * 0.26), 0, startA, startA + Math.PI * 1.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  function spawnSparkBurst(x, y, count, colorIce = false) {
    for (let k = 0; k < count; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 22 + Math.random() * 52;
      state.totgaDust.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: 1.35 + Math.random() * 2.2,
        life: 1,
        decay: 1.3 + Math.random() * 1.0,
        star: Math.random() < 0.5,
        ice: colorIce ? Math.random() < 0.7 : Math.random() < 0.25
      });
    }
  }

  function computeSyncedLyricState(active, t, stageRect) {
    const words = active.cue.words;
    const stageKey = `${Math.round(stageRect.width)}x${Math.round(stageRect.height)}`;
    let pts = active.cachedPts;
    if (!pts || active.cachedStageKey !== stageKey) {
      pts = active.wordEls.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - stageRect.left,
          cx: r.left - stageRect.left + r.width * 0.5,
          top: r.top - stageRect.top,
          bottom: r.bottom - stageRect.top,
          right: r.right - stageRect.left,
          cy: r.top - stageRect.top + r.height * 0.5,
          w: r.width
        };
      });
      if (pts.length && pts[0].w > 0) {
        active.cachedPts = pts;
        active.cachedStageKey = stageKey;
      }
    }
    if (!pts.length || pts[0].w <= 0) return null;

    const firstPt = pts[0];
    const lastPt = pts[pts.length - 1];
    const lineLeft = firstPt.left;
    const lineRight = lastPt.right;
    const totalLineW = Math.max(1, lineRight - lineLeft);

    let wIdx = 0;
    let beamX = lineLeft;
    if (t >= active.cue.singEnd) {
      wIdx = words.length - 1;
      beamX = lineRight;
    } else if (t <= active.cue.start) {
      wIdx = 0;
      beamX = lineLeft;
    } else {
      for (let i = 0; i < words.length; i++) {
        if (t >= words[i].start) wIdx = i;
      }
      const cur = words[wIdx];
      const pt = pts[wIdx];
      if (t <= cur.end) {
        const u = Math.max(0, Math.min(1, (t - cur.start) / Math.max(0.05, cur.end - cur.start)));
        beamX = pt.left + pt.w * u;
      } else {
        // Vocal pause between phrases: keep glowing head right at end of sung word until next phrase enters
        beamX = pt.right;
      }
    }

    const sweepPct = Math.max(0, Math.min(104, ((beamX - lineLeft) / totalLineW) * 100));
    return { pts, firstPt, lastPt, lineLeft, lineRight, totalLineW, wIdx, beamX, sweepPct };
  }

  function updateFlamingoAndPortals(active, sync, t, ctx, nowMs, dt, spawnAllowed) {
    const fl = els.flamingo;
    if (!fl) return;
    if (!active || active.exiting || !sync) {
      fl.hidden = true;
      state.totgaFlSpring = null;
      return;
    }

    const { pts, firstPt, lastPt, wIdx } = sync;
    const words = active.cue.words;
    const easeInOutSine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
    const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
    const easeInCubic = (u) => u * u * u;

    // Both portals sit neatly inside the glass card's left/right end-caps, cleanly separated from first & last letters
    const portalSameY = firstPt.cy;
    const entryPortalX = firstPt.left - 24;
    const exitPortalX = lastPt.right + 24;
    const spinPhase = nowMs * 0.0068;

    const isSinging = t >= active.cue.start && t <= active.cue.singEnd;
    if (isSinging) {
      if (wIdx !== state.totgaLastWordIdx) {
        if (state.totgaLastWordIdx >= 0 && active.wordEls[state.totgaLastWordIdx]) {
          active.wordEls[state.totgaLastWordIdx].classList.remove("is-active-word");
        }
        if (active.wordEls[wIdx]) active.wordEls[wIdx].classList.add("is-active-word");
        state.totgaLastWordIdx = wIdx;
        if (spawnAllowed) spawnSparkBurst(pts[wIdx].cx, pts[wIdx].top - 2, 6, wIdx % 2 === 0);
      }
    } else if (state.totgaLastWordIdx >= 0) {
      if (active.wordEls[state.totgaLastWordIdx]) {
        active.wordEls[state.totgaLastWordIdx].classList.remove("is-active-word");
      }
      state.totgaLastWordIdx = -1;
    }

    const preDur = Math.max(0.06, active.cue.start - active.cue.appear);
    const ep = t < active.cue.start
      ? Math.max(0, Math.min(1, (t - active.cue.appear) / preDur))
      : 1;
    const exitDur = Math.max(0.06, active.cue.end - active.cue.singEnd);
    const xp = t > active.cue.singEnd
      ? Math.max(0, Math.min(1, (t - active.cue.singEnd) / exitDur))
      : 0;

    // Refined vortex rings (10.5px rest → 16.5px flare) so they frame the lyrics cleanly without crowding
    const entryFlare = t < active.cue.start + 0.16
      ? Math.sin(Math.PI * Math.min(1, ep))
      : 0;
    const exitFlare = xp > 0 ? Math.sin(Math.PI * xp) : 0;

    drawPortalVortex(ctx, entryPortalX, portalSameY, 10.5 + 6.0 * entryFlare, spinPhase, "rgba(103, 232, 249, 0.56)", "rgba(244, 114, 182, 0.34)");
    drawPortalVortex(ctx, exitPortalX, portalSameY, 10.5 + 6.0 * exitFlare, -spinPhase, "rgba(192, 132, 252, 0.58)", "rgba(244, 114, 182, 0.36)");

    fl.hidden = false;
    let targetX = firstPt.cx;
    let targetY = firstPt.top;
    let targetSX = 1;
    let targetSY = 1;
    let targetRot = 0;
    let targetOp = 1;

    if (t < active.cue.start) {
      // Phase 1: Crisp eased pop-out from Entry Portal landing right on Word 0 at exact vocal onset
      if (spawnAllowed && Math.random() < 0.35) spawnSparkBurst(entryPortalX, portalSameY, 1, true);
      const ease = easeOutCubic(ep);
      targetX = entryPortalX + (firstPt.cx - entryPortalX) * ease;
      targetY = (portalSameY + 6) + (firstPt.top - (portalSameY + 6)) * ease - Math.sin(Math.PI * ep) * 14;
      const sc = 0.25 + 0.75 * easeOutCubic(Math.min(1, ep * 1.18));
      targetSX = sc * (1 + Math.sin(Math.PI * ep) * 0.06);
      targetSY = sc * (1 - Math.sin(Math.PI * ep) * 0.06);
      targetRot = (1 - ease) * -14;
      targetOp = Math.min(1, ep * 2.6);
    } else if (t > active.cue.singEnd) {
      // Phase 3: Smooth swoop into Exit Portal after last sung word completes
      if (spawnAllowed && Math.random() < 0.4) spawnSparkBurst(exitPortalX, portalSameY, 1, false);
      const dive = Math.min(1, xp / 0.88);
      const easeX = easeInOutSine(dive);
      targetX = lastPt.cx + (exitPortalX - lastPt.cx) * easeX;
      targetY = lastPt.top + ((portalSameY + 6) - lastPt.top) * easeX - Math.sin(Math.PI * dive) * 12;
      const sc = Math.max(0.06, 1 - easeInCubic(dive) * 0.92);
      targetSX = sc * (1 + Math.sin(Math.PI * dive) * 0.08);
      targetSY = sc * (1 - Math.sin(Math.PI * dive) * 0.08);
      targetRot = easeInOutSine(dive) * 24;
      targetOp = Math.max(0, 1 - Math.pow(Math.max(0, dive - 0.5) * 2.0, 1.5));
    } else {
      // Phase 2: Springy cartoon word-by-word parabolic hops locked to exact word onsets
      const curW = words[wIdx];
      const curPt = pts[wIdx];
      if (wIdx < pts.length - 1) {
        const nextW = words[wIdx + 1];
        const nextPt = pts[wIdx + 1];
        const gap = nextW.start - curW.end;
        const dist = Math.abs(nextPt.cx - curPt.cx);
        const arcH = Math.min(25, Math.max(11, dist * 0.34));

        if (gap > 0.26) {
          // Musical breath pause: gentle bounce settle on curW, then crisp hop landing onto nextW at nextW.start
          const hopDur = Math.min(0.28, gap * 0.68);
          const hopTakeoff = nextW.start - hopDur;
          if (t < hopTakeoff) {
            const floatBob = Math.sin((t - curW.start) * Math.PI * 2.2);
            targetX = curPt.cx;
            targetY = curPt.top - Math.abs(floatBob) * 3.2;
            targetSX = 1 + floatBob * 0.03;
            targetSY = 1 - floatBob * 0.03;
            targetRot = floatBob * -1.4;
          } else {
            const hopU = Math.max(0, Math.min(1, (t - hopTakeoff) / Math.max(0.06, hopDur)));
            const ex = easeInOutSine(hopU);
            const lift = Math.pow(Math.sin(Math.PI * hopU), 0.85);
            targetX = curPt.cx + (nextPt.cx - curPt.cx) * ex;
            targetY = curPt.top + (nextPt.top - curPt.top) * ex - lift * arcH;
            const sq = Math.cos(Math.PI * 2 * hopU) * 0.095;
            targetSX = 1 + sq;
            targetSY = 1 - sq;
            targetRot = -Math.sin(Math.PI * 2 * hopU) * 7.5;
          }
        } else {
          // Continuous rhythmic bounce from curW -> nextW with crisp landing squash & mid-air stretch
          const stepDur = Math.max(0.07, nextW.start - curW.start);
          const u = Math.max(0, Math.min(1, (t - curW.start) / stepDur));
          const ex = easeInOutSine(u);
          const lift = Math.pow(Math.sin(Math.PI * u), 0.85);
          targetX = curPt.cx + (nextPt.cx - curPt.cx) * ex;
          targetY = curPt.top + (nextPt.top - curPt.top) * ex - lift * arcH;
          const sq = Math.cos(Math.PI * 2 * u) * 0.095;
          targetSX = 1 + sq;
          targetSY = 1 - sq;
          targetRot = -Math.sin(Math.PI * 2 * u) * 7.0;
        }
      } else {
        // Last word of line: graceful soft celebratory hop settle
        const tailU = Math.max(0, Math.min(1, (t - curW.start) / Math.max(0.14, active.cue.singEnd - curW.start)));
        targetX = curPt.cx;
        targetY = curPt.top - Math.pow(Math.sin(Math.PI * tailU), 0.85) * 11;
        const sq = Math.cos(Math.PI * 2 * tailU) * 0.07;
        targetSX = 1 + sq;
        targetSY = 1 - sq;
        targetRot = -Math.sin(Math.PI * tailU) * 4.5;
      }
    }

    // Direct zero-lag analytical motion (C2-smooth sine curves guarantee butter-smooth 60-144Hz arcs)
    fl.style.opacity = targetOp.toFixed(3);
    fl.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0) scale(${targetSX.toFixed(3)}, ${targetSY.toFixed(3)}) rotate(${targetRot.toFixed(2)}deg)`;
  }

  function renderTotgaLyrics(tRaw, spawnAllowed) {
    if (!state.totgaMode || !els.lyricDock || !els.lyricCanvas || !els.mvStage) return;
    // Balanced +80ms paint anticipation (paired with -0.08s offset = dead-on 160ms vocal sync, zero early/late drift!)
    const TOTGA_SYNC_LEAD = 0.08;
    const t = spawnAllowed ? tRaw + TOTGA_SYNC_LEAD : tRaw;

    const cues = state.totgaLyricCues;
    const idx = findTotgaLyricIdx(t);
    if (idx !== state.totgaLastLyricIdx) {
      state.totgaLastLyricIdx = idx;
      if (idx >= 0) {
        mountTotgaLyricCard(cues[idx]);
      } else if (state.totgaActiveCard && !state.totgaActiveCard.exiting) {
        state.totgaActiveCard.exiting = true;
        state.totgaActiveCard.card.classList.add("is-exiting");
      }
    }

    const stageRect = els.mvStage.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.max(1, Math.round(stageRect.width * dpr));
    const targetH = Math.max(1, Math.round(stageRect.height * dpr));
    if (els.lyricCanvas.width !== targetW || els.lyricCanvas.height !== targetH) {
      els.lyricCanvas.width = targetW;
      els.lyricCanvas.height = targetH;
    }

    const ctx = els.lyricCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, stageRect.width, stageRect.height);

    const nowMs = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - (state.totgaDustLastAt || nowMs)) / 1000));
    state.totgaDustLastAt = nowMs;

    let sync = null;
    const active = state.totgaActiveCard;
    if (active) {
      if (active.exiting && t > active.cue.end + 0.35) {
        els.lyricDock.innerHTML = "";
        state.totgaActiveCard = null;
      } else {
        sync = computeSyncedLyricState(active, t, stageRect);
        if (sync) {
          // Zero-lag direct beam tracking locked cleanly to smooth monotonic audio clock
          active.smoothBeamX = sync.beamX;
          const smoothPct = Math.max(0, Math.min(104, ((active.smoothBeamX - sync.lineLeft) / sync.totalLineW) * 100));
          if (t >= active.cue.singEnd) {
            active.enSpan.classList.add("is-revealed");
          } else {
            active.enSpan.classList.remove("is-revealed");
            active.enSpan.style.setProperty("--sweep", `${smoothPct.toFixed(2)}%`);
          }

          // Clean laser-silk progress divider positioned 9px BELOW the English baseline (zero blob overlap on letters!)
          if (!active.exiting && t >= active.cue.appear && t <= active.cue.end) {
            const railY = sync.firstPt.bottom + 9;
            ctx.save();
            ctx.strokeStyle = "rgba(148, 197, 255, 0.22)";
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sync.lineLeft, railY);
            ctx.lineTo(sync.lineRight, railY);
            ctx.stroke();
            ctx.restore();
          }

          if (!active.exiting && t >= active.cue.start && t <= active.cue.singEnd) {
            const headX = active.smoothBeamX;
            const headY = sync.firstPt.bottom + 9;
            const fillW = Math.max(1, headX - sync.lineLeft);

            ctx.save();
            // Sleek sakura -> cyan -> gold silk progress bar cleanly underneath the sung portion
            const silkGrad = ctx.createLinearGradient(sync.lineLeft, headY, headX, headY);
            silkGrad.addColorStop(0, "rgba(244, 114, 182, 0.72)");
            silkGrad.addColorStop(0.65, "rgba(103, 232, 249, 0.92)");
            silkGrad.addColorStop(1, "rgba(254, 240, 138, 1)");
            ctx.strokeStyle = silkGrad;
            ctx.lineWidth = 2.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sync.lineLeft, headY);
            ctx.lineTo(headX, headY);
            ctx.stroke();

            // Refined soft glow + crisp 4-point diamond star cursor (never obscures letters!)
            ctx.globalCompositeOperation = "lighter";
            const aura = ctx.createRadialGradient(headX, headY, 0, headX, headY, 13);
            aura.addColorStop(0, "rgba(254, 249, 195, 0.85)");
            aura.addColorStop(0.45, "rgba(103, 232, 249, 0.34)");
            aura.addColorStop(1, "rgba(244, 114, 182, 0)");
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(headX, headY, 13, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fef9c3";
            ctx.beginPath();
            ctx.moveTo(headX, headY - 6.5);
            ctx.lineTo(headX + 2.1, headY - 1.8);
            ctx.lineTo(headX + 6.5, headY);
            ctx.lineTo(headX + 2.1, headY + 1.8);
            ctx.lineTo(headX, headY + 6.5);
            ctx.lineTo(headX - 2.1, headY + 1.8);
            ctx.lineTo(headX - 6.5, headY);
            ctx.lineTo(headX - 2.1, headY - 1.8);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            if (spawnAllowed && headX > active.prevBeamX + 2.2 && state.totgaDust.length < 28) {
              const count = fillW > 10 ? (Math.random() < 0.6 ? 2 : 1) : 1;
              for (let k = 0; k < count; k++) {
                state.totgaDust.push({
                  x: headX - Math.random() * 14,
                  y: headY + (Math.random() - 0.5) * 3,
                  vx: (Math.random() - 0.65) * 20,
                  vy: -12 - Math.random() * 18,
                  size: 1.0 + Math.random() * 1.4,
                  life: 0.85,
                  decay: 1.35 + Math.random() * 0.8,
                  star: Math.random() < 0.45,
                  ice: Math.random() < 0.5
                });
              }
            }
            active.prevBeamX = headX;
          }
        }
      }
    }

    updateFlamingoAndPortals(state.totgaActiveCard, sync, t, ctx, nowMs, dt, spawnAllowed);

    if (state.totgaDust.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = state.totgaDust.length - 1; i >= 0; i--) {
        const d = state.totgaDust[i];
        if (spawnAllowed) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.life -= d.decay * dt;
        }
        if (d.life <= 0) {
          state.totgaDust.splice(i, 1);
          continue;
        }
        const alpha = Math.pow(d.life, 1.35) * (0.72 + 0.28 * Math.sin(nowMs * 0.02 + i));
        ctx.fillStyle = d.ice
          ? `rgba(165, 232, 255, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();

        if (d.star && d.life > 0.3) {
          const arm = d.size * 2.8;
          ctx.strokeStyle = `rgba(235, 250, 255, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(d.x - arm, d.y);
          ctx.lineTo(d.x + arm, d.y);
          ctx.moveTo(d.x, d.y - arm);
          ctx.lineTo(d.x, d.y + arm);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  const SPECIAL_BASE = "";
  const GIFTS_BASE = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/";
  const FUNNY_BASE = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/";
  const EVIL_BASE = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/";
  const MATCH_BASE = "match-clips/";
  const FAM_BASE = "fam-clips/";
  const LETTERS_BASE = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/letters/";
  const SPECIAL_CLIPS = [
    { file: "special-200th-day.mp4", date: "Jan 10–11, 2026", title: "200th Day Celebration", from: "Milestone Live · 48× Timelapse & Cake", dur: 266.15, timelapseStart: 121.0, timelapseEnd: 151.13 },
    { file: "special-1st-anniversary.mp4", date: "Jun 20, 2026", title: "1st Anniversary Milestone", from: "One Year of LIVE · 27:06–30:07", dur: 181.0 },
    { file: "special-500th-day.mp4", date: "Oct 31 – Nov 1, 2026", title: "500th Day Celebration", from: "500 Days Cake & Gratitude", dur: 227.0 }
  ];
  const GIFTS_CLIPS = [
    { file: "Screen_Recording_20260622_085700_TikTok.mp4", date: "Jun 22, 2026", title: "Guardian's Pledge", from: "Josie Amaretto", dur: 49.6 },
    { file: "lv_0_20260809011137~2.mp4", srcOverride: "reframed-interstellar-tribute.mp4", date: "Aug 9, 2026", title: "Interstellar Tribute Edit", from: "Forest", dur: 29.1 },
    { file: "Screen_Recording_20260821_085222_TikTok.mp4", date: "Aug 21, 2026", title: "Strike a Pose", from: "Josie Amaretto", dur: 46.4 },
    { file: "2026_09_02_21_29_01_002.mp4", date: "Sep 2, 2026", title: "Arcane Card", from: "Hoya & Carlos", dur: 6.5 },
    { file: "Screen_Recording_20260911_095650_TikTok.mp4", srcOverride: "trimmed-clips/trim-g08-queen.mp4", subKey: "trim-g08-queen.mp4", date: "Sep 11, 2026", title: "Queen Statue & Galaxy", from: "Josie Amaretto", dur: 50.0 },
    { file: "Interstellar for YJ ajjushi.mp4", srcOverride: "trimmed-clips/trim-g09-interstellar.mp4", subKey: "trim-g09-interstellar.mp4", date: "Sep 12, 2026", title: "Interstellar & Lv. 34", from: "Wonton & Redbird", dur: 127.02 },
    { file: "lv_36.mp4", srcOverride: "trimmed-clips/trim-g10-lv36.mp4", subKey: "trim-g10-lv36.mp4", date: "Oct 8, 2026", title: "Lv. 36 Midnight Win vs. Roen", from: "Wonton, Josie & Hoya", dur: 175.02 },
    { file: "22265-compressed.mp4", date: "Oct 10, 2026", title: "Galaxy Snipe vs. Roen", from: "Won Moon", dur: 74.0 },
    { file: "2026_10_21_21_17_40.mp4", srcOverride: "trimmed-clips/trim-g12-munch.mp4", subKey: "trim-g12-munch.mp4", date: "Oct 21, 2026", title: "Munch Monster & Lv. 24", from: "Josie & Won Moon", dur: 43.0 },
    { file: "23367-compressed.mp4", date: "Oct 29, 2026", title: "Easy Peasy Clutch Win", from: "Won Moon", dur: 37.7 },
    { file: "Screen_Recording_20261031_125018_TikTok.mp4", srcOverride: "trimmed-clips/trim-g14-flylove.mp4", subKey: "trim-g14-flylove.mp4", date: "Oct 31, 2026", title: "Fly Love (19,999)", from: "Josie & Meowkus", dur: 52.0 },
    { file: "Screen_Recording_20261113_095037_TikTok.mp4", srcOverride: "trimmed-clips/trim-g16-hallasan.mp4", subKey: "trim-g16-hallasan.mp4", date: "Nov 13, 2026", title: "Winter Hallasan", from: "Josie & Seungwoo", dur: 80.0 },
    { file: "Screen_Recording_20261119_075457_TikTok.mp4", date: "Nov 19, 2026", title: "Gorgeous Galaxy", from: "Josie Amaretto", dur: 18.4 },
    { file: "Screen_Recording_20261127_085053_TikTok.mp4", date: "Nov 27, 2026", title: "Winter Lion & Valkyrie · LIVE Fest '26", from: "Josie, Jose & Bluebird", dur: 495.8 },
    { file: "2026_12_10_20_29_35.mp4", date: "Dec 10, 2026", title: "Wonton's Late Tarot Gift", from: "Won Moon", dur: 57.9 },
    { file: "2026_12_11 00_08 (5).mp4", date: "Dec 11, 2026", title: "TikTok Universe Drop (NEW GALLERY)", from: "Bluebird (철규)", dur: 13.0 },
    { file: "2026_12_11 00_08 (6).mp4", date: "Dec 11, 2026", title: "Lion Gift Gallery Unlock", from: "Bluebird (철규)", dur: 28.97 },
    { file: "Screen_Recording_20261211_083234_TikTok.mp4", date: "Dec 11, 2026", title: "Destiny's Revelation vs. Yumi", from: "Jose", dur: 59.79 },
    { file: "vault glove stage 1.mp4", date: "Dec 13, 2026", title: "Vault Glove Stage 1 · 83K Surge", from: "Hoya", dur: 28.28 },
    { file: "KakaoTalk_20261220_001924062.mp4", date: "Dec 20, 2026", title: "Love Flight ×2 Surge (43K)", from: "Bluebird (철규)", dur: 25.03 },
    { file: "KakaoTalk_20261220_001931104.mp4", date: "Dec 20, 2026", title: "Team Lv. 50 Love Flight (60K)", from: "Bluebird (철규)", dur: 45.08 }
  ];
  const FUNNY_CLIPS = [
    { file: "2025_12_29_20_56_18.mp4", date: "Dec 29, 2025", title: "Small Puppy Look & Cuteness", from: "Late 2025 LIVE", dur: 18.7 },
    { file: "20260308_221501.mp4", date: "Mar 8, 2026", title: "Pull-Up Challenge Try", from: "March LIVE", dur: 14.9 },
    { file: "2026_04_06_10_51_47.mp4", date: "Apr 6, 2026", title: "Handsome Personal Trainer?", from: "Essoo & Chess", dur: 28.4 },
    { file: "Screen_Recording_20260522_000149_TikTok.mp4", date: "May 22, 2026", title: "Midnight Dance Freakout", from: "May LIVE", dur: 32.51 },
    { file: "Screen_Recording_20260620_044208_TikTok.mp4", date: "Jun 20, 2026", title: "Male Streamer Excel Stream", from: "June LIVE", dur: 26.1 },
    { file: "2026_07_07_23_48_49.mp4", date: "Jul 7, 2026", title: "Not a Dancing Queen!", from: "July LIVE", dur: 29.18 },
    { file: "2026_07_08_23_48_02.mp4", date: "Jul 8, 2026", title: "Guess That Dance w/ Roen", from: "July LIVE", dur: 22.16 },
    { file: "2026_07_12_22_52_27.mp4", date: "Jul 12, 2026", title: "Dancing Like That Though", from: "July LIVE", dur: 15.34 },
    { file: "2026_07_19_18_01_1.mp4", date: "Jul 19, 2026", title: "Ghost Photo Door Prank!", from: "TTS & Door Scare", dur: 109.7 },
    { file: "2026_07_30_04_32_05.mp4", date: "Jul 30, 2026", title: "Wonton Calling Us Old?!", from: "Wonton Banter", dur: 13.2 },
    { file: "2026_07_31_01_52_52.mp4", date: "Jul 31, 2026", title: "Chair Screaming for Help + 1st Yr", from: "July Finale", dur: 151.22 },
    { file: "2026_07_31_14_19_54.mp4", date: "Jul 31, 2026", title: "Your Song, Wonton & YWM", from: "July Finale", dur: 147.66 },
    { file: "2026_08_01_14_20_11.mp4", date: "Aug 1, 2026", title: "Stealing Boyfriend & Answer", from: "Wonton Roast", dur: 18.2 },
    { file: "2026_08_05_03_02_30.mp4", date: "Aug 5, 2026", title: "Galaxy Fold Spoiler & PPL", from: "Wonton Banter", dur: 23.1 },
    { file: "2026_08_06_14_54_12.mp4", date: "Aug 6, 2026", title: "Am I a Neighborhood Punching Bag?!", from: "Bluebird & Wonton", dur: 19.2 },
    { file: "2026_08_25 01_35.mp4", srcOverride: "sleep-cam-fast.mp4", date: "Aug 25, 2026", title: "Sleeping on Stream + Rock Alarm", from: "50× YJ Speed → Last 15s Wakeup", dur: 27.0, fastForwardBeforeLastSec: 15, preAccelerated: true, fastLabel: "⏩ 50× YJ SLEEP CAM (12s)", normalLabel: "🔊 LAST 15s NORMAL!!" },
    { file: "22850-compressed.mp4", date: "Oct 22, 2026", title: "Eat Mild & Moon Sun's Knee", from: "Carlos & Moon Sun", dur: 44.7 },
    { file: "23363-compressed.mp4", date: "Oct 28, 2026", title: "First-Ever Draw Match", from: "Yumi Battle", dur: 66.0 },
    { file: "2026_11_06_00_29_39.mp4", date: "Nov 6, 2026", title: "A Whole New World Booster Fail", from: "Ullim Singing Battle", dur: 105.99 },
    { file: "2026_11_27_22_06_59.mp4", date: "Nov 27, 2026", title: "Am I Handsome? Sneaky Match!", from: "November LIVE", dur: 27.6 },
    { file: "YJ Power Up (1).mp4", date: "Dec 10, 2026", title: "POWER UP! & Shy Confession", from: "Seungwoo-jjing", dur: 40.1 }
  ];
  const EVIL_CLIPS = [
    { file: "2026_08_18_15_55_02.mp4", date: "Aug 18, 2026", title: "Prologue: 'Your Stream Is Boring?'", from: "Villain Origin Story · Wonton", dur: 46.19 },
    { file: "23361-compressed.mp4", date: "Oct 28, 2026", title: "Leon, Lion & MinJun", from: "Villain Won Moon", dur: 76.6 },
    { file: "23360-compressed.mp4", date: "Oct 28, 2026", title: "Lost by 1 Point w/ MinJun", from: "Villain Won Moon", dur: 56.2 },
    { file: "23364-compressed.mp4", srcOverride: "trimmed-clips/trim-e04-6winstreak.mp4", subKey: "trim-e04-6winstreak.mp4", date: "Oct 28, 2026", title: "6-Win Streak Snipe w/ Yumi", from: "Villain Won Moon", dur: 53.02 },
    { file: "23417-compressed.mp4", date: "Oct 29, 2026", title: "Last Match Before Midnight", from: "Villain Won Moon", dur: 33.8 },
    { file: "24077-compressed.mp4", date: "Nov 5, 2026", title: "Best of 3 Clutch Snipe w/ MinJun", from: "Villain Won Moon", dur: 63.3 },
    { file: "2026_11_05_23_54_27.mp4", date: "Nov 5, 2026", title: "Do Not Let Wonton Snipe!", from: "Villain Arc", dur: 26.2 },
    { file: "2026_11_06_01_18_28.mp4", date: "Nov 6, 2026", title: "Sing to Activate the Glove!", from: "Villain Won Moon", dur: 27.6 },
    { file: "2026_11_06_01_38_05.mp4", srcOverride: "trimmed-clips/trim-e09-lostmeaning.mp4", subKey: "trim-e09-lostmeaning.mp4", date: "Nov 6, 2026", title: "Betrayed by Wonton (Lost Meaning)", from: "Villain Won Moon", dur: 97.02 },
    { file: "2026_11_09_21_01_07.mp4", date: "Nov 9, 2026", title: "Wonton, I Love You Singing", from: "Villain Arc", dur: 17.8 },
    { file: "2026_11_23_21_46_54.mp4", date: "Nov 23, 2026", title: "Evil Biatch Wonton Snipe", from: "Villain Won Moon", dur: 36.7 }
  ];
  const MATCH_CLIPS = [
    {
      file: "match-01-teletubbies.mp4",
      srcOverride: "trimmed-clips/match-01-tele-4x.mp4",
      subKey: "match-01-tele-4x.mp4",
      date: "Aug 21 · Match 1",
      title: "Teletubbies 341K Knockout",
      from: "vs. Laa-Laa · 4× Opening → 1× Final Clutch",
      dur: 175.54,
      fastRanges: [[0, 52.52]],
      fastLabel: "⏩ 4× OPENING BUILDUP",
      normalLabel: "🔥 1× FINAL CLUTCH!!"
    },
    {
      file: "match-02-ace.mp4",
      srcOverride: "trimmed-clips/match-02-ace-4x.mp4",
      subKey: "match-02-ace-4x.mp4",
      date: "May 17, 2026",
      title: "1-Round Swan Showdown vs. Ace",
      from: "219,293 WIN · 4× Opening → 1× Final Clutch",
      dur: 171.04,
      fitCover: true,
      fastRanges: [[0, 49.02]],
      fastLabel: "⏩ 4× OPENING BUILDUP",
      normalLabel: "🔥 1× FINAL CLUTCH!!"
    },
    {
      file: "match-03-po.mp4",
      srcOverride: "trimmed-clips/match-03-po-4x.mp4",
      subKey: "match-03-po-4x.mp4",
      date: "Aug 19, 2026",
      title: "3-Round Clash vs. P.O (WIN ×34)",
      from: "377K Peak · 4× Opening → 1× Clutch (All 3 Rounds)",
      dur: 464.90,
      fastRanges: [[0, 52.00], [143.53, 195.18], [298.71, 350.35]],
      fastLabel: "⏩ 4× ROUND BUILDUP",
      normalLabel: "🔥 1× FINAL CLUTCH!!"
    }
  ];
  const FAM_CLIPS = [
    { file: "fam-12-expired-food.mp4",       date: "Oct 24, 2026", title: "Debate Court: 'YoungJay's Expired Food Specimens!'", from: "Flam Fam Jackbox Night #1", dur: 96.0 },
    { file: "fam-14-bluebird-rich.mp4",      date: "Oct 25, 2026", title: "Match on This! Round 2: 'YJ's Room → Bluebird = RICH!!' (Full)", from: "Flam Fam Jackbox Night #2", dur: 569.5 },
    { file: "fam-15-mr-clean-panic.mp4",     date: "Oct 25, 2026", title: "Word Sort Panic: 'SEND IT TO ME, JOSIE!!'",          from: "Flam Fam Jackbox Night #2", dur: 43.0 },
    { file: "fam-16-ghost-reject.mp4",       date: "Oct 25, 2026", title: "Monster Seeking Monster: Vengeful Ghost Rejection",  from: "Flam Fam Jackbox Night #2", dur: 34.0 },
    { file: "fam-02-grammar-panic.mp4",      date: "Nov 1, 2026",  title: "Grammar Panic: 'Response Is a Verb?!'",              from: "Flam Fam Jackbox Night #3", dur: 46.0 },
    { file: "fam-04-bomb-boom.mp4",          date: "Nov 8, 2026",  title: "Bomb Corp Panic: 'Just Cut 5-3-1!'",                 from: "Flam Fam Jackbox Night #4", dur: 44.0 },
    { file: "fam-09-jd-levelup.mp4",         srcOverride: "trimmed-clips/trim-f15-levelup.mp4", subKey: "trim-f15-levelup.mp4", date: "Dec 5, 2026", title: "Just Dance: 'YoungJay's Level Up!' (Full Song)", from: "Flam Fam Just Dance Night", dur: 238.02 },
    { file: "fam-11-jd-boys.mp4",            srcOverride: "trimmed-clips/trim-f18-boys.mp4", subKey: "trim-f18-boys.mp4", date: "Dec 5, 2026", title: "Just Dance: 'Boys' — Lizzo (Full Song)", from: "Flam Fam Just Dance Night", dur: 195.0 }
  ];
  const LETTERS_CLIPS = [
    // ---- AI-VOICED LETTERS FIRST (1–6) ----
    {
      file: "emmanuel-letter-ai.mp3",
      date: "Dec 2026",
      title: "Letter from Emmanuel (AI Voice)",
      from: "Emmanuel · Raise the Probability for Dinner Dates",
      sender: "Emmanuel",
      senderTag: "AI-Read Letter · Team Flamingo",
      signOff: "Love, Emmanuel 🎮♊🦩",
      stamp: "AIR MAIL · AI VOICE",
      seal: "🎮",
      accent: "#34d399",
      accent2: "#38bdf8",
      glowA: "rgba(52, 211, 153, 0.24)",
      glowB: "rgba(56, 189, 248, 0.20)",
      primaryLang: "en",
      dur: 12.88,
      isLetter: true
    },
    {
      file: "norihobbit-letter-ai.mp3",
      date: "Dec 2026",
      title: "Letter from Norihobbit (AI Voice)",
      from: "Norihobbit · Love You Always to the Moon",
      sender: "Norihobbit",
      senderTag: "AI-Read Letter · The Shire & Flam Fam",
      signOff: "Love you always to the moon — Norihobbit 🌙🌿",
      stamp: "AIR MAIL · THE SHIRE",
      seal: "🌿",
      avatar: "fam-rider-hobbit.png",
      accent: "#4ade80",
      accent2: "#facc15",
      glowA: "rgba(74, 222, 128, 0.24)",
      glowB: "rgba(250, 204, 21, 0.20)",
      primaryLang: "en",
      dur: 29.07,
      isLetter: true
    },
    {
      file: "haley-letter-ai.mp3",
      date: "Dec 2026",
      title: "Letter from Haley (AI Voice)",
      from: "Haley · Keeping Me Company Every Morning",
      sender: "Haley",
      senderTag: "AI-Read Letter · Flamingo Family",
      signOff: "Love you so much Youngjay! — Haley 🐯",
      stamp: "AIR MAIL · AI VOICE",
      seal: "🐯",
      avatar: "fam-rider-tiger.png",
      accent: "#fb923c",
      accent2: "#4ade80",
      glowA: "rgba(251, 146, 60, 0.25)",
      glowB: "rgba(74, 222, 128, 0.18)",
      primaryLang: "en",
      dur: 40.58,
      isLetter: true
    },
    {
      file: "carlos-letter-ai.mp3",
      date: "Dec 2026",
      title: "Letter from Carlos (AI Voice)",
      from: "Carlos · Wishing You Endless Joy in 2027",
      sender: "Carlos",
      senderTag: "AI-Read Letter · Team Flamingo",
      signOff: "Wishing you endless joy! — Carlos 🐉",
      stamp: "AIR MAIL · AI VOICE",
      seal: "🐉",
      avatar: "fam-rider-dragon.png",
      accent: "#4ade80",
      accent2: "#fde047",
      glowA: "rgba(74, 222, 128, 0.25)",
      glowB: "rgba(250, 204, 21, 0.20)",
      primaryLang: "en",
      dur: 46.78,
      isLetter: true
    },
    {
      file: "hoya-letter-ai.mp3",
      date: "Dec 2026",
      title: "Letter from Hoya (호야 형 · AI Voice)",
      from: "Hoya · 7+ Years Subscriber & Close Hyung",
      sender: "Hoya (호야)",
      senderTag: "7년 구독자이자 친한 형 · Team Flamingo",
      signOff: "언제나 너를 아끼는 구독자이자 친한 형이 — 호야 🐺",
      stamp: "AIR MAIL · 7 YEARS",
      seal: "🐺",
      avatar: "fam-rider-hoya.png?v=2",
      accent: "#cbd5e1",
      accent2: "#38bdf8",
      glowA: "rgba(203, 213, 225, 0.26)",
      glowB: "rgba(56, 189, 248, 0.22)",
      primaryLang: "ko",
      dur: 64.88,
      isLetter: true
    },
    {
      file: "cas-letter-ai.mp3",
      date: "Dec 30, 2026",
      title: "Letter from Cas (카스 · AI Voice)",
      from: "Cas · Future PhD & Forever Cheerleader",
      sender: "Cas (카스)",
      senderTag: "AI-Read Letter · Team Flamingo",
      signOff: "저도 항상 응원하고 있을게요! — 카스가 🎻🦩",
      stamp: "AIR MAIL · KOREA",
      seal: "🎻",
      avatar: "fam-rider-cas.png",
      accent: "#60a5fa",
      accent2: "#f472b6",
      glowA: "rgba(96, 165, 250, 0.26)",
      glowB: "rgba(244, 114, 182, 0.22)",
      primaryLang: "ko",
      dur: 45.71,
      isLetter: true
    },
    // ---- REAL VOICE AUDIO LETTERS NEXT (7–14) ----
    {
      file: "bran messege.mp3.mp3",
      date: "Dec 2026",
      title: "Letter from Bran",
      from: "Bran · Silently Supporting & Loudly Commenting",
      sender: "Bran",
      senderTag: "Silently Supporting · Loudly Commenting",
      signOff: "Merry Christmas & Happy New Year — Bran",
      stamp: "AIR MAIL · TEAM FLAMINGO",
      seal: "🎄",
      accent: "#fbbf24",
      accent2: "#fb7185",
      glowA: "rgba(251, 191, 36, 0.24)",
      glowB: "rgba(251, 113, 133, 0.18)",
      primaryLang: "en",
      dur: 74.06,
      isLetter: true
    },
    {
      file: "josie.mp3",
      date: "Dec 2026",
      title: "Letter from Josie",
      from: "Josie · Save Up For That $1,000 Texas Date",
      sender: "Josie",
      senderTag: "Texas · Team Flamingo",
      signOff: "Love, Josie ♥",
      stamp: "AIR MAIL · TEXAS",
      seal: "💌",
      avatar: "fam-rider-princess.png?v=2",
      accent: "#f472b6",
      accent2: "#fbbf24",
      glowA: "rgba(244, 114, 182, 0.24)",
      glowB: "rgba(251, 191, 36, 0.18)",
      primaryLang: "en",
      dur: 35.73,
      isLetter: true
    },
    {
      file: "kendall-letter.mp3",
      date: "Dec 2026",
      title: "Letter from Kendall",
      from: "Kendall · Full of Love, Your Friend",
      sender: "Kendall",
      senderTag: "Your Friend · College Era",
      signOff: "Full of love, your friend, Kendall ♥",
      stamp: "AIR MAIL · SPECIAL DELIVERY",
      seal: "💜",
      avatar: "fam-rider-dog.png",
      accent: "#c084fc",
      accent2: "#f472b6",
      glowA: "rgba(192, 132, 252, 0.25)",
      glowB: "rgba(244, 114, 182, 0.18)",
      primaryLang: "en",
      dur: 66.15,
      isLetter: true
    },
    {
      file: "블루버드 인사말.m4a",
      date: "Dec 2026",
      title: "Letter from Bluebird (블루버드)",
      from: "Bluebird · Flamingo Family Forever",
      sender: "Bluebird (블루버드)",
      senderTag: "블루버드 · 팀 플라밍고",
      signOff: "영제이 Love You · 해피 뉴 이어! — 블루버드",
      stamp: "AIR MAIL · KOREA",
      seal: "💙",
      avatar: "fam-rider-bluebird.png",
      accent: "#38bdf8",
      accent2: "#818cf8",
      glowA: "rgba(56, 189, 248, 0.25)",
      glowB: "rgba(129, 140, 248, 0.20)",
      primaryLang: "ko",
      dur: 40.87,
      isLetter: true
    },
    {
      file: "tp-letter.mp3",
      date: "Dec 2026",
      title: "Letter from TP",
      from: "TP · Thank You for Creating a Safe Space",
      sender: "TP",
      senderTag: "Flamingo Family · 8 Months Together",
      signOff: "I really appreciate you — Love, TP ✨",
      stamp: "AIR MAIL · TEAM FLAMINGO",
      seal: "✨",
      avatar: "fam-rider-sparkle.png",
      accent: "#facc15",
      accent2: "#f43f5e",
      glowA: "rgba(250, 204, 21, 0.26)",
      glowB: "rgba(244, 63, 94, 0.20)",
      primaryLang: "en",
      dur: 67.51,
      isLetter: true
    },
    {
      file: "forest-letter.mp3",
      date: "Dec 2026",
      title: "Letter from Forest",
      from: "Forest · Overwhelmed With Joy & Gratitude",
      sender: "Forest",
      senderTag: "Merry Christmas · Flamingo Family",
      signOff: "Love you all! — Forest 🌲💚",
      stamp: "AIR MAIL · HOLIDAY SPECIAL",
      seal: "🌲",
      accent: "#10b981",
      accent2: "#6ee7b7",
      glowA: "rgba(16, 185, 129, 0.25)",
      glowB: "rgba(110, 231, 183, 0.18)",
      primaryLang: "en",
      dur: 75.56,
      isLetter: true
    },
    {
      file: "moonsun-letter.mp3",
      date: "Dec 2026",
      title: "Letter from Moon Sun (문썬)",
      from: "Moon Sun · Adorable Maknae of IKUK Room",
      sender: "Moon Sun (문썬)",
      senderTag: "사랑스러운 막내 김문선 · Team Flamingo",
      signOff: "내년엔 더 멋진 모습으로! 빠잉 — 김문선 🐼🎄",
      stamp: "AIR MAIL · KOREA",
      seal: "🐼",
      avatar: "fam-rider-redpanda.png",
      accent: "#f97316",
      accent2: "#fef08a",
      glowA: "rgba(249, 115, 22, 0.26)",
      glowB: "rgba(239, 68, 68, 0.20)",
      primaryLang: "ko",
      dur: 82.62,
      isLetter: true
    },
    {
      file: "Lexia X-mas for YJ.m4a",
      date: "Dec 2026",
      title: "Letter from Lexia",
      from: "Lexia · 365 Days in Flamingo Family",
      sender: "Lexia",
      senderTag: "365 Days · Road to Lv. 50",
      signOff: "Merry Christmas & Love you! — Lexia ❄️",
      stamp: "AIR MAIL · 365 DAYS",
      seal: "❄️",
      avatar: "fam-rider-sloth.png",
      accent: "#fb7185",
      accent2: "#7dd3fc",
      glowA: "rgba(251, 113, 133, 0.25)",
      glowB: "rgba(125, 211, 252, 0.22)",
      primaryLang: "en",
      dur: 63.83,
      isLetter: true
    },
    // ---- WONTON'S DIRECTOR LETTER LAST (15) ----
    {
      file: "wonton-letter.mp3",
      date: "Dec 29, 2026",
      title: "Letter from Wonton (완탄)",
      from: "Wonton · Your #1 Villain & 2026 Recap Director",
      sender: "Wonton (완탄)",
      senderTag: "2026 Recap Director · 102× #1 Tapper",
      signOff: "Always cheering for you — Wonton (완탄) 🌙🦩",
      stamp: "DIRECTOR'S LETTER · 2026",
      seal: "🌙",
      avatar: "fam-rider-moon.png?v=2",
      accent: "#fde047",
      accent2: "#c084fc",
      glowA: "rgba(250, 204, 21, 0.28)",
      glowB: "rgba(192, 132, 252, 0.24)",
      primaryLang: "en",
      dur: 293.82,
      isLetter: true
    }
  ];
  const GIFTS_TOTAL_SEC = GIFTS_CLIPS.reduce((sum, g) => sum + g.dur, 0);
  const SEQ_PARTS = {
    special: {
      base: SPECIAL_BASE,
      clips: SPECIAL_CLIPS,
      kicker: "PART II · SPECIAL DAYS",
      cardKicker: "CHAPTER II · MILESTONES",
      cardTitle: "SPECIAL DAYS & ANNIVERSARIES",
      cardSub: "200th Day, 1st Anniversary & 500 Days together.",
      counterLine: "Anniversary Vault 🎉",
      hookKo: "함께 걸어온 200일, 1주년, 그리고 500일의 기적...",
      hookEn: "200 days, 1st anniversary, and 500 days together.",
      fromPrefix: "",
      hudClass: "is-special",
      cardClass: "is-special",
      collageChapters: ["jan", "jun", "oct"],
      nextPart: "gifts",
      finishLabel: "Part III ⏭"
    },
    gifts: {
      base: GIFTS_BASE,
      clips: GIFTS_CLIPS,
      kicker: "PART III · GIFT VAULT",
      cardKicker: "CHAPTER III · UNLOCKED",
      cardTitle: "GIFTS & MILESTONES",
      cardSub: "Zero budgeting allowed. Watch Team Flamingo nuke wallets in 4K.",
      counterLine: "Wallet Damage Verified 💸",
      hookKo: "밤늦은 배틀부터 숨 멎는 선물 드랍까지...",
      hookEn: "Wait... look how hard Team Flamingo showed up all year.",
      fromPrefix: "Gifted by ",
      hudClass: "",
      cardClass: "is-gifts",
      collageChapters: ["feb", "sep", "nov"],
      nextPart: "match",
      finishLabel: "Part IV ⏭"
    },
    match: {
      base: MATCH_BASE,
      clips: MATCH_CLIPS,
      kicker: "PART IV · MATCH ARENA",
      cardKicker: "CHAPTER IV · ARENA MODE",
      cardTitle: "THE BIG MATCHES",
      cardSub: "Multiplier surges, 341K knockouts, Swan showdowns, and 34-win streak warfare.",
      counterLine: "Match Arena ⚔️",
      hookKo: "34연승 타이틀전부터 34만 점 대승까지... 레전드 빅매치 모음.",
      hookEn: "From 341K knockouts to 34-win streak warfare — the biggest battles of 2026.",
      fromPrefix: "",
      hudClass: "is-match",
      cardClass: "is-match",
      collageChapters: ["may", "aug", "oct"],
      nextPart: "funny",
      finishLabel: "Part V ⏭"
    },
    funny: {
      base: FUNNY_BASE,
      clips: FUNNY_CLIPS,
      kicker: "PART V · FUNNY CLIPS",
      cardKicker: "CHAPTER V · PLOT TWIST",
      cardTitle: "FUNNY & UNFILTERED",
      cardSub: "Zero context. Zero braincells left. 100% certified YoungJay panic.",
      counterLine: "Embarrassment Level: MAX 😂",
      hookKo: "잠깐만... 진지하기만 할 줄 알았지?!",
      hookEn: "Hold up... you really thought this recap was all serious?!",
      fromPrefix: "",
      hudClass: "is-funny",
      cardClass: "is-funny",
      collageChapters: ["may", "jul", "aug"],
      nextPart: "evil",
      finishLabel: "Part VI ⏭"
    },
    evil: {
      base: EVIL_BASE,
      clips: EVIL_CLIPS,
      kicker: "PART VI · VILLAIN ARC",
      cardKicker: "CHAPTER VI · INTERCEPTED",
      cardTitle: "WONTON THE VILLAIN",
      cardSub: "Plot armor deleted. Win streaks executed. Blame Wonton for all of this.",
      counterLine: "Wonton Menace Logged 😈",
      hookKo: "모든 히어로에겐 빌런이 있지... 연승 저격수 완탄.",
      hookEn: "Every hero needs a villain... cue Wonton ending win streaks.",
      fromPrefix: "",
      hudClass: "is-evil",
      cardClass: "is-evil",
      collageChapters: ["oct", "nov", "dec"],
      nextPart: "fam",
      finishLabel: "Part VII ⏭"
    },
    fam: {
      base: FAM_BASE,
      clips: FAM_CLIPS,
      kicker: "PART VII · FAM GAME NIGHT",
      cardKicker: "CHAPTER VII · DISCORD CHAOS",
      cardTitle: "FLAM FAM GAME NIGHTS",
      cardSub: "Bomb defusal panic, courtroom interrogations, and Just Dance Zumba chaos.",
      counterLine: "Game Night Chaos 🎮",
      hookKo: "폭탄 해체부터 잭박스, 저스트 댄스까지... 플램팸 게임 나이트 하이라이트!",
      hookEn: "Jackbox panic, courtroom drama, and Just Dance chaos — Flam Fam after hours!",
      fromPrefix: "",
      hudClass: "is-fam",
      cardClass: "is-fam",
      collageChapters: ["nov", "dec", "oct"],
      nextPart: "letters",
      finishLabel: "Part VIII ⏭"
    },
    letters: {
      base: LETTERS_BASE,
      clips: LETTERS_CLIPS,
      kicker: "PART VIII · 🎄 CHRISTMAS LETTERS",
      cardKicker: "CHAPTER VIII · 🎅 CHRISTMAS DELIVERY",
      cardTitle: "🎄 LETTERS FROM TEAM FLAMINGO 🎁",
      cardSub: "Heartfelt Christmas voice letters flying across the miles on Santa's sleigh.",
      counterLine: "Christmas Mail Delivered 🎁",
      hookKo: "산타 썰매를 타고 멀리서 날아온 팀 플라밍고의 크리스마스 편지들...",
      hookEn: "Merry Christmas! Voice letters flying across the miles — from our Flamingo Family to you.",
      fromPrefix: "",
      hudClass: "is-letters",
      cardClass: "is-letters",
      collageChapters: ["dec", "oct", "sep"],
      nextPart: "wwtbam",
      finishLabel: "Part IX ⏭"
    }
  };

  // Timed Director's Cut editorial commentary callouts shown in the top-right badge during key clips
  const DIRECTOR_CALLOUTS = {
    "special-200th-day.mp4": [
      { start: 118, end: 121.5, tag: "🎞️ FADE OUT", text: "Fast-Forwarding to Cake Reveal...", tone: "gift" },
      { start: 121.5, end: 151, tag: "⏩ 48× WII", text: "24 Minutes in 30 Seconds!", tone: "gift" },
      { start: 151.5, end: 170, tag: "🎂 200TH DAY", text: "Flamingo 200-Day Cake Live!", tone: "gift" }
    ],
    "special-1st-anniversary.mp4": [
      { start: 4, end: 24, tag: "🎉 1 YEAR", text: "365 Days on TikTok LIVE!", tone: "gift" }
    ],
    "special-500th-day.mp4": [
      { start: 4, end: 24, tag: "🎊 500 DAYS", text: "500-Day Cake & Team Flamingo!", tone: "gift" },
      { start: 222, end: 227, tag: "✨ FADE OUT", text: "Closing 500th Day Celebration...", tone: "gift" }
    ],
    "Interstellar for YJ ajjushi.mp4": [
      { start: 10, end: 28, tag: "🚀 GIFT ALERT", text: "WONTON DROPS INTERSTELLAR!", tone: "gift" },
      { start: 170, end: 198, tag: "😭 WISHLIST", text: "5-Year Dream Gift Unlocked", tone: "gift" }
    ],
    "lv_36.mp4": [
      { start: 165, end: 196, tag: "🔥 LAST SECOND", text: "ZERO-SECOND CLUTCH vs. ROEN!", tone: "gift" },
      { start: 360, end: 396, tag: "🏆 MILESTONE", text: "LEVEL 36 UNLOCKED!", tone: "gift" }
    ],
    "Screen_Recording_20261127_085053_TikTok.mp4": [
      { start: 28, end: 45, tag: "🦁 WINTER LION", text: "PINK COWBOY DROPS WINTER KING (29,999)!!", tone: "gift" },
      { start: 100, end: 145, tag: "✨ LIVE FEST '26", text: "VALKYRIE REACTION · DOUBLE POINTS!", tone: "gift" }
    ],
    "2026_07_19_18_01_1.mp4": [
      { start: 2, end: 15, tag: "👻 PRANK ALERT", text: "GHOST DOOR JUMP-SCARE!!", tone: "lol" },
      { start: 84, end: 99, tag: "🤖 TTS TROLL", text: "Chat Dopamine Spiking lol", tone: "lol" }
    ],
    "2026_07_31_01_52_52.mp4": [
      { start: 4, end: 22, tag: "💃 IDOL ERA", text: "K-Pop Girl Group Choreo ON", tone: "lol" },
      { start: 90, end: 118, tag: "🎤 SOLO STAGE", text: "RuPaul-Level Lip Sync Energy", tone: "lol" }
    ],
    "fam-12-expired-food.mp4": [
      { start: 11.5, end: 22.0, tag: "🧪 EXPIRED", text: "10-DAY FRIDGE SCIENCE EXPERIMENT!", tone: "lol" },
      { start: 54.0, end: 64.0, tag: "🏛️ DEFENSE", text: "ARCHAEOLOGICAL SPECIMENS!!", tone: "lol" }
    ],
    "fam-14-bluebird-rich.mp4": [
      { start: 23.0, end: 33.0, tag: "💙 EXPOSED", text: "BLUEBIRD = 100% RICH!!", tone: "gift" }
    ],
    "fam-15-mr-clean-panic.mp4": [
      { start: 12.0, end: 20.8, tag: "📢 PANIC", text: "SEND IT TO ME JOSIE!!", tone: "lol" }
    ],
    "fam-16-ghost-reject.mp4": [
      { start: 15.2, end: 28.5, tag: "👻 GHOSTED", text: "INSTANT VENGEFUL GHOST REJECTION!", tone: "lol" }
    ],
    "fam-17-alien-button.mp4": [
      { start: 5.0, end: 11.5, tag: "👽 BETRAYAL", text: "SOMEBODY PUSHED NO!!", tone: "lol" }
    ],
    "fam-04-bomb-boom.mp4": [
      { start: 17.5, end: 25.5, tag: "💥 BOOM", text: "5-3-1 PANIC DETONATION!", tone: "lol" }
    ],
    "fam-07-trash-panda.mp4": [
      { start: 30.5, end: 49.0, tag: "🦝 GUILTY", text: "BROCCOLI CHEESE SOUP CONFESSION!", tone: "lol" }
    ],
    "fam-09-jd-levelup.mp4": [
      { start: 10.5, end: 29.5, tag: "🕺 YJ ANTHEM", text: "YOUNGJAY'S LEVEL UP ON JUST DANCE!", tone: "gift" }
    ],
    "fam-11-jd-boys.mp4": [
      { start: 196.0, end: 214.0, tag: "👑 VOGUING QUEEN", text: "JOSIE WINS 'BOYS' BY LIZZO!!", tone: "gift" }
    ],
    "2026_08_05_03_02_30.mp4": [
      { start: 0, end: 14, tag: "🤐 SPOILER?", text: "Galaxy Fold Leak Moment", tone: "lol" }
    ],
    "2026_08_25 01_35.mp4": [
      { start: 16.5, end: 26.5, tag: "🔊 WAKEUP!", text: "ROCK ALARM AT FULL BLAST!!", tone: "lol" }
    ],
    "2026_11_06_00_29_39.mp4": [
      { start: 15, end: 42, tag: "🎵 DUET FAIL", text: "A Whole New World... Sort Of", tone: "lol" },
      { start: 75, end: 98, tag: "⚡ BOOSTER +0", text: "404: Boosted Points Not Found", tone: "lol" }
    ],
    "YJ Power Up (1).mp4": [
      { start: 0, end: 16, tag: "⚡ POWER UP!", text: "Peak Flamingo Dance Energy!", tone: "lol" }
    ],
    "23364-compressed.mp4": [
      { start: 28, end: 44, tag: "😈 STREAK SNIPED", text: "6-Win Streak Ended by Wonton!", tone: "evil" },
      { start: 62, end: 75, tag: "🚫 GROUNDED", text: "\"SO EVIL! YOU ARE GROUNDED!\"", tone: "evil" }
    ],
    "23360-compressed.mp4": [
      { start: 14, end: 30, tag: "😭 1 POINT?!", text: "Lost By Literally One Point...", tone: "evil" }
    ],
    "2026_11_05_23_54_27.mp4": [
      { start: 0, end: 14, tag: "🚨 CODE RED", text: "\"DO NOT LET WONTON IN!\"", tone: "evil" }
    ],
    "2026_11_06_01_18_28.mp4": [
      { start: 10, end: 21, tag: "🎤 VOICE LOCK", text: "\"Sing To Activate The Glove!\"", tone: "evil" }
    ],
    "2026_11_06_01_38_05.mp4": [
      { start: 16, end: 24, tag: "😱 SNIPE DETECTED", text: "\"OH— WONTON!!\"", tone: "evil" },
      { start: 80, end: 92, tag: "💀 DRAMATIC YJ", text: "\"Lost The Meaning Of Life...\"", tone: "evil" },
      { start: 151, end: 161, tag: "🔪 BETRAYAL", text: "\"Betrayed By My Team Member!\"", tone: "evil" }
    ],
    "2026_11_23_21_46_54.mp4": [
      { start: 26, end: 34, tag: "😈 VILLAIN QUEEN", text: "\"Wonton Thank You — Evil Biatch!!\"", tone: "evil" }
    ],
    "match-01-teletubbies.mp4": [
      { start: 2, end: 14, tag: "⚔️ MATCH START", text: "Teletubbies Bowl vs. ×10 Streak!", tone: "match-bell" },
      { start: 27, end: 41, tag: "⚡ ×2 GLOVES", text: "First Gift ×2 Surge Ignites!", tone: "match-boost" },
      { start: 230, end: 247, tag: "🥊 ×5 STORM", text: "Gucci Glove ×5 Chain → 330K!!", tone: "match-boost" },
      { start: 324, end: 332, tag: "🏆 341K KO!", text: "WIN ×2 · +304K Sinkhole Victory!", tone: "match-win" }
    ],
    "match-02-ace.mp4": [
      { start: 2, end: 14, tag: "⚔️ 1-ROUND WAR", text: "One Match Showdown vs. Ace!", tone: "match-bell" },
      { start: 160, end: 176, tag: "⚡ ×2 UNLOCKED", text: "Ammo Unleashed — 17K → 161K!", tone: "match-boost" },
      { start: 300, end: 317, tag: "🦢 SWAN CLUTCH", text: "Hoya 170K MVP · Popular No. 1!", tone: "match-win" }
    ],
    "match-03-po.mp4": [
      { start: 2, end: 15, tag: "⚔️ WIN ×32", text: "Flamingo Entrance vs. P.O!", tone: "match-bell" },
      { start: 291, end: 299, tag: "🥇 R1 WIN ×33", text: "190K R1 Victory!", tone: "match-win" },
      { start: 540, end: 560, tag: "🚀 R2 377K!!", text: "WIN ×34 Nuclear War!", tone: "match-win" },
      { start: 916, end: 930, tag: "😱 UPSET SCREAM", text: "169K vs 191K Ends Streak (Daily #1)", tone: "match-drama" }
    ],
    "YJ penalty match (2R+3R) 19_10_2026.mp4": [
      { start: 8, end: 22, tag: "⚔️ PENALTY RULES", text: "4-Way: Last Place Wears Funny Filter!", tone: "match-bell" },
      { start: 252, end: 268, tag: "🎭 PENALTY TIME", text: "Gingerbread Filter + Dance!", tone: "match-drama" },
      { start: 546, end: 564, tag: "🔥 TRIPLE ×3", text: "José & Bluebird Surge to 1st!", tone: "match-boost" },
      { start: 1562, end: 1580, tag: "🤯 CAMEO ALERT", text: "\"YUMI UP!!\" Post-Match Shock!", tone: "match-drama" }
    ],
    // 2-Hour Director's Cut remapped callouts
    "trim-g09-interstellar.mp4": [
      { start: 1, end: 11, tag: "🚀 GIFT ALERT", text: "WONTON DROPS INTERSTELLAR!", tone: "gift" },
      { start: 30, end: 48, tag: "😭 WISHLIST", text: "5-Year Dream Gift Unlocked", tone: "gift" }
    ],
    "trim-g10-lv36.mp4": [
      { start: 120, end: 139, tag: "🔥 LAST SECOND", text: "ZERO-SECOND CLUTCH vs. ROEN!", tone: "gift" },
      { start: 141, end: 168, tag: "🏆 MILESTONE", text: "LEVEL 36 UNLOCKED!", tone: "gift" }
    ],
    "trim-g18-valkyrie.mp4": [
      { start: 5, end: 45, tag: "✨ LIVE FEST '26", text: "VALKYRIE DROP · DOUBLE POINTS!", tone: "gift" }
    ],
    "trim-f03-matchonthis.mp4": [
      { start: 19.0, end: 29.0, tag: "💙 EXPOSED", text: "BLUEBIRD = 100% RICH!!", tone: "gift" }
    ],
    "trim-f15-levelup.mp4": [
      { start: 0.5, end: 9.0, tag: "🕺 YJ ANTHEM", text: "YOUNGJAY'S LEVEL UP ON JUST DANCE!", tone: "gift" }
    ],
    "trim-f18-boys.mp4": [
      { start: 168.0, end: 186.0, tag: "👑 VOGUING QUEEN", text: "JOSIE WINS 'BOYS' BY LIZZO!!", tone: "gift" }
    ],
    "trim-e04-6winstreak.mp4": [
      { start: 0.5, end: 12.0, tag: "😈 STREAK SNIPED", text: "6-Win Streak Ended by Wonton!", tone: "evil" },
      { start: 28.0, end: 41.0, tag: "🚫 GROUNDED", text: "\"SO EVIL! YOU ARE GROUNDED!\"", tone: "evil" }
    ],
    "trim-e09-lostmeaning.mp4": [
      { start: 4, end: 12, tag: "😱 SNIPE DETECTED", text: "\"OH— WONTON!!\"", tone: "evil" },
      { start: 45, end: 57, tag: "💀 DRAMATIC YJ", text: "\"Lost The Meaning Of Life...\"", tone: "evil" },
      { start: 74, end: 84, tag: "🔪 BETRAYAL", text: "\"Betrayed By My Team Member!\"", tone: "evil" }
    ],
    "match-01-tele-4x.mp4": [
      { start: 1, end: 11, tag: "⚔️ 4× MATCH START", text: "Teletubbies Bowl vs. ×10 Streak!", tone: "match-bell" },
      { start: 52.5, end: 64, tag: "🔥 1× FINAL CLUTCH", text: "Real-Time Finale — Final 2 Minutes!", tone: "match-boost" },
      { start: 72.5, end: 89.5, tag: "🥊 ×5 STORM", text: "Gucci Glove ×5 Chain → 330K!!", tone: "match-boost" },
      { start: 166.5, end: 175.0, tag: "🏆 341K KO!", text: "WIN ×2 · +304K Sinkhole Victory!", tone: "match-win" }
    ],
    "match-02-ace-4x.mp4": [
      { start: 1, end: 11, tag: "⚔️ 4× 1-ROUND WAR", text: "One Match Showdown vs. Ace!", tone: "match-bell" },
      { start: 49.0, end: 61, tag: "🔥 1× FINAL CLUTCH", text: "Real-Time Finale — Ammo Unleashed!", tone: "match-boost" },
      { start: 153.0, end: 170.5, tag: "🦢 SWAN CLUTCH", text: "Hoya 170K MVP · Popular No. 1!", tone: "match-win" }
    ],
    "match-03-po-4x.mp4": [
      { start: 1, end: 11, tag: "⚔️ 4× WIN ×32", text: "Flamingo Entrance vs. P.O!", tone: "match-bell" },
      { start: 135, end: 143, tag: "🥇 R1 WIN ×33", text: "190K R1 Victory!", tone: "match-win" },
      { start: 229, end: 249, tag: "🚀 R2 377K!!", text: "WIN ×34 Nuclear War!", tone: "match-win" },
      { start: 450, end: 464.5, tag: "😱 UPSET SCREAM", text: "169K vs 191K Ends Streak (Daily #1)", tone: "match-drama" }
    ]
  };

  // Match annotations disabled (analysis overlay removed)
  const MATCH_ANNOTATIONS = {};

  function clearMatchOverlay() {
    if (state.matchFreezeTimer) { clearTimeout(state.matchFreezeTimer); state.matchFreezeTimer = null; }
    if (state.matchFreezeInterval) { clearInterval(state.matchFreezeInterval); state.matchFreezeInterval = null; }
    state.lastMatchAnnotKey = "";
    if (els.matchOverlayWrap) els.matchOverlayWrap.hidden = true;
    if (els.matchOverlay) els.matchOverlay.innerHTML = "";
    if (els.freezeBadge) els.freezeBadge.hidden = true;
  }

  function syncMatchOverlayBounds() {
    if (!els.matchOverlayWrap || !els.mediaWrap || !els.mvStage || els.mediaWrap.hidden) return;
    const sr = els.mvStage.getBoundingClientRect();
    const mr = els.mediaWrap.getBoundingClientRect();
    const left = mr.left - sr.left;
    const top = mr.top - sr.top;
    els.matchOverlayWrap.style.left = `${left.toFixed(1)}px`;
    els.matchOverlayWrap.style.top = `${top.toFixed(1)}px`;
    els.matchOverlayWrap.style.width = `${mr.width.toFixed(1)}px`;
    els.matchOverlayWrap.style.height = `${mr.height.toFixed(1)}px`;
    if (els.freezeBadge) {
      els.freezeBadge.style.left = `${(left + mr.width * 0.5).toFixed(1)}px`;
      els.freezeBadge.style.top = `${(top - 4).toFixed(1)}px`;
    }
  }

  function updateMatchOverlay(fileName, tSec, v) {
    if (state.seqPartKey !== "match" || !els.matchOverlay || !els.matchOverlayWrap || !els.titleCard.hidden) {
      if (els.matchOverlayWrap && !els.matchOverlayWrap.hidden) {
        els.matchOverlayWrap.hidden = true;
        if (els.matchOverlay) els.matchOverlay.innerHTML = "";
      }
      return;
    }
    const list = MATCH_ANNOTATIONS[fileName];
    const active = list ? list.find((a) => tSec >= a.start && tSec <= a.end) : null;
    if (!active) {
      if (!els.matchOverlayWrap.hidden) {
        els.matchOverlayWrap.hidden = true;
        els.matchOverlay.innerHTML = "";
        state.lastMatchAnnotKey = "";
      }
      return;
    }
    syncMatchOverlayBounds();
    const key = `${fileName}|${active.start}`;
    if (state.lastMatchAnnotKey !== key) {
      state.lastMatchAnnotKey = key;
      const YK = 2.1667;
      const palette = {
        gold: "#fbbf24",
        green: "#34d399",
        red: "#fb7185"
      };
      const defs = `
        <defs>
          ${Object.entries(palette).map(([k, col]) => `
            <marker id="mvArr_${k}" markerWidth="5" markerHeight="5" refX="4.2" refY="2.5" orient="auto">
              <path d="M0,0.4 L4.8,2.5 L0,4.6 Z" fill="${col}" />
            </marker>
          `).join("")}
        </defs>`;
      const shapes = active.arrows.map((ar) => {
        const col = palette[ar.tone] || palette.gold;
        const fy = ar.fy * YK;
        const ty = ar.ty * YK;
        const boxMarkup = ar.box
          ? `<rect x="${ar.box[0]}" y="${(ar.box[1] * YK).toFixed(2)}" width="${ar.box[2]}" height="${(ar.box[3] * YK).toFixed(2)}" rx="1.6" fill="rgba(0,0,0,0.18)" stroke="${col}" stroke-width="0.95" stroke-dasharray="2.2 1.2" />`
          : "";
        const lblW = Math.min(54, Math.max(24, ar.label.length * 2.25 + 6));
        const lx = Math.max(lblW * 0.5 + 1, Math.min(99 - lblW * 0.5, ar.fx));
        const ly = fy;
        return `
          ${boxMarkup}
          <line x1="${lx}" y1="${ly.toFixed(2)}" x2="${ar.tx}" y2="${ty.toFixed(2)}" stroke="${col}" stroke-width="1.35" stroke-linecap="round" marker-end="url(#mvArr_${ar.tone || "gold"})" />
          <rect x="${(lx - lblW * 0.5).toFixed(2)}" y="${(ly - 4.3).toFixed(2)}" width="${lblW.toFixed(2)}" height="8.6" rx="2.4" fill="rgba(5,9,18,0.94)" stroke="${col}" stroke-width="0.75" />
          <text x="${lx.toFixed(2)}" y="${(ly + 1.5).toFixed(2)}" text-anchor="middle" fill="${col}" font-size="3.9" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${ar.label}</text>
        `;
      }).join("");
      els.matchOverlay.innerHTML = defs + shapes;
    }
    els.matchOverlayWrap.hidden = false;

    if (v && active.freezeMs && !state.matchFrozenKeys.has(key) && Math.abs(tSec - (active.freezeAt ?? active.start)) <= 1.2 && !v.paused) {
      state.matchFrozenKeys.add(key);
      score.playMatchScanSfx();
      v._frozenByAnalysis = true;
      v.pause();
      if (els.freezeBadge) {
        let leftMs = active.freezeMs;
        const updateBadge = () => {
          if (els.freezeBadge) {
            els.freezeBadge.textContent = `⏸ FREEZE ANALYSIS · ${(Math.max(0.1, leftMs) / 1000).toFixed(1)}s (CLICK TO RESUME)`;
          }
        };
        updateBadge();
        els.freezeBadge.hidden = false;
        els.freezeBadge.onclick = () => resumeFromMatchFreeze(v);
        if (state.matchFreezeInterval) clearInterval(state.matchFreezeInterval);
        state.matchFreezeInterval = setInterval(() => {
          leftMs -= 200;
          if (leftMs <= 0) clearInterval(state.matchFreezeInterval);
          updateBadge();
        }, 200);
      }
      if (state.matchFreezeTimer) clearTimeout(state.matchFreezeTimer);
      state.matchFreezeTimer = setTimeout(() => resumeFromMatchFreeze(v), active.freezeMs);
    }
  }

  function resumeFromMatchFreeze(v) {
    if (state.matchFreezeTimer) { clearTimeout(state.matchFreezeTimer); state.matchFreezeTimer = null; }
    if (state.matchFreezeInterval) { clearInterval(state.matchFreezeInterval); state.matchFreezeInterval = null; }
    if (els.freezeBadge) els.freezeBadge.hidden = true;
    if (v && v._frozenByAnalysis) {
      v._frozenByAnalysis = false;
      if (state.giftsMode && els.titleCard.hidden && els.creditsCard.hidden) {
        state.playing = true;
        v.play().catch(() => {});
      }
    }
  }

  const CORNER_SONG_LYRICS = {
    "special-200th-day.mp4": {
      title: "DAY6 · WELCOME TO THE SHOW",
      syncLead: 0.14,
      cues: [
        { start: 151.00, end: 157.50, isInstrumental: true, ko: "♪ DAY6 — Welcome to the Show", en: "Instrumental intro · 200th Day Cake Reveal" },
        { start: 157.50, end: 161.09, ko: "이젠 혼자가 아닐 무대", en: "A stage where I'm no longer alone", words: [[157.50,158.08,"이젠"],[158.08,158.92,"혼자가"],[158.92,159.48,"아닐"],[159.48,160.12,"무대"]] },
        { start: 161.09, end: 164.67, ko: "너무나 감격스러워", en: "I'm overwhelmed with emotion", words: [[161.09,162.00,"너무나"],[162.00,163.56,"감격스러워"]] },
        { start: 164.67, end: 168.26, ko: "끝없는 가능성 중에", en: "Among endless possibilities", words: [[164.67,165.60,"끝없는"],[165.60,166.52,"가능성"],[166.52,167.20,"중에"]] },
        { start: 168.26, end: 171.84, ko: "날 골라줘서 고마워", en: "Thank you for choosing me", words: [[168.26,168.64,"날"],[168.64,169.84,"골라줘서"],[169.84,170.82,"고마워"]] },
        { start: 171.84, end: 175.43, ko: "나와 맞이하는 미래가", en: "The future you face with me", words: [[171.84,172.42,"나와"],[172.42,173.54,"맞이하는"],[173.54,174.45,"미래가"]] },
        { start: 175.43, end: 179.02, ko: "위태로울지도 몰라", en: "Might be uncertain and fragile", words: [[175.43,177.26,"위태로울지도"],[177.26,177.95,"몰라"]] },
        { start: 179.02, end: 182.60, ko: "하지만 눈물 가득한", en: "Yet filled with tears", words: [[179.02,179.96,"하지만"],[179.96,180.58,"눈물"],[180.58,181.55,"가득한"]] },
        { start: 182.60, end: 186.19, ko: "감동이 있을지도 몰라", en: "There may be moments that move us deeply", words: [[182.60,183.44,"감동이"],[183.44,184.56,"있을지도"],[184.56,185.20,"몰라"]] },
        { start: 186.19, end: 189.77, ko: "그래도 내 손", en: "Still, if you promise", words: [[186.19,187.70,"그래도"],[187.70,188.32,"내"],[188.32,189.00,"손"]] },
        { start: 189.77, end: 193.36, ko: "놓지 않겠다면", en: "Not to let go of my hand", words: [[189.77,190.65,"놓지"],[190.65,192.42,"않겠다면"]] },
        { start: 193.36, end: 196.95, ko: "If so, Then let's go!", en: "If so, then let's go!", words: [[193.36,193.72,"If"],[193.72,194.08,"so,"],[194.08,194.80,"Then"],[194.80,195.68,"let's"],[195.68,196.12,"go!"]] },
        { start: 196.95, end: 200.53, ko: "Welcome to the Show!", en: "Welcome to the Show! ♪", words: [[196.95,198.08,"Welcome"],[198.08,198.42,"to"],[198.42,198.90,"the"],[198.90,199.50,"Show!"]] },
        { start: 200.53, end: 213.45, ko: "오오오~ 오오오~ ♪", en: "Oh-oh-oh, Welcome to the Show! ♪", words: [[200.53,205.60,"오오오~"],[205.60,210.70,"오오오~"],[210.70,212.80,"♪"]] },
        { start: 213.45, end: 214.70, isInstrumental: true, ko: "♪ ───", en: "Instrumental break · Verse 2" },
        { start: 214.70, end: 218.29, ko: "이것만큼은 맹세할게", en: "This much I swear to you", words: [[214.70,216.14,"이것만큼은"],[216.14,217.36,"맹세할게"]] },
        { start: 218.29, end: 221.87, ko: "내 전부를 다 바칠게", en: "I'll give you my everything", words: [[218.29,218.66,"내"],[218.66,219.58,"전부를"],[219.58,219.96,"다"],[219.96,220.92,"바칠게"]] },
        { start: 221.87, end: 225.46, ko: "네 눈빛 흔들리지 않게", en: "So the light in your eyes never wavers", words: [[221.87,222.22,"네"],[222.22,222.80,"눈빛"],[222.80,223.94,"흔들리지"],[223.94,224.58,"않게"]] },
        { start: 225.46, end: 229.05, ko: "널 바라보며 서 있을게", en: "I'll stand right here watching over you", words: [[225.46,225.82,"널"],[225.82,226.96,"바라보며"],[226.96,227.32,"서"],[227.32,228.22,"있을게"]] },
        { start: 229.05, end: 232.80, isInstrumental: true, ko: "♪ ───", en: "Instrumental break · Bridge" },
        { start: 232.80, end: 236.39, ko: "알아 너의 결정이", en: "I know your decision", words: [[232.80,233.54,"알아"],[233.54,234.28,"너의"],[234.28,235.42,"결정이"]] },
        { start: 236.39, end: 239.97, ko: "쉽지 않았을 거야", en: "Couldn't have been easy", words: [[236.39,237.12,"쉽지"],[237.12,238.20,"않았을"],[238.20,238.98,"거야"]] },
        { start: 239.97, end: 243.56, ko: "후회 없게 하는 건", en: "Making sure you have no regrets", words: [[239.97,240.70,"후회"],[240.70,241.44,"없게"],[241.44,242.18,"하는"],[242.18,242.68,"건"]] },
        { start: 243.56, end: 247.14, ko: "이제 나의 몫이야", en: "Is my part to carry now", words: [[243.56,244.30,"이제"],[244.30,245.05,"나의"],[245.05,246.20,"몫이야"]] },
        { start: 247.14, end: 250.73, ko: "끝까지 같이", en: "All the way together", words: [[247.14,248.78,"끝까지"],[248.78,249.90,"같이"]] },
        { start: 250.73, end: 254.32, ko: "함께 가겠다면", en: "If you'll walk with me to the end", words: [[250.73,251.60,"함께"],[251.60,253.36,"가겠다면"]] },
        { start: 254.32, end: 257.90, ko: "If so, Then let's go!", en: "If so, then let's go!", words: [[254.32,254.68,"If"],[254.68,255.04,"so,"],[255.04,255.74,"Then"],[255.74,256.62,"let's"],[256.62,257.05,"go!"]] },
        { start: 257.90, end: 261.49, ko: "Welcome to the Show! ♪", en: "Welcome to the Show! — Happy 200th Day! 🎂", words: [[257.90,258.96,"Welcome"],[258.96,259.28,"to"],[259.28,259.74,"the"],[259.74,260.22,"Show!"],[260.22,260.50,"♪"]] },
        { start: 261.49, end: 266.10, ko: "오오오~ 오오오~ ♪", en: "Oh-oh-oh! Happy 200th Day! 🎂", words: [[261.49,263.10,"오오오~"],[263.10,264.80,"오오오~"],[264.80,265.80,"♪"]] }
      ]
    },
    "2026_07_31_01_52_52.mp4": {
      title: "BRAVE GIRLS · ROLLIN' (롤린)",
      bottomStage: true,
      lyricsOnly: true,
      flamingoBounce: false,
      syncLead: 0.14,
      cues: [
        { start: 0.60, end: 4.10, ko: "온통 너의 생각뿐이야 나도 미치겠어", en: "All I think about is you, I'm going crazy too", words: [[0.60,0.95,"온통"],[0.95,1.25,"너의"],[1.25,2.20,"생각뿐이야"],[2.50,2.85,"나도"],[2.85,3.80,"미치겠어"]] },
        { start: 4.10, end: 7.55, ko: "너무 보고 싶어 매일 매일 매일", en: "I miss you so much, every single day", words: [[4.10,4.45,"너무"],[4.45,4.82,"보고"],[4.82,5.52,"싶어"],[5.85,6.20,"매일"],[6.20,6.58,"매일"],[6.58,7.25,"매일"]] },
        { start: 7.55, end: 11.00, ko: "자꾸 초라해지잖아 내 모습이", en: "I keep feeling so pathetic like this", words: [[7.55,7.95,"자꾸"],[7.95,9.12,"초라해지잖아"],[9.48,9.78,"내"],[9.78,10.72,"모습이"]] },
        { start: 11.00, end: 14.35, ko: "그대여 내게 말해줘 사랑한다고", en: "Baby please tell me that you love me", words: [[11.00,11.52,"그대여"],[11.52,11.88,"내게"],[11.88,12.50,"말해줘"],[12.75,14.12,"사랑한다고"]] },
        { start: 14.35, end: 16.10, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[14.35,14.70,"롤린"],[14.70,15.05,"롤린"],[15.05,15.55,"롤린"]] },
        { start: 16.10, end: 17.85, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[16.10,16.45,"롤린"],[16.45,16.80,"롤린"],[16.80,17.30,"롤린"]] },
        { start: 17.85, end: 19.60, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[17.85,18.20,"롤린"],[18.20,18.55,"롤린"],[18.55,19.05,"롤린"]] },
        { start: 19.60, end: 21.35, ko: "하루가 멀다 하고 rolling in the deep", en: "Day after day, rolling in the deep", words: [[19.60,19.92,"하루가"],[19.92,20.14,"멀다"],[20.14,20.36,"하고"],[20.36,20.68,"rolling"],[20.68,20.82,"in"],[20.82,20.96,"the"],[20.96,21.25,"deep"]] },
        { start: 21.35, end: 23.10, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[21.35,21.70,"롤린"],[21.70,22.05,"롤린"],[22.05,22.55,"롤린"]] },
        { start: 23.10, end: 24.85, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[23.10,23.45,"롤린"],[23.45,23.80,"롤린"],[23.80,24.30,"롤린"]] },
        { start: 24.85, end: 26.75, ko: "기다리고 있잖아 babe", en: "I'm waiting right here, babe", words: [[24.85,25.60,"기다리고"],[25.60,26.15,"있잖아"],[26.15,26.65,"babe"]] },
        { start: 26.75, end: 28.60, ko: "Just only you", en: "Just only you ♪", words: [[26.75,27.10,"Just"],[27.10,27.50,"only"],[27.50,28.30,"you"]] },
        { start: 28.60, end: 39.50, isInstrumental: true, ko: "♪ You (hey) You (hey) — Chair Dance Break!", en: "Instrumental dance break · Stingray Dance 🕺" },
        { start: 39.50, end: 41.35, ko: "기다리고 있잖아 babe", en: "I'm waiting right here, babe", words: [[39.50,40.25,"기다리고"],[40.25,40.80,"있잖아"],[40.80,41.25,"babe"]] },
        { start: 41.35, end: 43.25, ko: "Just only you", en: "Just only you ♪", words: [[41.35,41.72,"Just"],[41.72,42.12,"only"],[42.12,42.95,"you"]] },
        { start: 43.55, end: 47.30, ko: "Hey, I just wanna be with you 오늘 밤이 가기 전에", en: "Hey, I just wanna be with you before tonight is over", words: [[43.55,44.05,"Hey,"],[44.05,44.22,"I"],[44.22,44.68,"just"],[44.68,45.12,"wanna"],[45.12,45.40,"be"],[45.40,45.75,"with"],[45.75,46.12,"you"],[46.12,46.38,"오늘"],[46.38,46.65,"밤이"],[46.65,46.92,"가기"],[46.92,47.20,"전에"]] },
        { start: 47.30, end: 50.90, ko: "I can feel you 조금 더 다가와 줘 Tonight, I'm ready for you", en: "I can feel you, come closer — tonight I'm ready for you", words: [[47.30,47.45,"I"],[47.45,47.72,"can"],[47.72,48.05,"feel"],[48.05,48.32,"you"],[48.32,48.55,"조금"],[48.55,48.72,"더"],[48.72,49.02,"다가와"],[49.02,49.20,"줘"],[49.20,49.75,"Tonight,"],[49.75,50.00,"I'm"],[50.00,50.38,"ready"],[50.38,50.62,"for"],[50.62,50.85,"you"]] },
        { start: 50.90, end: 54.50, ko: "You wanna touch me, I know 대체 뭘 고민해? 빨리 안아", en: "You wanna touch me, I know — why hesitate? Hold me quick", words: [[50.90,51.25,"You"],[51.25,51.72,"wanna"],[51.72,52.28,"touch"],[52.28,52.52,"me,"],[52.52,52.68,"I"],[52.68,53.02,"know"],[53.02,53.30,"대체"],[53.30,53.46,"뭘"],[53.46,53.85,"고민해?"],[53.85,54.12,"빨리"],[54.12,54.42,"안아"]] },
        { start: 54.50, end: 58.05, ko: "아닌 척 모르는 척 하다가 늦게 놓치고 후회 말아", en: "Don't pretend you don't know and regret losing me", words: [[54.50,54.85,"아닌"],[54.85,55.06,"척"],[55.06,55.58,"모르는"],[55.58,55.80,"척"],[55.80,56.30,"하다가"],[56.30,56.66,"늦게"],[56.66,57.18,"놓치고"],[57.18,57.55,"후회"],[57.55,57.92,"말아"]] },
        { start: 58.05, end: 62.00, ko: "I wanna get, ah ah ah 너의 눈빛은", en: "I wanna get, ah ah ah — the look in your eyes", words: [[58.05,58.28,"I"],[58.28,58.65,"wanna"],[58.65,59.05,"get,"],[59.05,59.45,"ah"],[59.45,59.95,"ah"],[59.95,60.55,"ah"],[60.70,61.15,"너의"],[61.15,61.88,"눈빛은"]] },
        { start: 62.00, end: 65.10, ko: "날 자꾸 네 곁을 맴돌게 해", en: "Keeps making me linger by your side", words: [[62.00,62.30,"날"],[62.30,62.82,"자꾸"],[62.82,63.12,"네"],[63.12,63.65,"곁을"],[63.65,64.45,"맴돌게"],[64.45,64.95,"해"]] },
        { start: 65.10, end: 68.80, ko: "I'm falling, ah ah ah 깊어지는 맘이", en: "I'm falling, ah ah ah — my deepening heart", words: [[65.10,65.45,"I'm"],[65.45,66.05,"falling,"],[66.05,66.48,"ah"],[66.48,66.95,"ah"],[66.95,67.45,"ah"],[67.55,68.25,"깊어지는"],[68.25,68.72,"맘이"]] },
        { start: 68.80, end: 72.00, ko: "어느새 무너져버려 because of you", en: "Suddenly melts away because of you", words: [[68.80,69.35,"어느새"],[69.35,70.40,"무너져버려"],[70.65,71.22,"because"],[71.22,71.48,"of"],[71.48,71.92,"you"]] },
        { start: 72.00, end: 75.50, ko: "온통 너의 생각뿐이야 나도 미치겠어", en: "All I think about is you, I'm going crazy too", words: [[72.00,72.35,"온통"],[72.35,72.66,"너의"],[72.66,73.58,"생각뿐이야"],[73.88,74.24,"나도"],[74.24,75.20,"미치겠어"]] },
        { start: 75.50, end: 79.05, ko: "너무 보고 싶어 매일 매일 매일", en: "I miss you so much, every single day", words: [[75.50,75.86,"너무"],[75.86,76.25,"보고"],[76.25,77.00,"싶어"],[77.35,77.72,"매일"],[77.72,78.12,"매일"],[78.12,78.78,"매일"]] },
        { start: 79.05, end: 82.55, ko: "자꾸 초라해지잖아 내 모습이", en: "I keep feeling so pathetic like this", words: [[79.05,79.45,"자꾸"],[79.45,80.65,"초라해지잖아"],[81.02,81.32,"내"],[81.32,82.30,"모습이"]] },
        { start: 82.55, end: 86.00, ko: "그대여 내게 말해줘 사랑한다고", en: "Baby please tell me that you love me", words: [[82.55,83.10,"그대여"],[83.10,83.48,"내게"],[83.48,84.15,"말해줘"],[84.40,85.75,"사랑한다고"]] },
        { start: 86.00, end: 87.95, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[86.00,86.35,"롤린"],[86.35,86.72,"롤린"],[86.72,87.22,"롤린"]] },
        { start: 87.95, end: 89.90, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[87.95,88.30,"롤린"],[88.30,88.68,"롤린"],[88.68,89.18,"롤린"]] },
        { start: 89.90, end: 91.85, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[89.90,90.25,"롤린"],[90.25,90.62,"롤린"],[90.62,91.12,"롤린"]] },
        { start: 91.85, end: 93.80, ko: "하루가 멀다 하고 rolling in the deep", en: "Day after day, rolling in the deep", words: [[91.85,92.20,"하루가"],[92.20,92.44,"멀다"],[92.44,92.68,"하고"],[92.68,93.02,"rolling"],[93.02,93.18,"in"],[93.18,93.34,"the"],[93.34,93.68,"deep"]] },
        { start: 93.80, end: 95.75, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[93.80,94.15,"롤린"],[94.15,94.52,"롤린"],[94.52,95.02,"롤린"]] },
        { start: 95.75, end: 97.70, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[95.75,96.10,"롤린"],[96.10,96.48,"롤린"],[96.48,96.98,"롤린"]] },
        { start: 97.70, end: 99.65, ko: "기다리고 있잖아 babe", en: "I'm waiting right here, babe", words: [[97.70,98.48,"기다리고"],[98.48,99.04,"있잖아"],[99.04,99.55,"babe"]] },
        { start: 99.65, end: 101.70, ko: "Just only you", en: "Just only you ♪", words: [[99.65,100.02,"Just"],[100.02,100.44,"only"],[100.44,101.28,"you"]] },
        { start: 101.70, end: 105.50, ko: "이제는 날 숨기려 하지 마오", en: "Don't try to hide it anymore", words: [[101.70,102.56,"이제는"],[102.56,102.92,"날"],[102.92,103.80,"숨기려"],[103.80,104.38,"하지"],[104.38,104.98,"마오"]] },
        { start: 105.50, end: 109.30, ko: "그대도 느끼잖아", en: "You can feel it too", words: [[105.50,106.78,"그대도"],[106.78,108.50,"느끼잖아"]] },
        { start: 109.30, end: 113.10, ko: "온종일 네 생각에 잠긴 채로", en: "Lost in thoughts of you all day long", words: [[109.30,110.25,"온종일"],[110.25,110.64,"네"],[110.64,111.58,"생각에"],[111.58,112.22,"잠긴"],[112.22,112.88,"채로"]] },
        { start: 113.10, end: 116.80, ko: "나 이대로 기다리고 있어요", en: "I'm waiting right here just like this", words: [[113.10,113.50,"나"],[113.50,114.48,"이대로"],[114.48,115.75,"기다리고"],[115.75,116.68,"있어요"]] },
        { start: 116.80, end: 118.75, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[116.80,117.15,"롤린"],[117.15,117.52,"롤린"],[117.52,118.02,"롤린"]] },
        { start: 118.75, end: 120.70, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[118.75,119.10,"롤린"],[119.10,119.48,"롤린"],[119.48,119.98,"롤린"]] },
        { start: 120.70, end: 122.65, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[120.70,121.05,"롤린"],[121.05,121.42,"롤린"],[121.42,121.92,"롤린"]] },
        { start: 122.65, end: 124.60, ko: "하루가 멀다 하고 rolling in the deep", en: "Day after day, rolling in the deep", words: [[122.65,123.00,"하루가"],[123.00,123.24,"멀다"],[123.24,123.48,"하고"],[123.48,123.82,"rolling"],[123.82,123.98,"in"],[123.98,124.14,"the"],[124.14,124.48,"deep"]] },
        { start: 124.60, end: 126.55, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[124.60,124.95,"롤린"],[124.95,125.32,"롤린"],[125.32,125.82,"롤린"]] },
        { start: 126.55, end: 128.50, ko: "롤린 롤린 롤린", en: "Rollin' Rollin' Rollin' ♪", words: [[126.55,126.90,"롤린"],[126.90,127.28,"롤린"],[127.28,127.78,"롤린"]] },
        { start: 128.50, end: 130.45, ko: "기다리고 있잖아 babe", en: "I'm waiting right here, babe", words: [[128.50,129.28,"기다리고"],[129.28,129.84,"있잖아"],[129.84,130.35,"babe"]] },
        { start: 130.45, end: 132.40, ko: "Just only you", en: "Just only you ♪", words: [[130.45,130.82,"Just"],[130.82,131.22,"only"],[131.22,132.02,"you"]] },
        { start: 132.40, end: 143.60, isInstrumental: true, ko: "♪ You (hey) You (hey) — Finale Outro!", en: "Instrumental outro · 1st Year Celebration 🎉" },
        { start: 143.60, end: 145.60, ko: "기다리고 있잖아 babe", en: "I'm waiting right here, babe", words: [[143.60,144.38,"기다리고"],[144.38,144.95,"있잖아"],[144.95,145.48,"babe"]] },
        { start: 145.60, end: 149.00, ko: "Just only you ♪", en: "Just only you ♪", words: [[145.60,145.98,"Just"],[145.98,146.40,"only"],[146.40,147.85,"you ♪"]] }
      ]
    },
    "22850-compressed.mp4": {
      title: "A2O LITE · NEON",
      bottomStage: true,
      lyricsOnly: true,
      flamingoBounce: false,
      syncLead: 0.14,
      cues: [
        { start: 15.20, end: 30.00, isInstrumental: true, ko: "♪ A2O LITE — NEON (Dance Break)", en: "Viral TikTok Dance Break · YoungJay Showtime! 🕺⚡" },
        { start: 30.00, end: 33.60, ko: "Neon and beyond, that's what we on and beyond, yup", en: "네온 너머로, 우리가 향하는 곳은 그 너머, yup", words: [[30.00,30.52,"Neon"],[30.52,30.74,"and"],[30.74,31.38,"beyond,"],[31.38,31.68,"that's"],[31.68,31.94,"what"],[31.94,32.18,"we"],[32.18,32.48,"on"],[32.48,32.70,"and"],[32.70,33.24,"beyond,"],[33.24,33.52,"yup"]] },
        { start: 33.60, end: 37.50, ko: "Neon and beyond, 계속 위로 올라가, yup", en: "Neon and beyond, keep climbing higher up, yup", words: [[33.60,34.18,"Neon"],[34.18,34.42,"and"],[34.42,35.08,"beyond,"],[35.08,35.58,"계속"],[35.58,36.02,"위로"],[36.02,36.82,"올라가,"],[36.82,37.35,"yup"]] }
      ]
    },
    "2026_07_31_14_19_54.mp4": {
      title: "HONEYWORKS · 可愛くてごめん",
      bottomStage: true,
      lyricsOnly: true,
      flamingoBounce: false,
      syncLead: 0.16,
      cues: [
        { start: 15.46, end: 18.46, ko: "私が私の事を愛して", en: "내가 내 자신을 사랑하는데 · Loving myself, what's wrong with that?", words: [[15.46,18.04,"私が私の事を愛して"]] },
        { start: 18.46, end: 21.46, ko: "何が悪いの？ 嫉妬でしょうか？", en: "뭐가 잘못이야? 질투하는 거야? · Are you jealous?", words: [[18.46,19.57,"何が悪いの？"],[19.57,21.04,"嫉妬でしょうか？"]] },
        { start: 21.46, end: 24.46, ko: "痛いだとか変わってるとか", en: "오글거린다거나 이상하다거나 · Calling me cringe or weird", words: [[21.46,24.04,"痛いだとか変わってるとか"]] },
        { start: 24.46, end: 27.46, ko: "届きませんね。そのリプライ", en: "안 들리네요, 그 리플라이 · Those replies don't reach me", words: [[24.46,27.04,"届きませんね。そのリプライ"]] },
        { start: 27.46, end: 30.46, ko: "大好きなお洋服", en: "제일 좋아하는 옷 입고 · In my favorite outfit", words: [[27.46,30.04,"大好きなお洋服"]] },
        { start: 30.46, end: 33.47, ko: "大好きなお化粧で", en: "제일 좋아하는 메이크업하고 · With my favorite makeup on", words: [[30.46,33.05,"大好きなお化粧で"]] },
        { start: 33.47, end: 37.59, ko: "お決まりのハーフツイン巻いて", en: "단골 하프 트윈테일 말고 · Curling my signature half-twintails", words: [[33.47,36.12,"お決まりのハーフツイン巻いて"]] },
        { start: 37.59, end: 40.59, ko: "お出かけしよ 日傘持って", en: "외출하자, 양산 챙겨 들고 · Let's go out with my parasol", words: [[37.59,39,"お出かけしよ"],[39,40.17,"日傘持って"]] },
        { start: 40.59, end: 45.47, ko: "ぼっちだって 幸せだもん！", en: "혼자여도 행복한걸! · Even alone, I'm happy!", words: [[40.59,41.92,"ぼっちだって"],[41.92,43.24,"幸せだもん！"]] },
        { start: 45.47, end: 48.47, ko: "Chu! 可愛くてごめん", en: "Chu! 귀여워서 미안해 · Sorry for being so cute!", words: [[45.47,46.24,"Chu!"],[46.24,48.05,"可愛くてごめん"]] },
        { start: 48.47, end: 51.47, ko: "生まれてきちゃってごめん", en: "태어나 버려서 미안해 · Sorry for being born!", words: [[48.47,51.05,"生まれてきちゃってごめん"]] },
        { start: 51.47, end: 54.47, ko: "Chu! あざとくてごめん", en: "Chu! 치명적이라 미안해 · Sorry for being so charming!", words: [[51.47,52.17,"Chu!"],[52.17,54.05,"あざとくてごめん"]] },
        { start: 54.47, end: 57.47, ko: "気になっちゃうよね？ ごめん", en: "자꾸 신경 쓰이지? 미안해 · Can't help noticing me, sorry!", words: [[54.47,56.45,"気になっちゃうよね？"],[56.45,57.05,"ごめん"]] },
        { start: 57.47, end: 60.47, ko: "Chu! 可愛くてごめん", en: "Chu! 귀여워서 미안해 · Sorry for being so cute!", words: [[57.47,58.24,"Chu!"],[58.24,60.05,"可愛くてごめん"]] },
        { start: 60.47, end: 63.47, ko: "努力しちゃっててごめん", en: "열심히 노력해서 미안해 · Sorry for working so hard on myself!", words: [[60.47,63.05,"努力しちゃっててごめん"]] },
        { start: 63.47, end: 66.47, ko: "Chu! 尊くてごめん", en: "Chu! 너무 소중해서 미안해 · Sorry for being so precious!", words: [[63.47,64.33,"Chu!"],[64.33,66.05,"尊くてごめん"]] },
        { start: 66.47, end: 69.47, ko: "女子力高くてごめん", en: "매력이 넘쳐서 미안해 · Sorry for having top-tier charm!", words: [[66.47,69.05,"女子力高くてごめん"]] },
        { start: 69.47, end: 73.22, ko: "ムカついちゃうよね？ ざまあw", en: "열받지? 쌤통이야 ㅋ · Annoying, right? Too bad!", words: [[69.47,71.51,"ムカついちゃうよね？"],[71.51,72.12,"ざまあw"]] },
        { start: 73.22, end: 84.47, isInstrumental: true, ko: "♪ Instrumental Dance Break — 可愛くてごめん ♪", en: "간주 댄스 브레이크 · YoungJay & Wonton Vibes 🎀" },
        { start: 84.47, end: 87.47, ko: "あなたはあなたの事だけどうぞ", en: "넌 그냥 네 일이나 신경 써 · Just mind your own business", words: [[84.47,87.05,"あなたはあなたの事だけどうぞ"]] },
        { start: 87.47, end: 90.47, ko: "私に干渉しないでください", en: "나한테 간섭하지 말아 주세요 · Please don't meddle with me", words: [[87.47,90.05,"私に干渉しないでください"]] },
        { start: 90.47, end: 93.47, ko: "類は友を呼ぶと言うけど", en: "끼리끼리 논다고 하지만 · Birds of a feather flock together", words: [[90.47,93.05,"類は友を呼ぶと言うけど"]] },
        { start: 93.47, end: 96.47, ko: "届きませんね。その陰口", en: "안 들리네요, 그 뒷담화 · That gossip doesn't reach me", words: [[93.47,96.05,"届きませんね。その陰口"]] },
        { start: 96.47, end: 99.47, ko: "重い厚底ブーツ", en: "무거운 통굽 부츠 신고 · Heavy platform boots", words: [[96.47,99.05,"重い厚底ブーツ"]] },
        { start: 99.47, end: 102.47, ko: "お気に入りのリュックで", en: "제일 아끼는 백팩 메고 · With my favorite backpack", words: [[99.47,102.05,"お気に入りのリュックで"]] },
        { start: 102.47, end: 106.22, ko: "崩せない前髪 櫛でといて", en: "망가질 수 없는 앞머리 빗고 · Combing my perfect bangs", words: [[102.47,103.92,"崩せない前髪"],[103.92,105.12,"櫛でといて"]] },
        { start: 106.22, end: 109.22, ko: "お出かけしよ 軽い女？", en: "외출하자! 가벼운 여자라고? · Going out — calling me easy?", words: [[106.22,107.77,"お出かけしよ"],[107.77,108.8,"軽い女？"]] },
        { start: 109.22, end: 114.47, ko: "ふざけんな 重すぎるっつーの！", en: "웃기지 마, 엄청 무겁거든! · Don't joke, my love's way too heavy!", words: [[109.22,110.17,"ふざけんな"],[110.17,111.87,"重すぎるっつーの！"]] },
        { start: 114.47, end: 117.47, ko: "Chu! 可愛くてごめん", en: "Chu! 귀여워서 미안해 · Sorry for being so cute!", words: [[114.47,115.24,"Chu!"],[115.24,117.05,"可愛くてごめん"]] },
        { start: 117.47, end: 120.47, ko: "この時代生きてごめん", en: "이 시대에 살아줘서 미안해 · Sorry for living in this era!", words: [[117.47,120.05,"この時代生きてごめん"]] },
        { start: 120.47, end: 123.47, ko: "Chu! 目立っててごめん", en: "Chu! 눈에 띄어서 미안해 · Sorry for standing out!", words: [[120.47,121.17,"Chu!"],[121.17,123.05,"目立っててごめん"]] },
        { start: 123.47, end: 126.47, ko: "意識しちゃうよね？ ごめん", en: "자꾸 의식하게 되지? 미안해 · Can't stop thinking of me, sorry!", words: [[123.47,125.41,"意識しちゃうよね？"],[125.41,126.05,"ごめん"]] },
        { start: 126.47, end: 129.47, ko: "Chu! 可愛くてごめん", en: "Chu! 귀여워서 미안해 · Sorry for being so cute!", words: [[126.47,127.24,"Chu!"],[127.24,129.05,"可愛くてごめん"]] },
        { start: 129.47, end: 132.47, ko: "自分磨きしてごめん", en: "자기 관리 열심히 해서 미안해 · Sorry for glowing up!", words: [[129.47,132.05,"自分磨きしてごめん"]] },
        { start: 132.47, end: 135.47, ko: "Chu! ぶりっ子でごめん", en: "Chu! 애교 많아서 미안해 · Sorry for acting cute!", words: [[132.47,133.17,"Chu!"],[133.17,135.05,"ぶりっ子でごめん"]] },
        { start: 135.47, end: 138.47, ko: "虜にしちゃってごめん", en: "푹 빠지게 해서 미안해 · Sorry for making you fall for me!", words: [[135.47,138.05,"虜にしちゃってごめん"]] },
        { start: 138.47, end: 141.47, ko: "ムカついちゃうでしょ？ ざまあw", en: "열받지? 쌤통이야 ㅋ · Makes you mad, right? Too bad!", words: [[138.47,140.5,"ムカついちゃうでしょ？"],[140.5,141.05,"ざまあw"]] },
        { start: 141.47, end: 147.20, ko: "趣味の違い 変わり者と...", en: "취향이 다른 괴짜라고... · Different taste, calling me odd...", words: [[141.47,143.10,"趣味の違い"],[143.10,145.60,"変わり者と..."]] }
      ]
    },
    "fam-09-jd-levelup.mp4": {
      title: "CIARA · LEVEL UP",
      bottomStage: true,
      lyricsOnly: true,
      flamingoBounce: false,
      syncLead: 0.18,
      cues: [
        { start: 98.2, end: 100.75, ko: "Five, four, three, two, one", en: "5, 4, 3, 2, 1!", words: [[98.2,98.98,"Five,"],[98.98,99.77,"four,"],[99.77,100.16,"three,"],[100.16,100.45,"two,"],[100.45,100.73,"one"]] },
        { start: 100.75, end: 101.34, ko: "Leggo! Watch me", en: "가자, 나를 봐!", words: [[100.75,100.98,"Leggo!"],[100.98,101.16,"Watch"],[101.16,101.32,"me"]] },
        { start: 101.34, end: 102.91, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[101.34,101.57,"Level"],[101.57,101.93,"up,"],[102.12,102.36,"level"],[102.36,102.71,"up"]] },
        { start: 102.91, end: 104.47, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[102.91,103.14,"Level"],[103.14,103.38,"up,"],[103.42,103.65,"level"],[103.65,103.89,"up,"],[103.93,104.16,"level"],[104.16,104.4,"up"]] },
        { start: 104.47, end: 106.04, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[104.47,104.71,"Level"],[104.71,105.06,"up,"],[105.26,105.49,"level"],[105.49,105.85,"up"]] },
        { start: 106.04, end: 107.61, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[106.04,106.28,"Level"],[106.28,106.51,"up,"],[106.55,106.79,"level"],[106.79,107.02,"up,"],[107.06,107.3,"level"],[107.3,107.53,"up"]] },
        { start: 107.61, end: 109.18, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[107.61,107.81,"All"],[107.81,108,"this"],[108,108.16,"on"],[108.16,108.36,"me"],[108.36,108.63,"so"],[108.63,109.02,"yummy"]] },
        { start: 109.18, end: 110.75, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[109.18,109.42,"All"],[109.42,109.65,"this"],[109.65,109.93,"so"],[109.93,110.2,"so"],[110.2,110.59,"yummy"]] },
        { start: 110.75, end: 112.32, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[110.75,110.98,"Know"],[110.98,111.22,"you"],[111.22,111.49,"want"],[111.49,111.77,"this"],[111.77,112.16,"yummy"]] },
        { start: 112.32, end: 113.89, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[112.32,112.67,"Yummy"],[112.67,112.91,"all"],[112.91,113.1,"in"],[113.1,113.34,"your"],[113.34,113.73,"tummy"]] },
        { start: 113.89, end: 115.45, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[113.89,114.12,"Level"],[114.12,114.47,"up,"],[114.67,114.91,"level"],[114.91,115.26,"up"]] },
        { start: 115.45, end: 117.02, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[115.45,115.69,"Level"],[115.69,115.93,"up,"],[115.96,116.2,"level"],[116.2,116.44,"up,"],[116.47,116.71,"level"],[116.71,116.95,"up"]] },
        { start: 117.02, end: 118.59, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[117.02,117.26,"Level"],[117.26,117.61,"up,"],[117.81,118.04,"level"],[118.04,118.4,"up"]] },
        { start: 118.59, end: 120.16, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[118.59,118.83,"Level"],[118.83,119.06,"up,"],[119.1,119.34,"level"],[119.34,119.57,"up,"],[119.61,119.85,"level"],[119.85,120.08,"up"]] },
        { start: 120.16, end: 121.73, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[120.16,120.36,"All"],[120.36,120.55,"this"],[120.55,120.71,"on"],[120.71,120.91,"me"],[120.91,121.18,"so"],[121.18,121.57,"yummy"]] },
        { start: 121.73, end: 123.3, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[121.73,121.96,"All"],[121.96,122.2,"this"],[122.2,122.47,"so"],[122.47,122.75,"so"],[122.75,123.14,"yummy"]] },
        { start: 123.3, end: 124.87, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[123.3,123.53,"Know"],[123.53,123.77,"you"],[123.77,124.04,"want"],[124.04,124.32,"this"],[124.32,124.71,"yummy"]] },
        { start: 124.87, end: 126.44, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[124.87,125.22,"Yummy"],[125.22,125.45,"all"],[125.45,125.65,"in"],[125.65,125.89,"your"],[125.89,126.28,"tummy"]] },
        { start: 126.44, end: 128, ko: "Them old mistakes are gone", en: "예전 실수는 다 끝났어", words: [[126.44,126.71,"Them"],[126.71,126.9,"old"],[126.9,127.44,"mistakes"],[127.44,127.63,"are"],[127.63,127.9,"gone"]] },
        { start: 128, end: 129.57, ko: "I won't do them no more", en: "다시는 안 할 거야", words: [[128,128.1,"I"],[128.1,128.44,"won't"],[128.44,128.62,"do"],[128.62,128.96,"them"],[128.96,129.13,"no"],[129.13,129.47,"more"]] },
        { start: 129.57, end: 131.14, ko: "That's old news, there's new news", en: "그건 옛날 얘기, 이제 새 소식이야", words: [[129.57,129.94,"That's"],[129.94,130.12,"old"],[130.12,130.31,"news,"],[130.31,130.73,"there's"],[130.73,130.86,"new"],[130.86,131.04,"news"]] },
        { start: 131.14, end: 132.71, ko: "I done did that before", en: "이미 다 해봤거든", words: [[131.14,131.24,"I"],[131.24,131.56,"done"],[131.56,131.8,"did"],[131.8,132.13,"that"],[132.13,132.61,"before"]] },
        { start: 132.71, end: 134.28, ko: "I turned nothing to something", en: "무에서 유를 창조했어", words: [[132.71,132.78,"I"],[132.78,133.13,"turned"],[133.13,133.54,"nothing"],[133.54,133.66,"to"],[133.66,134.18,"something"]] },
        { start: 134.28, end: 135.85, ko: "My comeback on one hunnid", en: "내 컴백은 100% 완벽해", words: [[134.28,134.42,"My"],[134.42,134.98,"comeback"],[134.98,135.12,"on"],[135.12,135.33,"one"],[135.33,135.75,"hunnid"]] },
        { start: 135.85, end: 137.42, ko: "Less talking, more action", en: "말보단 행동으로 보여줄게", words: [[135.85,136.13,"Less"],[136.13,136.62,"talking,"],[136.62,136.9,"more"],[136.9,137.32,"action"]] },
        { start: 137.42, end: 138.98, ko: "You just gon' see Ci coming", en: "Ci가 오는 걸 보게 될 거야", words: [[137.42,137.62,"You"],[137.62,137.88,"just"],[137.88,138.15,"gon'"],[138.15,138.35,"see"],[138.35,138.48,"Ci"],[138.48,138.88,"coming"]] },
        { start: 138.98, end: 140.55, ko: "I just keep elevating", en: "난 계속 위로 올라가", words: [[138.98,139.08,"I"],[139.08,139.4,"just"],[139.4,139.72,"keep"],[139.72,140.45,"elevating"]] },
        { start: 140.55, end: 142.12, ko: "No losses, just upgrading", en: "패배는 없어, 업그레이드뿐", words: [[140.55,140.69,"No"],[140.69,141.11,"losses,"],[141.11,141.39,"just"],[141.39,142.02,"upgrading"]] },
        { start: 142.12, end: 143.69, ko: "My lessons made blessings", en: "시련은 모두 축복이 됐어", words: [[142.12,142.25,"My"],[142.25,142.72,"lessons"],[142.72,142.99,"made"],[142.99,143.59,"blessings"]] },
        { start: 143.69, end: 145.26, ko: "I turned that into money", en: "그걸 다 성공으로 바꿨지", words: [[143.69,143.78,"I"],[143.78,144.21,"turned"],[144.21,144.51,"that"],[144.51,144.8,"into"],[144.8,145.16,"money"]] },
        { start: 145.26, end: 146.83, ko: "Thank God I never settled", en: "안주하지 않아 다행이야", words: [[145.26,145.61,"Thank"],[145.61,145.81,"God"],[145.81,145.9,"I"],[145.9,146.24,"never"],[146.24,146.73,"settled"]] },
        { start: 146.83, end: 148.4, ko: "This view is so much better", en: "여기서 보는 뷰가 훨씬 멋져", words: [[146.83,147.11,"This"],[147.11,147.32,"view"],[147.32,147.46,"is"],[147.46,147.6,"so"],[147.6,147.88,"much"],[147.88,148.3,"better"]] },
        { start: 148.4, end: 149.96, ko: "I'm chilling, I'm winning", en: "여유롭게 즐기며 승리해", words: [[148.4,148.62,"I'm"],[148.62,149.2,"chilling,"],[149.2,149.42,"I'm"],[149.42,149.86,"winning"]] },
        { start: 149.96, end: 151.53, ko: "Like on another level", en: "완전히 다른 차원으로", words: [[149.96,150.29,"Like"],[150.29,150.45,"on"],[150.45,151.02,"another"],[151.02,151.43,"level"]] },
        { start: 151.53, end: 156.24, ko: "Oh, you can talk all you want", en: "오, 무슨 말을 하든 상관없어", words: [[151.53,151.97,"Oh,"],[151.97,152.63,"you"],[152.63,153.29,"can"],[153.29,154.16,"talk"],[154.16,154.82,"all"],[154.82,155.48,"you"],[155.48,156.14,"want"]] },
        { start: 156.24, end: 157.81, ko: "See me as the greater", en: "더 높아진 나를 봐", words: [[156.24,156.5,"See"],[156.5,156.67,"me"],[156.67,156.85,"as"],[156.85,157.1,"the"],[157.1,157.71,"greater"]] },
        { start: 157.81, end: 159.38, ko: "Nothing I'm afraid of", en: "두려울 게 하나도 없어", words: [[157.81,158.38,"Nothing"],[158.38,158.63,"I'm"],[158.63,159.12,"afraid"],[159.12,159.28,"of"]] },
        { start: 159.38, end: 164.08, ko: "And I can have it all", en: "난 모든 걸 다 가질 수 있어", words: [[159.38,160.23,"And"],[160.23,160.57,"I"],[160.57,161.42,"can"],[161.42,162.56,"have"],[162.56,163.13,"it"],[163.13,163.98,"all"]] },
        { start: 164.08, end: 166.63, ko: "Five, four, three, two, one", en: "5, 4, 3, 2, 1!", words: [[164.08,164.87,"Five,"],[164.87,165.65,"four,"],[165.65,166.04,"three,"],[166.04,166.34,"two,"],[166.34,166.61,"one"]] },
        { start: 166.63, end: 167.22, ko: "Leggo! Watch me", en: "가자, 나를 봐!", words: [[166.63,166.87,"Leggo!"],[166.87,167.04,"Watch"],[167.04,167.2,"me"]] },
        { start: 167.22, end: 168.79, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[167.22,167.45,"Level"],[167.45,167.81,"up,"],[168,168.24,"level"],[168.24,168.59,"up"]] },
        { start: 168.79, end: 170.36, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[168.79,169.02,"Level"],[169.02,169.26,"up,"],[169.3,169.53,"level"],[169.53,169.77,"up,"],[169.81,170.04,"level"],[170.04,170.28,"up"]] },
        { start: 170.36, end: 171.93, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[170.36,170.59,"Level"],[170.59,170.95,"up,"],[171.14,171.38,"level"],[171.38,171.73,"up"]] },
        { start: 171.93, end: 173.49, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[171.93,172.16,"Level"],[172.16,172.4,"up,"],[172.44,172.67,"level"],[172.67,172.91,"up,"],[172.95,173.18,"level"],[173.18,173.42,"up"]] },
        { start: 173.49, end: 175.06, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[173.49,173.69,"All"],[173.69,173.89,"this"],[173.89,174.04,"on"],[174.04,174.24,"me"],[174.24,174.51,"so"],[174.51,174.91,"yummy"]] },
        { start: 175.06, end: 176.63, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[175.06,175.3,"All"],[175.3,175.53,"this"],[175.53,175.81,"so"],[175.81,176.08,"so"],[176.08,176.47,"yummy"]] },
        { start: 176.63, end: 178.2, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[176.63,176.87,"Know"],[176.87,177.1,"you"],[177.1,177.38,"want"],[177.38,177.65,"this"],[177.65,178.04,"yummy"]] },
        { start: 178.2, end: 179.77, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[178.2,178.55,"Yummy"],[178.55,178.79,"all"],[178.79,178.98,"in"],[178.98,179.22,"your"],[179.22,179.61,"tummy"]] },
        { start: 179.77, end: 181.34, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[179.77,180,"Level"],[180,180.36,"up,"],[180.55,180.79,"level"],[180.79,181.14,"up"]] },
        { start: 181.34, end: 182.91, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[181.34,181.57,"Level"],[181.57,181.81,"up,"],[181.85,182.08,"level"],[182.08,182.32,"up,"],[182.36,182.59,"level"],[182.59,182.83,"up"]] },
        { start: 182.91, end: 184.47, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[182.91,183.14,"Level"],[183.14,183.49,"up,"],[183.69,183.93,"level"],[183.93,184.28,"up"]] },
        { start: 184.47, end: 186.04, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[184.47,184.71,"Level"],[184.71,184.95,"up,"],[184.98,185.22,"level"],[185.22,185.45,"up,"],[185.49,185.73,"level"],[185.73,185.96,"up"]] },
        { start: 186.04, end: 187.61, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[186.04,186.24,"All"],[186.24,186.44,"this"],[186.44,186.59,"on"],[186.59,186.79,"me"],[186.79,187.06,"so"],[187.06,187.45,"yummy"]] },
        { start: 187.61, end: 189.18, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[187.61,187.85,"All"],[187.85,188.08,"this"],[188.08,188.36,"so"],[188.36,188.63,"so"],[188.63,189.02,"yummy"]] },
        { start: 189.18, end: 190.75, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[189.18,189.42,"Know"],[189.42,189.65,"you"],[189.65,189.93,"want"],[189.93,190.2,"this"],[190.2,190.59,"yummy"]] },
        { start: 190.75, end: 192.32, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[190.75,191.1,"Yummy"],[191.1,191.34,"all"],[191.34,191.53,"in"],[191.53,191.77,"your"],[191.77,192.16,"tummy"]] },
        { start: 192.32, end: 193.20, ko: "Fake friends get dropped", en: "가짜 친구는 쳐내버려", words: [[192.32,192.54,"Fake"],[192.54,192.84,"friends"],[192.84,192.98,"get"],[192.98,193.18,"dropped"]] },
        { start: 193.20, end: 193.89, ko: "Like weight", en: "무게 덜어내듯", words: [[193.20,193.48,"Like"],[193.48,193.82,"weight"]] },
        { start: 193.89, end: 195.45, ko: "Team love, don't want no hate", en: "사랑만 원해, 미움은 사절", words: [[193.89,194.16,"Team"],[194.16,194.42,"love,"],[194.42,194.75,"don't"],[194.75,194.95,"want"],[194.95,195.08,"no"],[195.08,195.35,"hate"]] },
        { start: 195.45, end: 197.02, ko: "I'm grindin', I'm shinin'", en: "열심히 달리고 빛나", words: [[195.45,195.66,"I'm"],[195.66,196.22,"grindin',"],[196.22,196.43,"I'm"],[196.43,196.92,"shinin'"]] },
        { start: 197.02, end: 198.59, ko: "Up, up, up on my way", en: "위로, 위로 계속 올라가", words: [[197.02,197.27,"Up,"],[197.27,197.51,"up,"],[197.51,197.76,"up"],[197.76,198,"on"],[198,198.25,"my"],[198.25,198.49,"way"]] },
        { start: 198.59, end: 200.16, ko: "Thank God I never settled", en: "안주하지 않아 다행이야", words: [[198.59,198.94,"Thank"],[198.94,199.14,"God"],[199.14,199.23,"I"],[199.23,199.57,"never"],[199.57,200.06,"settled"]] },
        { start: 200.16, end: 201.73, ko: "This view is so much better", en: "여기서 보는 뷰가 훨씬 멋져", words: [[200.16,200.44,"This"],[200.44,200.65,"view"],[200.65,200.79,"is"],[200.79,200.93,"so"],[200.93,201.21,"much"],[201.21,201.63,"better"]] },
        { start: 201.73, end: 203.3, ko: "I'm chilling, I'm winning", en: "여유롭게 즐기며 승리해", words: [[201.73,201.95,"I'm"],[201.95,202.54,"chilling,"],[202.54,202.76,"I'm"],[202.76,203.2,"winning"]] },
        { start: 203.3, end: 204.87, ko: "Like on another level", en: "완전히 다른 차원으로", words: [[203.3,203.63,"Like"],[203.63,203.79,"on"],[203.79,204.36,"another"],[204.36,204.77,"level"]] },
        { start: 204.87, end: 209.57, ko: "Oh, you can talk all you want", en: "오, 무슨 말을 하든 상관없어", words: [[204.87,205.31,"Oh,"],[205.31,205.97,"you"],[205.97,206.62,"can"],[206.62,207.5,"talk"],[207.5,208.16,"all"],[208.16,208.81,"you"],[208.81,209.47,"want"]] },
        { start: 209.57, end: 211.14, ko: "See me as the greater", en: "더 높아진 나를 봐", words: [[209.57,209.83,"See"],[209.83,210,"me"],[210,210.18,"as"],[210.18,210.43,"the"],[210.43,211.04,"greater"]] },
        { start: 211.14, end: 212.71, ko: "Nothing I'm afraid of", en: "두려울 게 하나도 없어", words: [[211.14,211.71,"Nothing"],[211.71,211.96,"I'm"],[211.96,212.45,"afraid"],[212.45,212.61,"of"]] },
        { start: 212.71, end: 217.42, ko: "And I can have it all", en: "난 모든 걸 다 가질 수 있어", words: [[212.71,213.56,"And"],[213.56,213.91,"I"],[213.91,214.76,"can"],[214.76,215.9,"have"],[215.9,216.47,"it"],[216.47,217.32,"all"]] },
        { start: 217.42, end: 219.96, ko: "Five, four, three, two, one", en: "5, 4, 3, 2, 1!", words: [[217.42,218.2,"Five,"],[218.2,218.98,"four,"],[218.98,219.38,"three,"],[219.38,219.67,"two,"],[219.67,219.95,"one"]] },
        { start: 219.96, end: 220.55, ko: "Leggo! Watch me", en: "가자, 나를 봐!", words: [[219.96,220.2,"Leggo!"],[220.2,220.38,"Watch"],[220.38,220.53,"me"]] },
        { start: 220.55, end: 222.12, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[220.55,220.79,"Level"],[220.79,221.14,"up,"],[221.34,221.57,"level"],[221.57,221.93,"up"]] },
        { start: 222.12, end: 223.69, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[222.12,222.36,"Level"],[222.36,222.59,"up,"],[222.63,222.87,"level"],[222.87,223.1,"up,"],[223.14,223.38,"level"],[223.38,223.61,"up"]] },
        { start: 223.69, end: 225.26, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[223.69,223.93,"Level"],[223.93,224.28,"up,"],[224.47,224.71,"level"],[224.71,225.06,"up"]] },
        { start: 225.26, end: 226.83, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[225.26,225.49,"Level"],[225.49,225.73,"up,"],[225.77,226,"level"],[226,226.24,"up,"],[226.28,226.51,"level"],[226.51,226.75,"up"]] },
        { start: 226.83, end: 228.4, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[226.83,227.02,"All"],[227.02,227.22,"this"],[227.22,227.38,"on"],[227.38,227.57,"me"],[227.57,227.85,"so"],[227.85,228.24,"yummy"]] },
        { start: 228.4, end: 229.96, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[228.4,228.63,"All"],[228.63,228.87,"this"],[228.87,229.14,"so"],[229.14,229.42,"so"],[229.42,229.81,"yummy"]] },
        { start: 229.96, end: 231.53, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[229.96,230.2,"Know"],[230.2,230.44,"you"],[230.44,230.71,"want"],[230.71,230.98,"this"],[230.98,231.38,"yummy"]] },
        { start: 231.53, end: 233.1, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[231.53,231.89,"Yummy"],[231.89,232.12,"all"],[232.12,232.32,"in"],[232.32,232.55,"your"],[232.55,232.95,"tummy"]] },
        { start: 233.1, end: 234.67, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[233.1,233.34,"Level"],[233.34,233.69,"up,"],[233.89,234.12,"level"],[234.12,234.47,"up"]] },
        { start: 234.67, end: 236.24, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[234.67,234.91,"Level"],[234.91,235.14,"up,"],[235.18,235.42,"level"],[235.42,235.65,"up,"],[235.69,235.93,"level"],[235.93,236.16,"up"]] },
        { start: 236.24, end: 237.81, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[236.24,236.47,"Level"],[236.47,236.83,"up,"],[237.02,237.26,"level"],[237.26,237.61,"up"]] },
        { start: 237.81, end: 239.38, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[237.81,238.04,"Level"],[238.04,238.28,"up,"],[238.32,238.55,"level"],[238.55,238.79,"up,"],[238.83,239.06,"level"],[239.06,239.3,"up"]] },
        { start: 239.38, end: 240.95, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[239.38,239.57,"All"],[239.57,239.77,"this"],[239.77,239.93,"on"],[239.93,240.12,"me"],[240.12,240.4,"so"],[240.4,240.79,"yummy"]] },
        { start: 240.95, end: 242.51, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[240.95,241.18,"All"],[241.18,241.42,"this"],[241.42,241.69,"so"],[241.69,241.96,"so"],[241.96,242.36,"yummy"]] },
        { start: 242.51, end: 244.08, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[242.51,242.75,"Know"],[242.75,242.98,"you"],[242.98,243.26,"want"],[243.26,243.53,"this"],[243.53,243.93,"yummy"]] },
        { start: 244.08, end: 245.65, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[244.08,244.44,"Yummy"],[244.44,244.67,"all"],[244.67,244.87,"in"],[244.87,245.1,"your"],[245.1,245.49,"tummy"]] },
        { start: 245.65, end: 248.79, ko: "All this so so level on another level", en: "차원이 다른 이 스웨그, 완전히 다른 레벨로", words: [[245.65,245.95,"All"],[245.95,246.28,"this"],[246.28,246.55,"so"],[246.55,246.82,"so"],[246.82,247.22,"level"],[247.22,247.46,"on"],[247.46,248.18,"another"],[248.18,248.68,"level"]] },
        { start: 248.79, end: 251.93, ko: "Elevate your level, le-le-le-level", en: "너의 레벨을 끌어올려, 레-레-레-레벨!", words: [[248.79,249.58,"Elevate"],[249.58,250.03,"your"],[250.03,250.59,"level,"],[250.59,251.83,"le-le-le-level"]] },
        { start: 251.93, end: 253.49, ko: "Graduate your level", en: "한 단계 졸업해", words: [[251.93,252.62,"Graduate"],[252.62,252.96,"your"],[252.96,253.39,"level"]] },
        { start: 253.49, end: 255.06, ko: "There's no one on it", en: "아무도 못 따라와", words: [[253.49,254.13,"There's"],[254.13,254.32,"no"],[254.32,254.59,"one"],[254.59,254.78,"on"],[254.78,254.96,"it"]] },
        { start: 255.06, end: 258.2, ko: "Nah, nah, nah, ayy", en: "나 나 나 에이!", words: [[255.06,255.82,"Nah,"],[255.82,256.58,"nah,"],[256.58,257.34,"nah,"],[257.34,258.1,"ayy"]] },
        { start: 258.2, end: 259.77, ko: "All this so so level", en: "차원이 다른 이 스웨그", words: [[258.2,258.48,"All"],[258.48,258.80,"this"],[258.80,259.06,"so"],[259.06,259.30,"so"],[259.30,259.68,"level"]] },
        { start: 259.77, end: 261.34, ko: "On another level", en: "완전히 다른 레벨로", words: [[259.77,259.98,"On"],[259.98,260.71,"another"],[260.71,261.24,"level"]] },
        { start: 261.34, end: 264.47, ko: "Elevate your level, le-le-le-level", en: "너의 레벨을 끌어올려, 레-레-레-레벨!", words: [[261.34,262.13,"Elevate"],[262.13,262.57,"your"],[262.57,263.14,"level,"],[263.14,264.37,"le-le-le-level"]] },
        { start: 264.47, end: 266.04, ko: "Graduate your level", en: "한 단계 졸업해", words: [[264.47,265.16,"Graduate"],[265.16,265.51,"your"],[265.51,265.94,"level"]] },
        { start: 266.04, end: 267.61, ko: "There's no one on it", en: "아무도 못 따라와", words: [[266.04,266.68,"There's"],[266.68,266.87,"no"],[266.87,267.14,"one"],[267.14,267.33,"on"],[267.33,267.51,"it"]] },
        { start: 267.61, end: 270.75, ko: "Nah, nah, nah, ayy", en: "나 나 나 에이!", words: [[267.61,268.37,"Nah,"],[268.37,269.13,"nah,"],[269.13,269.89,"nah,"],[269.89,270.65,"ayy"]] },
        { start: 270.75, end: 272.32, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[270.75,270.98,"Level"],[270.98,271.34,"up,"],[271.53,271.77,"level"],[271.77,272.12,"up"]] },
        { start: 272.32, end: 273.89, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[272.32,272.55,"Level"],[272.55,272.79,"up,"],[272.83,273.06,"level"],[273.06,273.3,"up,"],[273.34,273.57,"level"],[273.57,273.81,"up"]] },
        { start: 273.89, end: 275.45, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[273.89,274.12,"Level"],[274.12,274.47,"up,"],[274.67,274.91,"level"],[274.91,275.26,"up"]] },
        { start: 275.45, end: 277.02, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[275.45,275.69,"Level"],[275.69,275.93,"up,"],[275.96,276.2,"level"],[276.2,276.44,"up,"],[276.47,276.71,"level"],[276.71,276.95,"up"]] },
        { start: 277.02, end: 278.59, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[277.02,277.22,"All"],[277.22,277.42,"this"],[277.42,277.57,"on"],[277.57,277.77,"me"],[277.77,278.04,"so"],[278.04,278.44,"yummy"]] },
        { start: 278.59, end: 280.16, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[278.59,278.83,"All"],[278.83,279.06,"this"],[279.06,279.34,"so"],[279.34,279.61,"so"],[279.61,280,"yummy"]] },
        { start: 280.16, end: 281.73, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[280.16,280.4,"Know"],[280.4,280.63,"you"],[280.63,280.91,"want"],[280.91,281.18,"this"],[281.18,281.57,"yummy"]] },
        { start: 281.73, end: 283.3, ko: "Yummy all in your tummy", en: "이 매력에 빠져들어", words: [[281.73,282.08,"Yummy"],[282.08,282.32,"all"],[282.32,282.51,"in"],[282.51,282.75,"your"],[282.75,283.14,"tummy"]] },
        { start: 283.3, end: 284.87, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[283.3,283.53,"Level"],[283.53,283.89,"up,"],[284.08,284.32,"level"],[284.32,284.67,"up"]] },
        { start: 284.87, end: 286.44, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[284.87,285.1,"Level"],[285.1,285.34,"up,"],[285.38,285.61,"level"],[285.61,285.85,"up,"],[285.89,286.12,"level"],[286.12,286.36,"up"]] },
        { start: 286.44, end: 288, ko: "Level up, level up", en: "레벨 업, 레벨 업!", words: [[286.44,286.67,"Level"],[286.67,287.02,"up,"],[287.22,287.45,"level"],[287.45,287.81,"up"]] },
        { start: 288, end: 289.57, ko: "Level up, level up, level up", en: "레벨 업, 레벨 업, 레벨 업!", words: [[288,288.24,"Level"],[288.24,288.47,"up,"],[288.51,288.75,"level"],[288.75,288.98,"up,"],[289.02,289.26,"level"],[289.26,289.49,"up"]] },
        { start: 289.57, end: 291.14, ko: "All this on me so yummy", en: "내 모든 게 너무 멋져", words: [[289.57,289.77,"All"],[289.77,289.96,"this"],[289.96,290.12,"on"],[290.12,290.32,"me"],[290.32,290.59,"so"],[290.59,290.98,"yummy"]] },
        { start: 291.14, end: 292.71, ko: "All this so so yummy", en: "이 스웨그 너무 멋져", words: [[291.14,291.38,"All"],[291.38,291.61,"this"],[291.61,291.89,"so"],[291.89,292.16,"so"],[292.16,292.55,"yummy"]] },
        { start: 292.71, end: 294.28, ko: "Know you want this yummy", en: "너도 이거 원하잖아", words: [[292.71,292.95,"Know"],[292.95,293.18,"you"],[293.18,293.45,"want"],[293.45,293.73,"this"],[293.73,294.12,"yummy"]] },
        { start: 294.28, end: 295.85, ko: "Yummy all in your tummy", en: "완벽한 피니시!! ♪", words: [[294.28,294.63,"Yummy"],[294.63,294.87,"all"],[294.87,295.06,"in"],[295.06,295.3,"your"],[295.3,295.69,"tummy"]] }
      ]
    },
    "fam-11-jd-boys.mp4": {
      title: "LIZZO · BOYS (VOGUING VERSION)",
      bottomStage: true,
      lyricsOnly: true,
      flamingoBounce: false,
      syncLead: 0.16,
      cues: [
        { start: 30.85, end: 32.65, ko: "Ay boy whatcha say boy?", en: "이봐 보이, 뭐라고 했어?", words: [[30.85,31.22,"Ay"],[31.22,31.65,"boy"],[31.65,32.02,"whatcha"],[32.02,32.32,"say"],[32.32,32.60,"boy?"]] },
        { start: 32.65, end: 33.75, ko: "You tryna play coy", en: "내숭 떠는 거야?", words: [[32.65,32.88,"You"],[32.88,33.15,"tryna"],[33.15,33.42,"play"],[33.42,33.72,"coy"]] },
        { start: 33.75, end: 34.80, ko: "Like a Gameboy?", en: "게임보이처럼?", words: [[33.75,33.98,"Like"],[33.98,34.14,"a"],[34.14,34.72,"Gameboy?"]] },
        { start: 34.80, end: 35.85, ko: "Hit my phone boy", en: "내 폰으로 연락해", words: [[34.80,35.02,"Hit"],[35.02,35.24,"my"],[35.24,35.52,"phone"],[35.52,35.82,"boy"]] },
        { start: 35.85, end: 36.90, ko: "Is you home boy?", en: "집에 있어?", words: [[35.85,36.05,"Is"],[36.05,36.25,"you"],[36.25,36.55,"home"],[36.55,36.85,"boy?"]] },
        { start: 36.90, end: 37.95, ko: "Are you alone boy?", en: "혼자 있어?", words: [[36.90,37.10,"Are"],[37.10,37.30,"you"],[37.30,37.65,"alone"],[37.65,37.92,"boy?"]] },
        { start: 37.95, end: 39.00, ko: "Come give me ... boy", en: "이리 와 봐, 보이", words: [[37.95,38.18,"Come"],[38.18,38.40,"give"],[38.40,38.58,"me"],[38.58,38.75,"..."],[38.75,38.96,"boy"]] },
        { start: 39.00, end: 40.05, ko: "Got a boy with degrees", en: "학위 가진 남자도", words: [[39.00,39.20,"Got"],[39.20,39.32,"a"],[39.32,39.54,"boy"],[39.54,39.72,"with"],[39.72,40.02,"degrees"]] },
        { start: 40.05, end: 41.05, ko: "A boy in the streets", en: "거리의 남자도", words: [[40.05,40.18,"A"],[40.18,40.42,"boy"],[40.42,40.58,"in"],[40.58,40.74,"the"],[40.74,41.02,"streets"]] },
        { start: 41.05, end: 43.05, ko: "A boy on his knees he a man ...", en: "무릎 꿇은 남자, 진짜 멋진 남자", words: [[41.05,41.20,"A"],[41.20,41.44,"boy"],[41.44,41.64,"on"],[41.64,41.82,"his"],[41.82,42.15,"knees"],[42.15,42.32,"he"],[42.32,42.45,"a"],[42.45,42.78,"man"],[42.78,43.00,"..."]] },
        { start: 43.05, end: 44.85, ko: "Sheesh it's all Greek to me", en: "어머, 다 알쏭달쏭해", words: [[43.05,43.58,"Sheesh"],[43.58,43.82,"it's"],[43.82,44.08,"all"],[44.08,44.42,"Greek"],[44.42,44.62,"to"],[44.62,44.82,"me"]] },
        { start: 44.85, end: 46.30, ko: "Got this boy speaking Spanish", en: "스페인어까지 하게 만들지", words: [[44.85,45.08,"Got"],[45.08,45.32,"this"],[45.32,45.56,"boy"],[45.56,45.90,"speaking"],[45.90,46.26,"Spanish"]] },
        { start: 46.30, end: 47.65, ko: "Ay Papi", en: "아이 파피!", words: [[46.30,46.75,"Ay"],[46.75,47.55,"Papi"]] },
        { start: 47.65, end: 51.50, ko: "Baby I don't need you", en: "자기야, 난 네가 필요한 건 아냐", words: [[47.65,48.18,"Baby"],[48.18,48.55,"I"],[48.55,49.02,"don't"],[49.02,49.85,"need"],[49.85,51.25,"you"]] },
        { start: 51.50, end: 55.50, ko: "I just wanna freak you", en: "그냥 신나게 놀고 싶을 뿐이야", words: [[51.50,51.90,"I"],[51.90,52.35,"just"],[52.35,52.95,"wanna"],[52.95,53.95,"freak"],[53.95,55.25,"you"]] },
        { start: 55.50, end: 59.40, ko: "I heard you a freak too", en: "너도 똑같다고 들었거든", words: [[55.50,55.82,"I"],[55.82,56.28,"heard"],[56.28,56.68,"you"],[56.68,56.95,"a"],[56.95,57.80,"freak"],[57.80,59.15,"too"]] },
        { start: 59.40, end: 61.00, ko: "What's two plus two?", en: "2 더하기 2는?", words: [[59.40,59.82,"What's"],[59.82,60.18,"two"],[60.18,60.52,"plus"],[60.52,60.92,"two?"]] },
        { start: 61.00, end: 63.20, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[61.00,61.55,"Four"],[61.55,62.08,"three"],[62.08,62.60,"two"],[62.60,63.12,"ow"]] },
        { start: 63.20, end: 67.60, ko: "Boys boys boys", en: "보이즈 보이즈 보이즈! ♪", words: [[63.20,64.25,"Boys"],[64.25,66.65,"boys"],[66.65,67.50,"boys"]] },
        { start: 67.60, end: 69.50, ko: "Make a girl go crazy", en: "날 미치게 만들어!", words: [[67.60,67.92,"Make"],[67.92,68.08,"a"],[68.08,68.38,"girl"],[68.38,68.68,"go"],[68.68,69.42,"crazy"]] },
        { start: 69.50, end: 71.30, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[69.50,69.92,"Four"],[69.92,70.35,"three"],[70.35,70.80,"two"],[70.80,71.22,"ow"]] },
        { start: 71.30, end: 75.50, ko: "Boys boys boys", en: "보이즈 보이즈 보이즈! ♪", words: [[71.30,72.30,"Boys"],[72.30,74.65,"boys"],[74.65,75.42,"boys"]] },
        { start: 75.50, end: 77.20, ko: "Make a girl go crazy", en: "날 미치게 만들어!", words: [[75.50,75.82,"Make"],[75.82,75.98,"a"],[75.98,76.26,"girl"],[76.26,76.55,"go"],[76.55,77.15,"crazy"]] },
        { start: 77.20, end: 78.55, ko: "Four three", en: "4, 3!", words: [[77.20,77.85,"Four"],[77.85,78.48,"three"]] },
        { start: 78.55, end: 80.80, ko: "I like big boys itty bitty boys", en: "덩치 큰 남자도, 아담한 남자도 좋아", words: [[78.55,78.82,"I"],[78.82,79.16,"like"],[79.16,79.48,"big"],[79.48,79.88,"boys"],[79.88,80.16,"itty"],[80.16,80.44,"bitty"],[80.44,80.76,"boys"]] },
        { start: 80.80, end: 82.80, ko: "Mississippi boys inner city boys", en: "미시시피 남자도, 도시 남자도 다 좋아", words: [[80.80,81.42,"Mississippi"],[81.42,81.76,"boys"],[81.76,82.06,"inner"],[82.06,82.40,"city"],[82.40,82.76,"boys"]] },
        { start: 82.80, end: 84.00, ko: "I like the pretty boys", en: "예쁜 남자도 좋아", words: [[82.80,82.98,"I"],[82.98,83.22,"like"],[83.22,83.40,"the"],[83.40,83.70,"pretty"],[83.70,83.96,"boys"]] },
        { start: 84.00, end: 85.00, ko: "With the bow tie", en: "나비넥타이 맨", words: [[84.00,84.22,"With"],[84.22,84.42,"the"],[84.42,84.68,"bow"],[84.68,84.96,"tie"]] },
        { start: 85.00, end: 86.00, ko: "Get your nails did", en: "네일도 멋지게 받고", words: [[85.00,85.22,"Get"],[85.22,85.44,"your"],[85.44,85.72,"nails"],[85.72,85.96,"did"]] },
        { start: 86.00, end: 87.00, ko: "Let it blow dry", en: "드라이도 멋지게 해 봐", words: [[86.00,86.22,"Let"],[86.22,86.40,"it"],[86.40,86.68,"blow"],[86.68,86.96,"dry"]] },
        { start: 87.00, end: 88.00, ko: "I like a big beard", en: "풍성한 수염도 좋아", words: [[87.00,87.18,"I"],[87.18,87.38,"like"],[87.38,87.52,"a"],[87.52,87.72,"big"],[87.72,87.96,"beard"]] },
        { start: 88.00, end: 89.00, ko: "I like a clean face", en: "깔끔한 얼굴도 좋아", words: [[88.00,88.18,"I"],[88.18,88.38,"like"],[88.38,88.52,"a"],[88.52,88.74,"clean"],[88.74,88.96,"face"]] },
        { start: 89.00, end: 90.00, ko: "I don't discriminate", en: "난 차별 안 해", words: [[89.00,89.18,"I"],[89.18,89.42,"don't"],[89.42,89.96,"discriminate"]] },
        { start: 90.00, end: 91.00, ko: "Come and get a taste", en: "어서 이리 와 봐", words: [[90.00,90.22,"Come"],[90.22,90.40,"and"],[90.40,90.58,"get"],[90.58,90.72,"a"],[90.72,90.96,"taste"]] },
        { start: 91.00, end: 92.00, ko: "From the playboys", en: "플레이보이부터", words: [[91.00,91.26,"From"],[91.26,91.46,"the"],[91.46,91.96,"playboys"]] },
        { start: 92.00, end: 93.00, ko: "To the gay boys", en: "게이 보이즈까지", words: [[92.00,92.22,"To"],[92.22,92.42,"the"],[92.42,92.70,"gay"],[92.70,92.96,"boys"]] },
        { start: 93.00, end: 94.00, ko: "Go and slay boys", en: "멋지게 찢어 봐", words: [[93.00,93.22,"Go"],[93.22,93.40,"and"],[93.40,93.70,"slay"],[93.70,93.96,"boys"]] },
        { start: 94.00, end: 95.80, ko: "You my fave boys", en: "넌 내가 제일 좋아하는 보이즈!", words: [[94.00,94.32,"You"],[94.32,94.62,"my"],[94.62,95.02,"fave"],[95.02,95.68,"boys"]] },
        { start: 96.00, end: 98.70, ko: "Baby I don't need you", en: "자기야, 난 네가 필요한 건 아냐", words: [[96.00,96.52,"Baby"],[96.52,96.88,"I"],[96.88,97.35,"don't"],[97.35,98.05,"need"],[98.05,98.65,"you"]] },
        { start: 98.70, end: 100.00, ko: "No I don't need", en: "응, 필요 없어", words: [[98.70,99.00,"No"],[99.00,99.22,"I"],[99.22,99.55,"don't"],[99.55,99.95,"need"]] },
        { start: 100.00, end: 102.70, ko: "I just wanna freak you", en: "그냥 신나게 놀고 싶을 뿐이야", words: [[100.00,100.38,"I"],[100.38,100.82,"just"],[100.82,101.38,"wanna"],[101.38,102.08,"freak"],[102.08,102.65,"you"]] },
        { start: 102.70, end: 104.00, ko: "Want I want it bad", en: "정말 원해", words: [[102.70,103.00,"Want"],[103.00,103.22,"I"],[103.22,103.52,"want"],[103.52,103.72,"it"],[103.72,103.96,"bad"]] },
        { start: 104.00, end: 106.50, ko: "I heard you a freak too", en: "너도 똑같다고 들었거든", words: [[104.00,104.32,"I"],[104.32,104.76,"heard"],[104.76,105.12,"you"],[105.12,105.38,"a"],[105.38,105.95,"freak"],[105.95,106.45,"too"]] },
        { start: 106.50, end: 107.80, ko: "That's right", en: "맞아!", words: [[106.50,107.12,"That's"],[107.12,107.75,"right"]] },
        { start: 107.80, end: 109.30, ko: "What's two plus two?", en: "2 더하기 2는?", words: [[107.80,108.18,"What's"],[108.18,108.52,"two"],[108.52,108.86,"plus"],[108.86,109.25,"two?"]] },
        { start: 109.30, end: 111.50, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[109.30,109.85,"Four"],[109.85,110.38,"three"],[110.38,110.90,"two"],[110.90,111.42,"ow"]] },
        { start: 111.50, end: 115.60, ko: "Boys boys boys", en: "보이즈 보이즈 보이즈! ♪", words: [[111.50,112.50,"Boys"],[112.50,114.75,"boys"],[114.75,115.52,"boys"]] },
        { start: 115.60, end: 117.45, ko: "Make a girl go crazy", en: "날 미치게 만들어!", words: [[115.60,115.92,"Make"],[115.92,116.08,"a"],[116.08,116.38,"girl"],[116.38,116.68,"go"],[116.68,117.38,"crazy"]] },
        { start: 117.45, end: 119.50, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[117.45,117.95,"Four"],[117.95,118.45,"three"],[118.45,118.95,"two"],[118.95,119.42,"ow"]] },
        { start: 119.50, end: 123.60, ko: "Boys boys boys", en: "보이즈 보이즈 보이즈! ♪", words: [[119.50,120.50,"Boys"],[120.50,122.75,"boys"],[122.75,123.52,"boys"]] },
        { start: 123.60, end: 125.45, ko: "Make a girl go crazy", en: "날 미치게 만들어!", words: [[123.60,123.92,"Make"],[123.92,124.08,"a"],[124.08,124.38,"girl"],[124.38,124.68,"go"],[124.68,125.38,"crazy"]] },
        { start: 125.45, end: 127.60, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[125.45,125.95,"Four"],[125.95,126.45,"three"],[126.45,126.95,"two"],[126.95,127.50,"ow"]] },
        { start: 127.60, end: 156.50, isInstrumental: true, ko: "♪ Vogue Dance Break — Strike a Pose!", en: "보깅 댄스 브레이크 타임!! 💃✨" },
        { start: 156.50, end: 159.45, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[156.50,157.25,"Four"],[157.25,157.95,"three"],[157.95,158.65,"two"],[158.65,159.35,"ow"]] },
        { start: 159.45, end: 163.60, ko: "Boys boys boys", en: "보이즈 보이즈 보이즈! ♪", words: [[159.45,160.45,"Boys"],[160.45,162.75,"boys"],[162.75,163.52,"boys"]] },
        { start: 163.60, end: 165.45, ko: "Make a girl go crazy", en: "날 미치게 만들어!", words: [[163.60,163.92,"Make"],[163.92,164.08,"a"],[164.08,164.38,"girl"],[164.38,164.68,"go"],[164.68,165.38,"crazy"]] },
        { start: 165.45, end: 167.45, ko: "Four three two ow", en: "4, 3, 2, 아우!", words: [[165.45,165.95,"Four"],[165.95,166.45,"three"],[166.45,166.95,"two"],[166.95,167.38,"ow"]] },
        { start: 167.45, end: 171.60, ko: "Boys boys boys", en: "보이즈 보이즈 보이즈! ♪", words: [[167.45,168.45,"Boys"],[168.45,170.75,"boys"],[170.75,171.52,"boys"]] },
        { start: 171.60, end: 173.60, ko: "Make a girl go crazy", en: "날 미치게 만들어!", words: [[171.60,171.92,"Make"],[171.92,172.08,"a"],[172.08,172.38,"girl"],[172.38,172.68,"go"],[172.68,173.50,"crazy"]] },
        { start: 173.60, end: 175.80, ko: "Ow", en: "아우!! 👑", words: [[173.60,175.50,"Ow"]] }
      ]
    }
  };

  // Derive shifted Just Dance lyric tracks for the 2-Hour Director's Cut trimmed clips
  const shiftCornerTrack = (srcKey, dstKey, deltaSec) => {
    const src = CORNER_SONG_LYRICS[srcKey];
    if (!src) return;
    const r2 = (n) => Math.round((n + deltaSec) * 100) / 100;
    CORNER_SONG_LYRICS[dstKey] = {
      ...src,
      cues: src.cues.map((c) => ({
        ...c,
        start: r2(c.start),
        end: r2(c.end),
        words: Array.isArray(c.words) ? c.words.map(([ws, we, w]) => [r2(ws), r2(we), w]) : undefined
      }))
    };
  };
  shiftCornerTrack("fam-09-jd-levelup.mp4", "trim-f15-levelup.mp4", -89.0);
  shiftCornerTrack("fam-11-jd-boys.mp4", "trim-f18-boys.mp4", -28.0);

  // Pre-compute clean portal pre-entry lead (`appear`) on every track cue so IKUK+Flamingo lands on Word 0 AT exact cue.start
  Object.values(CORNER_SONG_LYRICS).forEach((track) => {
    let prevEnd = 0;
    track.cues.forEach((cue, idx) => {
      const gap = idx === 0 ? 0.35 : Math.max(0, cue.start - prevEnd);
      cue.appear = (cue.isInstrumental || track.lyricsOnly)
        ? cue.start
        : (idx === 0 ? Math.max(0, cue.start - 0.28) : Math.max(prevEnd, cue.start - Math.min(0.24, gap)));
      prevEnd = cue.end;
    });
  });

  function buildCornerCueWords(cue) {
    if (cue._words) return cue._words;
    if (Array.isArray(cue.words) && cue.words.length) {
      cue._words = cue.words.map(([start, end, word]) => ({ word, start, end }));
      cue.singEnd = cue._words[cue._words.length - 1].end;
      return cue._words;
    }
    const rawWords = String(cue.ko || "").trim().split(/\s+/).filter(Boolean);
    const dur = Math.max(0.4, cue.end - cue.start);
    const singDur = Number.isFinite(cue.singDur)
      ? Math.min(dur, Math.max(0.32, cue.singDur))
      : Math.max(0.32, dur - Math.min(0.18, dur * 0.08));
    cue.singEnd = cue.start + singDur;
    const weights = rawWords.map((w) => {
      const clean = w.replace(/[~!?,.\-—♪]/g, "");
      return Math.max(1.2, clean.length);
    });
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    let cursor = cue.start;
    cue._words = rawWords.map((word, i) => {
      const wDur = (weights[i] / totalW) * singDur;
      const start = cursor;
      const end = i === rawWords.length - 1 ? cue.singEnd : cursor + wDur;
      cursor = end;
      return { word, start, end };
    });
    return cue._words;
  }

  function hideCornerSongLyrics() {
    state.lastSongLyricKey = "";
    state.songLastWordIdx = -1;
    state.songActiveCard = null;
    state.songDust = [];
    if (els.songLyrics) {
      els.songLyrics.hidden = true;
      els.songLyrics.classList.remove("is-bottom-stage", "is-fam-wing", "is-lyrics-only");
    }
    if (els.subtitles) {
      els.subtitles.classList.remove("is-wing-dock");
      els.subtitles.style.removeProperty("--dock-left");
      els.subtitles.style.removeProperty("--dock-right");
    }
    if (els.songKo) els.songKo.innerHTML = "";
    if (els.songEn) els.songEn.textContent = "";
    if (els.songNext) {
      els.songNext.textContent = "";
      els.songNext.hidden = true;
    }
    if (!state.totgaMode) {
      if (els.flamingo) els.flamingo.hidden = true;
      if (els.lyricCanvas) {
        const ctx = els.lyricCanvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, els.lyricCanvas.width, els.lyricCanvas.height);
        els.lyricCanvas.hidden = true;
      }
    }
  }

  function spawnSongSparkBurst(x, y, count, colorIce = false) {
    if (!state.songDust) state.songDust = [];
    for (let k = 0; k < count; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 20 + Math.random() * 48;
      state.songDust.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: 1.35 + Math.random() * 2.2,
        life: 1,
        decay: 1.3 + Math.random() * 1.0,
        star: Math.random() < 0.52,
        ice: colorIce ? Math.random() < 0.72 : Math.random() < 0.3
      });
    }
  }

  function mountCornerSongCard(track, cue, nextCue, key) {
    state.lastSongLyricKey = key;
    state.songLastWordIdx = -1;
    setMascotRider(0);
    const words = buildCornerCueWords(cue);

    if (els.songTitle) els.songTitle.textContent = track.title;
    els.songKo.innerHTML = "";
    els.songKo.style.fontSize = "";

    const baseSpan = document.createElement("span");
    baseSpan.className = "song-ly-base";
    baseSpan.setAttribute("aria-hidden", "true");
    baseSpan.textContent = cue.ko;

    const sweepSpan = document.createElement("span");
    sweepSpan.className = "song-ly-sweep";
    sweepSpan.style.setProperty("--sweep", "0%");

    const wordEls = words.map((wItem, wIdx) => {
      if (wIdx > 0) sweepSpan.appendChild(document.createTextNode(" "));
      const ws = document.createElement("span");
      ws.className = "song-ly-word";
      ws.textContent = wItem.word;
      sweepSpan.appendChild(ws);
      return ws;
    });

    els.songKo.appendChild(baseSpan);
    els.songKo.appendChild(sweepSpan);
    els.songEn.textContent = cue.en;

    if (els.songNext) {
      if (nextCue && !nextCue.isInstrumental) {
        els.songNext.textContent = `Next · ${nextCue.ko}`;
        els.songNext.hidden = false;
      } else {
        els.songNext.textContent = "";
        els.songNext.hidden = true;
      }
    }

    const isBottom = !!track.bottomStage;
    els.songLyrics.classList.toggle("is-bottom-stage", isBottom);
    els.songLyrics.classList.toggle("is-fam-wing", !isBottom && state.seqPartKey === "fam");
    els.songLyrics.classList.toggle("is-lyrics-only", !!track.lyricsOnly);
    els.songLyrics.hidden = false;

    // Fit cleanly on a single horizontal row (wide centered stage for bottom karaoke, or right wing for corner mode)
    if (els.mvStage) {
      const stageRect = els.mvStage.getBoundingClientRect();
      const stageW = stageRect.width || window.innerWidth;
      const stageH = stageRect.height || window.innerHeight;
      let maxLineW = 300;
      if (isBottom) {
        maxLineW = Math.max(280, Math.min(stageW * 0.86, 760));
      } else if (window.innerWidth > 820) {
        let wingW = Math.max(240, (stageW - stageH * 0.5625) * 0.5);
        if (els.mediaWrap && !els.mediaWrap.hidden) {
          const mRect = els.mediaWrap.getBoundingClientRect();
          if (mRect.width > 0) {
            wingW = Math.max(180, stageRect.right - mRect.right - 22);
          }
        }
        maxLineW = Math.max(150, wingW - 36);
      }
      const natW = els.songKo.scrollWidth;
      if (natW > maxLineW && natW > 0) {
        const curPx = parseFloat(getComputedStyle(els.songKo).fontSize) || 18;
        const fitPx = Math.max(11.5, curPx * (maxLineW / natW));
        els.songKo.style.fontSize = `${fitPx.toFixed(2)}px`;
      }
    }

    state.songActiveCard = {
      track,
      cue,
      words,
      sweepSpan,
      wordEls,
      cachedPts: null,
      cachedStageKey: "",
      prevBeamX: 0
    };
  }

  function updateSongFlamingoAndPortals(active, pts, wIdx, t, ctx, nowMs, spawnAllowed) {
    const fl = els.flamingo;
    if (!fl) return;
    const { cue, words } = active;
    if (cue.isInstrumental || !pts || !pts.length) {
      fl.hidden = true;
      return;
    }

    const firstPt = pts[0];
    const lastPt = pts[pts.length - 1];
    const easeInOutSine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
    const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
    const easeInCubic = (u) => u * u * u;

    // Dual portals at exact same vertical height aligned to 1st and last letter of the lyric line
    const portalSameY = firstPt.cy - 1;
    const entryPortalX = firstPt.left - 24;
    const exitPortalX = lastPt.right + 24;
    const spinPhase = nowMs * 0.0068;

    const isSinging = t >= cue.start && t <= cue.singEnd;
    if (isSinging) {
      if (wIdx !== state.songLastWordIdx) {
        if (state.songLastWordIdx >= 0 && active.wordEls[state.songLastWordIdx]) {
          active.wordEls[state.songLastWordIdx].classList.remove("is-active-word");
        }
        if (active.wordEls[wIdx]) active.wordEls[wIdx].classList.add("is-active-word");
        state.songLastWordIdx = wIdx;
        if (spawnAllowed) spawnSongSparkBurst(pts[wIdx].cx, pts[wIdx].top, 6, false);
      }
    } else if (state.songLastWordIdx >= 0) {
      if (active.wordEls[state.songLastWordIdx]) {
        active.wordEls[state.songLastWordIdx].classList.remove("is-active-word");
      }
      state.songLastWordIdx = -1;
    }

    const hasPreLead = cue.start - (cue.appear ?? cue.start) >= 0.05;
    const preDur = hasPreLead ? Math.max(0.05, cue.start - cue.appear) : 0.065;
    const ep = hasPreLead
      ? (t < cue.start ? Math.max(0, Math.min(1, (t - cue.appear) / preDur)) : 1)
      : Math.max(0, Math.min(1, (t - cue.start) / preDur));
    const exitDur = Math.max(0.08, cue.end - cue.singEnd);
    const xp = t > cue.singEnd ? Math.max(0, Math.min(1, (t - cue.singEnd) / exitDur)) : 0;

    const entryFlare = ep < 1 ? Math.sin(Math.PI * ep) : 0;
    const exitFlare = xp > 0 ? Math.sin(Math.PI * xp) : 0;

    drawPortalVortex(ctx, entryPortalX, portalSameY, 12.5 + 7.5 * entryFlare, spinPhase, "rgba(103, 232, 249, 0.64)", "rgba(255, 107, 139, 0.38)");
    drawPortalVortex(ctx, exitPortalX, portalSameY, 12.5 + 7.5 * exitFlare, -spinPhase, "rgba(192, 132, 252, 0.66)", "rgba(255, 107, 139, 0.4)");

    fl.hidden = false;
    let targetX = firstPt.cx;
    let targetY = firstPt.top;
    let targetSX = 1;
    let targetSY = 1;
    let targetRot = 0;
    let targetOp = 1;

    if ((hasPreLead && t < cue.start) || (!hasPreLead && ep < 1 && wIdx === 0)) {
      // Crisp pop-out from Entry Portal landing right on Word 0 on beat 0
      if (spawnAllowed && Math.random() < 0.36) spawnSongSparkBurst(entryPortalX, portalSameY, 1, true);
      const ease = easeOutCubic(ep);
      targetX = entryPortalX + (firstPt.cx - entryPortalX) * ease;
      targetY = (portalSameY + 6) + (firstPt.top - (portalSameY + 6)) * ease - Math.sin(Math.PI * ep) * 13;
      const sc = 0.28 + 0.72 * easeOutCubic(Math.min(1, ep * 1.18));
      targetSX = sc * (1 + Math.sin(Math.PI * ep) * 0.06);
      targetSY = sc * (1 - Math.sin(Math.PI * ep) * 0.06);
      targetRot = (1 - ease) * -14;
      targetOp = Math.min(1, ep * 2.8);
    } else if (t > cue.singEnd) {
      // Smooth swoop into Exit Portal to teleport cleanly to next line's 1st word
      if (spawnAllowed && Math.random() < 0.4) spawnSongSparkBurst(exitPortalX, portalSameY, 1, false);
      const dive = Math.min(1, xp / 0.88);
      const easeX = easeInOutSine(dive);
      targetX = lastPt.cx + (exitPortalX - lastPt.cx) * easeX;
      targetY = lastPt.top + ((portalSameY + 6) - lastPt.top) * easeX - Math.sin(Math.PI * dive) * 12;
      const sc = Math.max(0.06, 1 - easeInCubic(dive) * 0.92);
      targetSX = sc * (1 + Math.sin(Math.PI * dive) * 0.08);
      targetSY = sc * (1 - Math.sin(Math.PI * dive) * 0.08);
      targetRot = easeInOutSine(dive) * 24;
      targetOp = Math.max(0, 1 - Math.pow(Math.max(0, dive - 0.5) * 2.0, 1.5));
    } else {
      // Springy cartoon word-by-word parabolic hops synced to exact word onsets (with musical rest handling)
      const curW = words[wIdx];
      const curPt = pts[wIdx];
      if (wIdx < pts.length - 1) {
        const nextW = words[wIdx + 1];
        const nextPt = pts[wIdx + 1];
        const gap = nextW.start - curW.end;
        const dist = Math.abs(nextPt.cx - curPt.cx);
        const arcH = Math.min(25, Math.max(11, dist * 0.34));
        if (gap > 0.24) {
          // Musical breath/beat rest: playful bob on curW, then crisp hop landing onto nextW at exact nextW.start
          const hopDur = Math.min(0.26, gap * 0.65);
          const hopTakeoff = nextW.start - hopDur;
          if (t < hopTakeoff) {
            const floatBob = Math.sin((t - curW.start) * Math.PI * 2.2);
            targetX = curPt.cx;
            targetY = curPt.top - Math.abs(floatBob) * 3.0;
            targetSX = 1 + floatBob * 0.03;
            targetSY = 1 - floatBob * 0.03;
            targetRot = floatBob * -1.4;
          } else {
            const hopU = Math.max(0, Math.min(1, (t - hopTakeoff) / Math.max(0.06, hopDur)));
            const ex = easeInOutSine(hopU);
            const lift = Math.pow(Math.sin(Math.PI * hopU), 0.85);
            targetX = curPt.cx + (nextPt.cx - curPt.cx) * ex;
            targetY = curPt.top + (nextPt.top - curPt.top) * ex - lift * arcH;
            const sq = Math.cos(Math.PI * 2 * hopU) * 0.095;
            targetSX = 1 + sq;
            targetSY = 1 - sq;
            targetRot = -Math.sin(Math.PI * 2 * hopU) * 7.2;
          }
        } else {
          const stepDur = Math.max(0.06, nextW.start - curW.start);
          const u = Math.max(0, Math.min(1, (t - curW.start) / stepDur));
          const ex = easeInOutSine(u);
          const lift = Math.pow(Math.sin(Math.PI * u), 0.85);
          targetX = curPt.cx + (nextPt.cx - curPt.cx) * ex;
          targetY = curPt.top + (nextPt.top - curPt.top) * ex - lift * arcH;
          const sq = Math.cos(Math.PI * 2 * u) * 0.095;
          targetSX = 1 + sq;
          targetSY = 1 - sq;
          targetRot = -Math.sin(Math.PI * 2 * u) * 7.0;
        }
      } else {
        const tailU = Math.max(0, Math.min(1, (t - curW.start) / Math.max(0.14, cue.singEnd - curW.start)));
        targetX = curPt.cx;
        targetY = curPt.top - Math.pow(Math.sin(Math.PI * tailU), 0.85) * 11;
        const sq = Math.cos(Math.PI * 2 * tailU) * 0.07;
        targetSX = 1 + sq;
        targetSY = 1 - sq;
        targetRot = -Math.sin(Math.PI * tailU) * 4.5;
      }
    }

    fl.style.opacity = targetOp.toFixed(3);
    fl.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0) scale(${targetSX.toFixed(3)}, ${targetSY.toFixed(3)}) rotate(${targetRot.toFixed(2)}deg)`;
  }

  function updateCornerSongLyrics(fileName, tRaw, spawnAllowed = true) {
    if (!els.songLyrics || !els.songKo || !els.songEn || !els.mvStage) return;
    const track = CORNER_SONG_LYRICS[fileName];
    if (!track || !els.titleCard.hidden || !els.creditsCard.hidden) {
      hideCornerSongLyrics();
      return;
    }
    const lead = Number.isFinite(track.syncLead) ? track.syncLead : 0.06;
    const t = spawnAllowed ? tRaw + lead : tRaw;
    const idx = track.cues.findIndex((c) => t >= (c.appear ?? c.start) && t < c.end);
    if (idx < 0) {
      hideCornerSongLyrics();
      return;
    }
    const cue = track.cues[idx];
    const nextCue = track.cues[idx + 1] || null;
    const key = `${fileName}|${idx}`;
    if (state.lastSongLyricKey !== key || !state.songActiveCard) {
      mountCornerSongCard(track, cue, nextCue, key);
    }
    els.songLyrics.hidden = false;
    if (els.subtitles) {
      const dockActive = !!track.bottomStage;
      els.subtitles.classList.toggle("is-wing-dock", dockActive);
      if (dockActive && els.mediaWrap && !els.mediaWrap.hidden) {
        const mRect = els.mediaWrap.getBoundingClientRect();
        const sRect = els.mvStage.getBoundingClientRect();
        if (mRect.width > 0 && sRect.width > 900) {
          const idealLeft = Math.round((mRect.right - sRect.left) + 18);
          const maxLeft = Math.round(sRect.width - 235);
          if (idealLeft <= maxLeft) {
            els.subtitles.style.setProperty("--dock-left", `${idealLeft}px`);
            els.subtitles.style.setProperty("--dock-right", "auto");
          } else {
            els.subtitles.style.setProperty("--dock-left", "auto");
            els.subtitles.style.setProperty("--dock-right", "14px");
          }
        }
      } else {
        els.subtitles.style.removeProperty("--dock-left");
        els.subtitles.style.removeProperty("--dock-right");
      }
    }

    const active = state.songActiveCard;
    if (!active) return;

    const stageRect = els.mvStage.getBoundingClientRect();
    const boxRect = els.songKo.getBoundingClientRect();
    const stageKey = `${Math.round(stageRect.width)}x${Math.round(stageRect.height)}@${Math.round(boxRect.left)}:${Math.round(boxRect.top)}:${Math.round(boxRect.width)}`;
    let pts = active.cachedPts;
    if (!pts || active.cachedStageKey !== stageKey) {
      pts = active.wordEls.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - stageRect.left,
          cx: r.left - stageRect.left + r.width * 0.5,
          top: r.top - stageRect.top,
          bottom: r.bottom - stageRect.top,
          right: r.right - stageRect.left,
          cy: r.top - stageRect.top + r.height * 0.5,
          w: r.width
        };
      });
      if (pts.length && pts[0].w > 0) {
        active.cachedPts = pts;
        active.cachedStageKey = stageKey;
      }
    }
    if (!pts || !pts.length || pts[0].w <= 0) return;

    const words = active.words;
    const lineLeft = pts[0].left;
    const lineRight = pts[pts.length - 1].right;
    const totalLineW = Math.max(1, lineRight - lineLeft);

    let wIdx = 0;
    let beamX = lineLeft;
    if (t >= cue.singEnd) {
      wIdx = words.length - 1;
      beamX = lineRight;
    } else if (t <= cue.start) {
      wIdx = 0;
      beamX = lineLeft;
    } else {
      for (let i = 0; i < words.length; i++) {
        if (t >= words[i].start) wIdx = i;
      }
      const curW = words[wIdx];
      const pt = pts[wIdx];
      if (t <= curW.end) {
        const u = Math.max(0, Math.min(1, (t - curW.start) / Math.max(0.05, curW.end - curW.start)));
        beamX = pt.left + pt.w * u;
      } else {
        // Vocal pause between sub-phrases: hold glowing comet head cleanly at end of sung word
        beamX = pt.right;
      }
    }

    const sweepPct = cue.isInstrumental ? 104 : Math.max(0, Math.min(104, ((beamX - lineLeft) / totalLineW) * 100));
    if (cue.isInstrumental || t >= cue.singEnd) {
      active.sweepSpan.classList.add("is-revealed");
    } else {
      active.sweepSpan.classList.remove("is-revealed");
      active.sweepSpan.style.setProperty("--sweep", `${sweepPct.toFixed(2)}%`);
    }

    // Lyrics-only tracks (no flamingo mascot, no portals, no comet canvas — pure crisp synced lyrics!)
    if (track.lyricsOnly) {
      if (!state.totgaMode) {
        if (els.flamingo) els.flamingo.hidden = true;
        if (els.lyricCanvas) {
          const c2 = els.lyricCanvas.getContext("2d");
          if (c2) c2.clearRect(0, 0, els.lyricCanvas.width, els.lyricCanvas.height);
          els.lyricCanvas.hidden = true;
        }
      }
      if (!cue.isInstrumental) {
        const isSing = t >= cue.start && t <= cue.singEnd;
        if (isSing && wIdx !== state.songLastWordIdx) {
          if (state.songLastWordIdx >= 0 && active.wordEls[state.songLastWordIdx]) {
            active.wordEls[state.songLastWordIdx].classList.remove("is-active-word");
          }
          if (active.wordEls[wIdx]) active.wordEls[wIdx].classList.add("is-active-word");
          state.songLastWordIdx = wIdx;
        } else if (!isSing && state.songLastWordIdx >= 0) {
          if (active.wordEls[state.songLastWordIdx]) {
            active.wordEls[state.songLastWordIdx].classList.remove("is-active-word");
          }
          state.songLastWordIdx = -1;
        }
      }
      return;
    }

    // Shared canvas: subtle luminous base rail + ice-blue comet underline + portals & stardust particles
    if (els.lyricCanvas && !state.totgaMode) {
      els.lyricCanvas.hidden = false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.round(stageRect.width * dpr));
      const targetH = Math.max(1, Math.round(stageRect.height * dpr));
      if (els.lyricCanvas.width !== targetW || els.lyricCanvas.height !== targetH) {
        els.lyricCanvas.width = targetW;
        els.lyricCanvas.height = targetH;
      }
      const ctx = els.lyricCanvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, stageRect.width, stageRect.height);

      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - (state.songDustLastAt || nowMs)) / 1000));
      state.songDustLastAt = nowMs;

      if (!cue.isInstrumental) {
        const railY = pts[0].bottom - 1;
        ctx.save();
        ctx.strokeStyle = "rgba(145, 224, 255, 0.2)";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(lineLeft, railY);
        ctx.lineTo(lineRight, railY);
        ctx.stroke();
        ctx.restore();
      }

      if (track.flamingoBounce) {
        updateSongFlamingoAndPortals(active, pts, wIdx, t, ctx, nowMs, spawnAllowed);
      } else if (els.flamingo) {
        els.flamingo.hidden = true;
      }

      if (!cue.isInstrumental && t >= cue.start && t <= cue.singEnd + 0.08) {
        const headX = beamX;
        const headY = pts[wIdx].bottom - 1;
        const trailLen = Math.min(Math.max(18, headX - lineLeft), 124);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        const aura = ctx.createRadialGradient(headX, headY, 0, headX, headY, 38);
        aura.addColorStop(0, "rgba(232, 250, 255, 0.92)");
        aura.addColorStop(0.36, "rgba(115, 215, 255, 0.52)");
        aura.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(headX, headY, 38, 0, Math.PI * 2);
        ctx.fill();

        const haloGrad = ctx.createLinearGradient(headX - trailLen * 1.15, headY, headX + 14, headY);
        haloGrad.addColorStop(0, "rgba(95, 200, 255, 0)");
        haloGrad.addColorStop(0.6, "rgba(120, 220, 255, 0.3)");
        haloGrad.addColorStop(0.92, "rgba(190, 244, 255, 0.6)");
        haloGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.strokeStyle = haloGrad;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(headX - trailLen * 1.15, headY);
        ctx.lineTo(headX + 14, headY);
        ctx.stroke();

        const grad = ctx.createLinearGradient(headX - trailLen, headY, headX + 10, headY);
        grad.addColorStop(0, "rgba(105, 205, 255, 0)");
        grad.addColorStop(0.5, "rgba(145, 228, 255, 0.78)");
        grad.addColorStop(0.92, "rgba(255, 255, 255, 0.99)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(headX - trailLen, headY);
        ctx.lineTo(headX + 10, headY);
        ctx.stroke();
        ctx.restore();

        if (!state.songDust) state.songDust = [];
        if (spawnAllowed && headX > active.prevBeamX + 0.5) {
          const count = 4 + (Math.random() < 0.5 ? 2 : 0);
          for (let k = 0; k < count; k++) {
            state.songDust.push({
              x: headX - Math.random() * 44,
              y: headY + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.72) * 30,
              vy: 2 + Math.random() * 24,
              size: 1.05 + Math.random() * 2.1,
              life: 1,
              decay: 0.88 + Math.random() * 0.95,
              star: Math.random() < 0.35,
              ice: Math.random() < 0.7
            });
          }
        }
        active.prevBeamX = headX;
      }

      if (!track.flamingoBounce && !cue.isInstrumental) {
        const isSing = t >= cue.start && t <= cue.singEnd;
        if (isSing && wIdx !== state.songLastWordIdx) {
          if (state.songLastWordIdx >= 0 && active.wordEls[state.songLastWordIdx]) {
            active.wordEls[state.songLastWordIdx].classList.remove("is-active-word");
          }
          if (active.wordEls[wIdx]) active.wordEls[wIdx].classList.add("is-active-word");
          state.songLastWordIdx = wIdx;
          if (spawnAllowed) spawnSongSparkBurst(pts[wIdx].cx, pts[wIdx].top, 5, false);
        } else if (!isSing && state.songLastWordIdx >= 0) {
          if (active.wordEls[state.songLastWordIdx]) {
            active.wordEls[state.songLastWordIdx].classList.remove("is-active-word");
          }
          state.songLastWordIdx = -1;
        }
      }

      if (state.songDust && state.songDust.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = state.songDust.length - 1; i >= 0; i--) {
          const d = state.songDust[i];
          if (spawnAllowed) {
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            d.life -= d.decay * dt;
          }
          if (d.life <= 0) {
            state.songDust.splice(i, 1);
            continue;
          }
          const alpha = Math.pow(d.life, 1.35) * (0.72 + 0.28 * Math.sin(nowMs * 0.02 + i));
          ctx.fillStyle = d.ice
            ? `rgba(165, 232, 255, ${alpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
          if (d.star && d.life > 0.3) {
            const arm = d.size * 2.8;
            ctx.strokeStyle = `rgba(235, 250, 255, ${(alpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(d.x - arm, d.y);
            ctx.lineTo(d.x + arm, d.y);
            ctx.moveTo(d.x, d.y - arm);
            ctx.lineTo(d.x, d.y + arm);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }
  }

  function triggerDirectorSfx(fileName, t) {
    if (!els.titleCard.hidden || !els.creditsCard.hidden) return;
    const entries = DIRECTOR_CALLOUTS[fileName];
    const active = entries ? entries.find((c) => t >= c.start && t <= c.end) : null;
    if (!active) {
      state.lastCalloutKey = "";
      return;
    }
    const key = `${fileName}|${active.start}|${active.text}`;
    if (state.lastCalloutKey !== key) {
      state.lastCalloutKey = key;
      score.playCalloutPop(active.tone || "gift");
      if (active.shake && els.mediaWrap) {
        els.mediaWrap.classList.remove("is-dramatic-shake");
        void els.mediaWrap.offsetWidth;
        els.mediaWrap.classList.add("is-dramatic-shake");
        if (els.beatVignette) {
          els.beatVignette.hidden = false;
          els.beatVignette.classList.remove("pulse");
          void els.beatVignette.offsetWidth;
          els.beatVignette.classList.add("pulse");
        }
      }
    }
  }

  function stopGiftsFx() {
    stopCreditsFx();
    if (state.giftsFxRaf) {
      cancelAnimationFrame(state.giftsFxRaf);
      state.giftsFxRaf = null;
    }
    if (els.giftsCanvas) {
      const ctx = els.giftsCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, els.giftsCanvas.width, els.giftsCanvas.height);
      els.giftsCanvas.style.zIndex = "";
      els.giftsCanvas.hidden = true;
    }
    if (els.giftsHud) els.giftsHud.hidden = true;
    hideCornerSongLyrics();
    if (els.beatVignette) els.beatVignette.hidden = true;
    score.stopWiiMusic();
    score.stopLettersBgm(true);
    clearMatchOverlay();
    state.lastCalloutKey = "";
    if (els.vidPrev) els.vidPrev.hidden = true;
    if (els.vidNext) els.vidNext.hidden = true;
  }

  function startGiftsFx() {
    const c = els.giftsCanvas;
    if (!c || !els.mvStage) return;
    stopCreditsFx();
    c.hidden = false;
    if (!state.giftsParticles.length) {
      state.giftsParticles = Array.from({ length: 58 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 1.0 + Math.random() * 2.4,
        vy: 0.00045 + Math.random() * 0.00105,
        vx: (Math.random() - 0.5) * 0.00045,
        phase: Math.random() * Math.PI * 2,
        tone: Math.random(),
        ribbon: Math.random() < 0.16
      }));
    }
    const tickFx = (nowMs) => {
      if (!state.giftsMode) return;
      const rect = els.mvStage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      const ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Soft pulsing ambient side-wing spotlights themed to each chapter (keeps center frame clean)
      const pulse = 0.8 + 0.2 * Math.sin(nowMs * 0.0016);
      const wingThemes = {
        special: ["rgba(251, 191, 36, 0.12)", "rgba(244, 114, 182, 0.11)"],
        gifts:   ["rgba(244, 201, 119, 0.11)", "rgba(255, 115, 148, 0.10)"],
        match:   ["rgba(52, 211, 153, 0.12)", "rgba(251, 191, 36, 0.10)"],
        funny:   ["rgba(82, 229, 255, 0.11)", "rgba(167, 139, 250, 0.11)"],
        evil:    ["rgba(229, 9, 20, 0.13)", "rgba(192, 132, 252, 0.10)"],
        fam:     ["rgba(244, 114, 182, 0.13)", "rgba(139, 92, 246, 0.12)"],
        letters: ["rgba(239, 68, 68, 0.20)", "rgba(34, 197, 94, 0.18)"]
      };
      const [colL, colR] = wingThemes[state.seqPartKey] || wingThemes.gifts;
      const rad = Math.max(rect.width, rect.height) * 0.34 * pulse;
      const gL = ctx.createRadialGradient(rect.width * 0.14, rect.height * (0.45 + Math.sin(nowMs * 0.0007) * 0.08), 0, rect.width * 0.14, rect.height * 0.45, rad);
      gL.addColorStop(0, colL);
      gL.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gL;
      ctx.fillRect(0, 0, rect.width, rect.height);
      const gR = ctx.createRadialGradient(rect.width * 0.86, rect.height * (0.55 + Math.cos(nowMs * 0.00075) * 0.08), 0, rect.width * 0.86, rect.height * 0.55, rad);
      gR.addColorStop(0, colR);
      gR.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gR;
      ctx.fillRect(0, 0, rect.width, rect.height);

      state.giftsParticles.forEach((p, idx) => {
        p.y -= p.vy;
        p.x += p.vx + Math.sin(nowMs * 0.001 + p.phase) * 0.00018;
        if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        const a = 0.28 + 0.36 * Math.sin(nowMs * 0.0028 + p.phase);
        const px = p.x * rect.width;
        const py = p.y * rect.height;
        if (state.seqPartKey === "special") {
          ctx.fillStyle = p.tone < 0.5
            ? `rgba(251, 191, 36, ${a.toFixed(3)})`
            : (p.tone < 0.85 ? `rgba(244, 114, 182, ${a.toFixed(3)})` : `rgba(254, 240, 138, ${a.toFixed(3)})`);
        } else if (state.seqPartKey === "funny") {
          ctx.fillStyle = p.tone < 0.5
            ? `rgba(82, 229, 255, ${a.toFixed(3)})`
            : (p.tone < 0.85 ? `rgba(167, 139, 250, ${a.toFixed(3)})` : `rgba(255, 220, 120, ${a.toFixed(3)})`);
        } else if (state.seqPartKey === "match") {
          ctx.fillStyle = p.tone < 0.52
            ? `rgba(52, 211, 153, ${a.toFixed(3)})`
            : (p.tone < 0.86 ? `rgba(251, 191, 36, ${a.toFixed(3)})` : `rgba(125, 211, 252, ${a.toFixed(3)})`);
        } else if (state.seqPartKey === "evil") {
          ctx.fillStyle = p.tone < 0.5
            ? `rgba(229, 9, 20, ${a.toFixed(3)})`
            : (p.tone < 0.85 ? `rgba(192, 132, 252, ${a.toFixed(3)})` : `rgba(251, 146, 60, ${a.toFixed(3)})`);
        } else if (state.seqPartKey === "fam") {
          ctx.fillStyle = p.tone < 0.48
            ? `rgba(244, 114, 182, ${a.toFixed(3)})`
            : (p.tone < 0.82 ? `rgba(167, 139, 250, ${a.toFixed(3)})` : `rgba(103, 232, 249, ${a.toFixed(3)})`);
        } else if (state.seqPartKey === "letters") {
          ctx.fillStyle = p.tone < 0.34
            ? `rgba(254, 240, 138, ${a.toFixed(3)})`
            : (p.tone < 0.62 ? `rgba(252, 165, 165, ${a.toFixed(3)})` : (p.tone < 0.86 ? `rgba(134, 239, 172, ${a.toFixed(3)})` : `rgba(255, 251, 235, ${a.toFixed(3)})`));
        } else {
          ctx.fillStyle = p.tone < 0.5
            ? `rgba(244, 201, 119, ${a.toFixed(3)})`
            : (p.tone < 0.85 ? `rgba(255, 115, 148, ${a.toFixed(3)})` : `rgba(130, 225, 255, ${a.toFixed(3)})`);
        }
        if (p.ribbon && (state.seqPartKey === "special" || state.seqPartKey === "gifts" || state.seqPartKey === "fam")) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(nowMs * 0.002 + p.phase);
          ctx.fillRect(-p.r * 1.8, -p.r * 0.45, p.r * 3.6, p.r * 0.9);
          ctx.restore();
        } else if (idx % 4 === 0) {
          // 4-point diamond star glint
          const s = p.r * 2.3;
          ctx.beginPath();
          ctx.moveTo(px, py - s);
          ctx.lineTo(px + s * 0.32, py - s * 0.32);
          ctx.lineTo(px + s, py);
          ctx.lineTo(px + s * 0.32, py + s * 0.32);
          ctx.lineTo(px, py + s);
          ctx.lineTo(px - s * 0.32, py + s * 0.32);
          ctx.lineTo(px - s, py);
          ctx.lineTo(px - s * 0.32, py - s * 0.32);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      if (state.seqPartKey === "letters") {
        // Christmas snowfall, twinkling fairy lights & Santa's flying sleigh
        drawXmasLettersFx(ctx, rect, nowMs);
        // Enchanted flying winged Christmas letters gliding gracefully across the snowy sky
        if (!state.flyingEnvelopes || !state.flyingEnvelopes.length) {
          state.flyingEnvelopes = Array.from({ length: 22 }, (_, i) => {
            const tier = i % 3; // 0 = far, 1 = mid, 2 = near
            const dir = i % 5 === 0 ? -1 : 1;
            return {
              x: Math.random(),
              y: 0.06 + Math.random() * 0.86,
              vx: dir * (0.00024 + tier * 0.00018 + Math.random() * 0.00016),
              vy: -0.00004 - Math.random() * 0.00012,
              scale: 0.56 + tier * 0.34 + Math.random() * 0.18,
              alpha: 0.28 + tier * 0.22,
              phase: Math.random() * Math.PI * 2,
              wingSpd: 0.0065 + Math.random() * 0.004,
              bobAmp: 10 + tier * 8,
              sealCol: i % 3 === 0 ? "#fde047" : (i % 3 === 1 ? "#fbbf24" : "#fef9c3"),
              giftGreen: i % 2 === 0
            };
          });
        }
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        state.flyingEnvelopes.forEach((env) => {
          env.x += env.vx;
          env.y += env.vy + Math.sin(nowMs * 0.0012 + env.phase) * 0.00014;
          if (env.x > 1.08) { env.x = -0.08; env.y = 0.08 + Math.random() * 0.82; }
          if (env.x < -0.08) { env.x = 1.08; env.y = 0.08 + Math.random() * 0.82; }
          if (env.y < -0.08) { env.y = 1.06; env.x = Math.random(); }

          const ex = env.x * rect.width;
          const ey = env.y * rect.height + Math.sin(nowMs * 0.0016 + env.phase) * env.bobAmp;
          const bank = Math.sin(nowMs * 0.0015 + env.phase) * 0.18 + (env.vx < 0 ? -0.08 : 0.08);
          const flap = Math.sin(nowMs * env.wingSpd + env.phase);
          const ew = 30 * env.scale;
          const eh = 20 * env.scale;

          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(bank);
          ctx.globalAlpha = env.alpha;

          // Soft warm candle aura behind flying envelope
          const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, ew * 1.15);
          aura.addColorStop(0, "rgba(254, 240, 138, 0.36)");
          aura.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, ew * 1.15, 0, Math.PI * 2);
          ctx.fill();

          // Fluttering translucent left & right wings
          const wingTilt = flap * 0.52;
          [-1, 1].forEach((side) => {
            ctx.save();
            ctx.translate(side * (ew * 0.44), -eh * 0.08);
            ctx.rotate(side * (-0.28 + wingTilt));
            ctx.fillStyle = "rgba(255, 251, 235, 0.56)";
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(side * ew * 0.52, -eh * 0.68, side * ew * 0.72, -eh * 0.14);
            ctx.quadraticCurveTo(side * ew * 0.42, eh * 0.22, 0, eh * 0.18);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          });

          // Cream parchment envelope body
          ctx.fillStyle = env.giftGreen ? "#15803d" : "#dc2626";
          ctx.strokeStyle = "rgba(254, 240, 138, 0.9)";
          ctx.lineWidth = Math.max(0.9, 1.15 * env.scale);
          ctx.beginPath();
          ctx.roundRect(-ew * 0.5, -eh * 0.5, ew, eh, 3 * env.scale);
          ctx.fill();
          ctx.stroke();

          // Bottom diagonal crease lines
          ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
          ctx.lineWidth = Math.max(0.7, 0.9 * env.scale);
          ctx.beginPath();
          ctx.moveTo(-ew * 0.46, eh * 0.46);
          ctx.lineTo(0, -eh * 0.02);
          ctx.lineTo(ew * 0.46, eh * 0.46);
          ctx.stroke();

          // Top folded envelope flap
          ctx.fillStyle = env.giftGreen ? "#166534" : "#b91c1c";
          ctx.strokeStyle = "rgba(254, 240, 138, 0.6)";
          ctx.beginPath();
          ctx.moveTo(-ew * 0.48, -eh * 0.46);
          ctx.lineTo(0, eh * 0.14);
          ctx.lineTo(ew * 0.48, -eh * 0.46);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Gift-ribbon band + golden bow at the flap tip
          ctx.fillStyle = env.giftGreen ? "#fecaca" : "#fef9c3";
          ctx.fillRect(-ew * 0.06, -eh * 0.5, ew * 0.12, eh);
          ctx.fillStyle = env.sealCol;
          ctx.beginPath();
          ctx.ellipse(-3.8 * env.scale, eh * 0.06, 3.6 * env.scale, 2.2 * env.scale, -0.45, 0, Math.PI * 2);
          ctx.ellipse(3.8 * env.scale, eh * 0.06, 3.6 * env.scale, 2.2 * env.scale, 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = env.sealCol;
          ctx.beginPath();
          ctx.arc(0, eh * 0.12, 2.7 * env.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
          ctx.beginPath();
          ctx.arc(-0.7 * env.scale, eh * 0.12 - 0.7 * env.scale, 0.8 * env.scale, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        });
        ctx.restore();
      }
      if (state.seqPartKey === "evil") {
        // Subtle villain scanner sweep line across stage edges
        const sweepY = ((nowMs * 0.08) % (rect.height + 120)) - 60;
        const grad = ctx.createLinearGradient(0, sweepY - 24, 0, sweepY + 24);
        grad.addColorStop(0, "rgba(229, 9, 20, 0)");
        grad.addColorStop(0.5, "rgba(244, 63, 94, 0.14)");
        grad.addColorStop(1, "rgba(229, 9, 20, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, sweepY - 24, rect.width, 48);
      }
      ctx.restore();
      state.giftsFxRaf = requestAnimationFrame(tickFx);
    };
    if (state.giftsFxRaf) cancelAnimationFrame(state.giftsFxRaf);
    state.giftsFxRaf = requestAnimationFrame(tickFx);
  }

  // Part VIII Christmas ambience: snowfall, twinkling fairy-light garland, Santa's sleigh crossing the sky
  function drawXmasLettersFx(ctx, rect, nowMs) {
    const W = rect.width;
    const H = rect.height;
    if (!state.xmasSnow || !state.xmasSnow.length) {
      state.xmasSnow = Array.from({ length: 96 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 3.0,
        vy: 0.0007 + Math.random() * 0.0016,
        sway: Math.random() * Math.PI * 2,
        swayAmp: 6 + Math.random() * 18,
        a: 0.4 + Math.random() * 0.5,
        big: Math.random() < 0.16
      }));
    }
    ctx.save();
    ctx.globalCompositeOperation = "source-over";

    // Falling snow (round flakes + a few 6-arm crystals)
    state.xmasSnow.forEach((f) => {
      f.y += f.vy;
      if (f.y > 1.04) { f.y = -0.04; f.x = Math.random(); }
      const fx = f.x * W + Math.sin(nowMs * 0.0011 + f.sway) * f.swayAmp;
      const fy = f.y * H;
      ctx.globalAlpha = f.a;
      if (f.big) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.3;
        ctx.lineCap = "round";
        const arm = f.r * 2.6;
        const rot = nowMs * 0.0005 + f.sway;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const ang = rot + (k * Math.PI) / 3;
          ctx.moveTo(fx - Math.cos(ang) * arm, fy - Math.sin(ang) * arm);
          ctx.lineTo(fx + Math.cos(ang) * arm, fy + Math.sin(ang) * arm);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Twinkling fairy-light garland draped across the top
    const bulbCols = ["#ef4444", "#fde047", "#22c55e", "#38bdf8", "#f472b6"];
    const seg = 170;
    const sag = 15;
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= W + 4; x += 8) {
      const u = ((x % seg) / seg);
      const y = 8 + Math.sin(u * Math.PI) * sag;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const bulbStep = 42;
    for (let x = 14, bi = 0; x < W; x += bulbStep, bi++) {
      const u = ((x % seg) / seg);
      const y = 8 + Math.sin(u * Math.PI) * sag + 7;
      const tw = 0.5 + 0.5 * Math.sin(nowMs * 0.0042 + bi * 1.35);
      const col = bulbCols[bi % bulbCols.length];
      ctx.globalAlpha = 0.16 + 0.26 * tw;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.55 + 0.45 * tw;
      ctx.beginPath(); ctx.ellipse(x, y, 3.8, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#14532d";
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x - 2, y - 8, 4, 3.5);
    }

    // Santa's sleigh + reindeer sweeping across the sky every ~16s
    const cyc = ((nowMs / 1000) + 2.5) % 16;
    if (cyc < 8) {
      const p = cyc / 8;
      const sx = W * (1.14 - p * 1.34);
      const sy = H * 0.15 + Math.sin(p * Math.PI * 2.2) * H * 0.035;
      for (let k = 0; k < 14; k++) {
        const tx = sx + 70 + k * 15;
        const ty = sy + 6 + Math.sin(nowMs * 0.01 + k) * 4;
        ctx.globalAlpha = Math.max(0, 0.75 - k * 0.055);
        ctx.fillStyle = k % 3 === 0 ? "#fde047" : (k % 3 === 1 ? "#ffffff" : "#fca5a5");
        ctx.beginPath(); ctx.arc(tx, ty, 3.4 - k * 0.12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "34px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
      ctx.shadowColor = "rgba(254, 240, 138, 0.8)";
      ctx.shadowBlur = 16;
      ctx.fillText("🦌", sx - 118, sy + 4);
      ctx.fillText("🦌", sx - 74, sy - 2);
      ctx.fillText("🛷", sx, sy + 6);
      ctx.fillText("🎅", sx - 4, sy - 16);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  let creditsFxRaf = null;
  function stopCreditsFx() {
    if (creditsFxRaf) {
      cancelAnimationFrame(creditsFxRaf);
      creditsFxRaf = null;
    }
    if (els.giftsCanvas && !state.giftsMode) {
      const ctx = els.giftsCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, els.giftsCanvas.width, els.giftsCanvas.height);
      els.giftsCanvas.style.zIndex = "";
      els.giftsCanvas.hidden = true;
    }
  }

  function startCreditsFx() {
    const c = els.giftsCanvas;
    if (!c || !els.mvStage) return;
    stopCreditsFx();
    c.hidden = false;
    c.style.zIndex = "5";
    const palette = ["#f6cf82", "#ff6b8b", "#fde68a", "#67e8f9", "#c084fc", "#fda4af"];
    const sparks = [];
    const confetti = Array.from({ length: 64 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.00055 + Math.random() * 0.0012,
      vx: (Math.random() - 0.5) * 0.0006,
      w: 3 + Math.random() * 5,
      h: 1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.08,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));
    let lastBurst = 0;

    const spawnFirework = (rw, rh) => {
      const fx = rw * (0.14 + Math.random() * 0.72);
      const fy = rh * (0.14 + Math.random() * 0.42);
      const baseCol = palette[Math.floor(Math.random() * palette.length)];
      const cnt = 28;
      for (let i = 0; i < cnt; i++) {
        const ang = (Math.PI * 2 * i) / cnt + (Math.random() - 0.5) * 0.18;
        const spd = 1.4 + Math.random() * 3.6;
        sparks.push({
          x: fx,
          y: fy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.3 + Math.random() * 1.9,
          life: 1,
          decay: 0.014 + Math.random() * 0.012,
          color: i % 4 === 0 ? "#ffffff" : baseCol
        });
      }
    };

    const tick = (nowMs) => {
      if (els.creditsCard.hidden) {
        c.style.zIndex = "";
        stopCreditsFx();
        return;
      }
      const rect = els.mvStage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
      const ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      if (nowMs - lastBurst > 1350) {
        lastBurst = nowMs;
        spawnFirework(rect.width, rect.height);
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      confetti.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(nowMs * 0.0014 + p.rot) * 0.00025;
        p.rot += p.vrot;
        if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        ctx.save();
        ctx.translate(p.x * rect.width, p.y * rect.height);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        ctx.restore();
      });

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.97;
        s.vy = s.vy * 0.97 + 0.035;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      creditsFxRaf = requestAnimationFrame(tick);
    };
    creditsFxRaf = requestAnimationFrame(tick);
  }

  function playGiftsClip(clipIdx, initialSeekSec = 0) {
    clearTimer();
    const part = SEQ_PARTS[state.seqPartKey] || SEQ_PARTS.gifts;
    const clips = part.clips;

    // Smooth cinematic fade-out after Part VIII (Flying Letters) finishes -> Part IX WWTBAM
    if (clipIdx >= clips.length && part.nextPart === "wwtbam") {
      fadeOutLettersToWwtbam();
      return;
    }

    if (state.subRaf) { cancelAnimationFrame(state.subRaf); state.subRaf = null; }
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) {
      existingVid.pause();
      existingVid.removeAttribute("src");
      existingVid.load();
    }

    if (clipIdx >= clips.length) {
      if (part.nextPart && SEQ_PARTS[part.nextPart]) {
        startPartSequence(part.nextPart, 0, true);
        return;
      }
      state.giftsMode = false;
      stopGiftsFx();
      showCredits();
      return;
    }

    state.giftsMode = true;
    state.giftsIdx = Math.max(0, clipIdx);
    const clip = clips[state.giftsIdx];
    const srcPath = clip.srcOverride || (part.base + clip.file);
    const mediaKey = clip.subKey || clip.file;
    const cues = getVideoSubtitles(mediaKey);

    score.stop();
    score.stopWiiMusic(true);
    if (clip.isLetter) {
      if (state.playing) score.startLettersBgm();
    } else {
      score.stopLettersBgm(true);
    }
    els.titleCard.hidden = true;
    els.creditsCard.hidden = true;
    els.storyIntro.hidden = true;
    els.mvBackHub.hidden = false;
    setPartJumpButtons(state.seqPartKey);
    els.globalBar.hidden = false;
    els.videoBar.hidden = false;
    if (els.mvStage) {
      els.mvStage.classList.remove("is-full-height", "is-video-only", "is-fam-wide", "is-bottom-karaoke", "is-letters-stage");
      const songTrack = CORNER_SONG_LYRICS[mediaKey];
      if (clip.isLetter) {
        els.mvStage.classList.add("is-letters-stage");
      } else if (songTrack && songTrack.bottomStage) {
        els.mvStage.classList.add("is-bottom-karaoke");
      } else if (!cues || cues.length === 0) {
        els.mvStage.classList.add("is-video-only");
      }
    }
    els.mediaWrap.className = part.hudClass ? `mv-media-wrap ${part.hudClass}` : "mv-media-wrap";
    els.mediaWrap.hidden = false;
    els.mediaWrap.innerHTML = "";
    state.activeLetterUi = null;

    els.dateLabel.textContent = clip.date;
    els.dateLabel.hidden = false;

    if (els.giftsHud) {
      els.giftsHud.classList.toggle("is-special", part.hudClass === "is-special");
      els.giftsHud.classList.toggle("is-funny", part.hudClass === "is-funny");
      els.giftsHud.classList.toggle("is-evil", part.hudClass === "is-evil");
      els.giftsHud.classList.toggle("is-match", part.hudClass === "is-match");
      els.giftsHud.classList.toggle("is-fam", part.hudClass === "is-fam");
      els.giftsHud.classList.toggle("is-letters", part.hudClass === "is-letters");
      if (els.giftsKickerText) els.giftsKickerText.textContent = part.kicker;
      if (els.giftsName) els.giftsName.textContent = clip.title;
      if (els.giftsFrom) els.giftsFrom.textContent = `${part.fromPrefix}${clip.from}`;
      if (els.giftsCounter) els.giftsCounter.textContent = `#${state.giftsIdx + 1} · ${part.counterLine || "Director's Cut"}`;
      if (els.matchAnalysis) {
        if (clip.analysis) {
          const { badges, statsHtml, moments } = clip.analysis;
          els.matchAnalysis.innerHTML = `
            <div class="mv-match-score-row">
              ${badges.map((b) => `<span class="mv-match-pill ${b.tone === "gold" ? "is-gold" : (b.tone === "alert" ? "is-alert" : "")}">${b.text}</span>`).join("")}
            </div>
            <div class="mv-match-stats">${statsHtml}</div>
            <div class="mv-match-moments-label">⚡ Jump to Analyzed Moments</div>
            <div class="mv-match-moments">
              ${moments.map((m, mi) => `<button class="mv-match-jump" type="button" data-seek="${m.t}" data-idx="${mi}">${m.label}</button>`).join("")}
            </div>
          `;
          els.matchAnalysis.hidden = false;
        } else {
          els.matchAnalysis.hidden = true;
          els.matchAnalysis.innerHTML = "";
        }
      }
      els.giftsHud.hidden = false;
    }
    triggerStageFlash();
    score.playTransitionWhoosh();
    if (els.vidPrev) {
      els.vidPrev.hidden = false;
      els.vidPrev.disabled = state.giftsIdx === 0;
    }
    if (els.vidNext) {
      els.vidNext.hidden = false;
      els.vidNext.textContent = state.giftsIdx === clips.length - 1 ? part.finishLabel : "Next ⏭";
    }

    startGiftsFx();
    if (clip.isLetter) {
      els.subtitles.hidden = true;
    } else {
      updateSubtitleDisplay(cues, initialSeekSec);
    }
    updateCornerSongLyrics(mediaKey, initialSeekSec);
    triggerDirectorSfx(mediaKey, initialSeekSec);
    clearMatchOverlay();
    state.matchFrozenKeys.clear();

    const v = document.createElement("video");
    v.className = clip.isLetter
      ? "letter-audio-media"
      : (part.hudClass ? `gift-clip ${part.hudClass}` : "gift-clip");
    if (clip.fitCover) v.classList.add("is-fit-cover");
    v.preload = "auto";
    v.src = encodeSrc(srcPath);
    v.playsInline = true;
    v.muted = state.muted;
    v.autoplay = false;
    v.controls = false;
    v.dataset.subFile = mediaKey;
    v._pendingSeekSec = initialSeekSec > 0 ? initialSeekSec : null;

    // For Part VIII Flying Letters: mount illuminated floating stationery card synced line-by-line to voice audio
    const syncLetterUi = (tSec, isPlayingNow) => {
      const ui = state.activeLetterUi;
      if (!ui || !ui.root || !ui.root.isConnected) return;
      if (ui.eq) ui.eq.classList.toggle("is-paused", !isPlayingNow);
      let activeIdx = -1;
      for (let i = 0; i < ui.cues.length; i++) {
        const c = ui.cues[i];
        if (tSec >= c.start - 0.08 && tSec <= c.end + 0.15) {
          activeIdx = i;
          break;
        }
      }
      let lastPassed = -1;
      for (let i = 0; i < ui.cues.length; i++) {
        if (tSec >= ui.cues[i].start - 0.08) lastPassed = i;
      }
      if (activeIdx < 0 && lastPassed >= 0 && tSec - ui.cues[lastPassed].end < 1.2) {
        activeIdx = lastPassed;
      }
      ui.lineEls.forEach((el, i) => {
        el.classList.toggle("is-active", i === activeIdx);
        el.classList.toggle("is-spoken", i < activeIdx || (activeIdx < 0 && i <= lastPassed));
      });
      if (activeIdx >= 0 && activeIdx !== ui.lastActiveIdx) {
        ui.lastActiveIdx = activeIdx;
        const targetEl = ui.lineEls[activeIdx];
        if (targetEl && ui.body) {
          const topTarget = targetEl.offsetTop - ui.body.clientHeight * 0.42 + targetEl.offsetHeight * 0.5;
          ui.body.scrollTo({ top: Math.max(0, topTarget), behavior: "smooth" });
        }
      }
      if (ui.footer) {
        const nearEnd = ui.cues.length > 0 && tSec >= ui.cues[Math.max(0, ui.cues.length - 2)].start;
        ui.footer.classList.toggle("is-closing", nearEnd);
      }
    };

    if (clip.isLetter) {
      const stageEl = document.createElement("div");
      stageEl.className = "mv-letter-stage";
      const tabsEl = document.createElement("div");
      tabsEl.className = "mv-letter-tabs";
      clips.forEach((lc, li) => {
        const tb = document.createElement("button");
        tb.type = "button";
        tb.className = "mv-letter-tab" + (li === state.giftsIdx ? " is-active" : "");
        tb.textContent = `${lc.seal || "💌"} ${lc.sender}`;
        tb.addEventListener("click", () => {
          if (li === state.giftsIdx) return;
          score.playNfSelect(true);
          playGiftsClip(li, 0);
        });
        tabsEl.appendChild(tb);
      });
      stageEl.appendChild(tabsEl);

      const paper = document.createElement("div");
      paper.className = "mv-letter-paper";
      paper.style.setProperty("--letter-accent", clip.accent || "#fbbf24");
      paper.style.setProperty("--letter-accent-2", clip.accent2 || "#f472b6");
      paper.style.setProperty("--letter-glow-a", clip.glowA || "rgba(251, 191, 36, 0.22)");
      paper.style.setProperty("--letter-glow-b", clip.glowB || "rgba(244, 114, 182, 0.16)");

      const sealHtml = clip.avatar
        ? `<img src="${clip.avatar}" alt="${clip.sender}" />`
        : `<span>${clip.seal || "💌"}</span>`;

      paper.innerHTML = `
        <div class="mv-letter-garland" aria-hidden="true"><span>🎄</span><span>🔔</span><span>🎁</span><span>⭐</span><span>🎅</span><span>🦌</span><span>⭐</span><span>🎁</span><span>🔔</span><span>🎄</span></div>
        <div class="mv-letter-header">
          <div class="mv-letter-sender-wrap">
            <div class="mv-letter-seal-wrap"><div class="mv-letter-seal-badge">${sealHtml}</div><i class="mv-letter-hat"></i></div>
            <div class="mv-letter-meta">
              <span class="mv-letter-to">🎅 TO: YOUNGJAY · CHRISTMAS DELIVERY</span>
              <span class="mv-letter-from-name">From ${clip.sender}</span>
              <span class="mv-letter-tagline">${clip.senderTag || ""}</span>
            </div>
          </div>
          <div class="mv-letter-right-meta">
            <div class="mv-letter-stamp">🎄 ${clip.stamp || "AIR MAIL · 2026"}</div>
            <div class="mv-letter-eq is-paused" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
        </div>
        <div class="mv-letter-body"></div>
        <div class="mv-letter-footer">
          <span class="mv-letter-signoff">${clip.signOff || ""}</span>
          <span class="mv-letter-wax">🎄 MERRY CHRISTMAS 2026</span>
        </div>
      `;

      const bodyEl = paper.querySelector(".mv-letter-body");
      const eqEl = paper.querySelector(".mv-letter-eq");
      const footerEl = paper.querySelector(".mv-letter-footer");
      const lineEls = cues.map((c) => {
        const row = document.createElement("div");
        row.className = "mv-letter-line";
        const prim = clip.primaryLang === "ko" ? c.ko : c.en;
        const sec = clip.primaryLang === "ko" ? c.en : c.ko;
        row.innerHTML = `<div class="mv-letter-primary"></div><div class="mv-letter-secondary"></div>`;
        row.querySelector(".mv-letter-primary").textContent = prim || "";
        row.querySelector(".mv-letter-secondary").textContent = sec || "";
        row.addEventListener("click", () => {
          seekActiveVideo(v, c.start + 0.02);
          if (v.paused && state.playing) v.play().catch(() => {});
        });
        bodyEl.appendChild(row);
        return row;
      });

      stageEl.appendChild(paper);
      els.mediaWrap.appendChild(stageEl);
      if (els.mvStage && !els.mvStage.querySelector(".mv-xmas-deco")) {
        const deco = document.createElement("div");
        deco.className = "mv-xmas-deco";
        deco.setAttribute("aria-hidden", "true");
        deco.innerHTML = `<div class="xd-drift"></div><div class="xd-tree is-l">🎄</div><div class="xd-tree is-r">🎄</div><div class="xd-gifts is-l">🎁🎁</div><div class="xd-gifts is-r">🎁⛄</div>`;
        els.mvStage.prepend(deco);
      }
      state.activeLetterUi = {
        root: stageEl,
        body: bodyEl,
        eq: eqEl,
        footer: footerEl,
        cues,
        lineEls,
        lastActiveIdx: -1,
        sync: syncLetterUi
      };
      syncLetterUi(initialSeekSec, state.playing);
    }

    const myIdx = state.giftsIdx;
    const myPartKey = state.seqPartKey;
    const isAliveVid = () => v.isConnected && state.giftsMode && state.giftsIdx === myIdx && state.seqPartKey === myPartKey;
    let vidClockSmooth = initialSeekSec || 0;
    let vidClockPerf = 0;
    const resetVidSmoothClock = (tVal) => {
      vidClockSmooth = Number.isFinite(tVal) ? tVal : 0;
      vidClockPerf = performance.now();
    };
    const effectiveVidTime = () => {
      if (v._pendingSeekSec != null) return v._pendingSeekSec;
      return Number.isFinite(v.currentTime) ? v.currentTime : 0;
    };
    // Silky 60-144Hz monotonic phase-locked video clock eliminates Chromium's 15-60ms currentTime stepping stutter
    const getSmoothVideoTime = () => {
      if (v._pendingSeekSec != null) {
        resetVidSmoothClock(v._pendingSeekSec);
        return v._pendingSeekSec;
      }
      const rawT = Number.isFinite(v.currentTime) ? v.currentTime : 0;
      const now = performance.now();
      if (v.paused || v.ended || v.seeking || !vidClockPerf || Math.abs(rawT - vidClockSmooth) > 0.14) {
        vidClockSmooth = rawT;
        vidClockPerf = now;
        return rawT;
      }
      const rate = Number.isFinite(v.playbackRate) && v.playbackRate > 0 ? v.playbackRate : 1;
      const dt = Math.min(0.05, Math.max(0, (now - vidClockPerf) / 1000));
      vidClockPerf = now;
      const predicted = vidClockSmooth + dt * rate;
      const err = rawT - predicted;
      vidClockSmooth = Math.max(vidClockSmooth, predicted + err * 0.32);
      return vidClockSmooth;
    };
    const tryApplyPendingSeek = () => {
      if (!isAliveVid() || v._pendingSeekSec == null) return false;
      if (v.readyState < 1 || !Number.isFinite(v.duration) || v.duration <= 0) return false;
      const clamped = Math.min(v._pendingSeekSec, Math.max(0, v.duration - 0.15));
      v._pendingSeekSec = clamped;
      if (Math.abs((v.currentTime || 0) - clamped) > 0.35) {
        try { v.currentTime = clamped; } catch {}
      }
      return true;
    };

    const applyClipSpeedAndWii = (tSec) => {
      if (!isAliveVid()) return;
      if (Number.isFinite(clip.timelapseStart) && Number.isFinite(clip.timelapseEnd)) {
        if (els.giftsCounter) {
          if (tSec >= clip.timelapseStart && tSec < clip.timelapseEnd) {
            els.giftsCounter.textContent = `#${state.giftsIdx + 1} · ⏩ 48× WII TIMELAPSE (45:33→1:09:39)`;
          } else if (tSec >= clip.timelapseStart - 3.2 && tSec < clip.timelapseStart) {
            els.giftsCounter.textContent = `#${state.giftsIdx + 1} · 🎞️ 3s FADE OUT → TIMELAPSE`;
          } else if (tSec >= clip.timelapseEnd) {
            els.giftsCounter.textContent = `#${state.giftsIdx + 1} · 🎂 200TH DAY CAKE REVEAL!`;
          } else {
            els.giftsCounter.textContent = `#${state.giftsIdx + 1} · ${part.counterLine || "Director's Cut"}`;
          }
        }
        return;
      }
      if (Array.isArray(clip.fastRanges)) {
        const inFast = clip.fastRanges.some(([fs, fe]) => tSec >= fs && tSec < fe);
        if (els.giftsCounter) {
          els.giftsCounter.textContent = `#${state.giftsIdx + 1} · ${inFast ? (clip.fastLabel || "⏩ 4× OPENING BUILDUP") : (clip.normalLabel || "🔥 1× FINAL CLUTCH!!")}`;
        }
        return;
      }
      if (!clip.fastForwardBeforeLastSec) return;
      const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : clip.dur;
      const cutoff = Math.max(0, dur - clip.fastForwardBeforeLastSec);
      const isFast = tSec < cutoff;
      let targetRate = 1.0;
      if (!clip.preAccelerated) {
        const fastRate = clip.fastForwardTargetSec
          ? Math.min(16.0, Math.max(1.0, cutoff / clip.fastForwardTargetSec))
          : (clip.fastForwardRate || 16);
        targetRate = isFast ? fastRate : 1.0;
      }
      if (Math.abs(v.playbackRate - targetRate) > 0.05) {
        try { v.playbackRate = targetRate; } catch {}
      }
      if (isFast) {
        v.muted = true;
        if (!v.paused && state.playing && !state.muted) score.startWiiMusic();
        else score.stopWiiMusic();
        if (els.giftsCounter) els.giftsCounter.textContent = `#${state.giftsIdx + 1} · ${clip.fastLabel || `⏩ ${targetRate.toFixed(1)}× FAST-FORWARD`}`;
      } else {
        score.stopWiiMusic(true);
        v.muted = state.muted;
        if (els.giftsCounter) els.giftsCounter.textContent = `#${state.giftsIdx + 1} · ${clip.normalLabel || "🔊 LAST 10s NORMAL!!"}`;
      }
    };

    els.vidSeek.max = clip.dur;
    els.vidSeek.value = initialSeekSec;
    els.vidTime.textContent = `${fmtTime(initialSeekSec)} / ${fmtTime(clip.dur)}`;
    els.vidPlay.textContent = state.playing ? "⏸" : "▶";
    updateGlobalBar(initialSeekSec);

    v.addEventListener("loadedmetadata", () => {
      if (!isAliveVid()) return;
      if (Number.isFinite(v.duration) && v.duration > 0) {
        clip.dur = v.duration;
        els.vidSeek.max = v.duration;
      }
      tryApplyPendingSeek();
      const tNow = effectiveVidTime();
      applyClipSpeedAndWii(tNow);
      if (clip.isLetter) { els.subtitles.hidden = true; syncLetterUi(tNow, !v.paused && !v.ended); }
      else updateSubtitleDisplay(cues, tNow);
      updateCornerSongLyrics(mediaKey, tNow, false);
      triggerDirectorSfx(mediaKey, tNow);
      if (!state.scrubbingVid) els.vidSeek.value = tNow;
      els.vidTime.textContent = `${fmtTime(tNow)} / ${fmtTime(v.duration || clip.dur)}`;
      updateGlobalBar(tNow);
      if (state.playing && !state.scrubbingGlobal && !state.scrubbingVid && v.paused) {
        v.play().catch(() => {});
      }
    });
    v.addEventListener("canplay", () => {
      if (!isAliveVid()) return;
      if (v._pendingSeekSec != null && v._pendingSeekSec > 0.5 && (v.currentTime || 0) < 0.25 && !v.seeking) {
        tryApplyPendingSeek();
      }
      if (state.playing && !state.scrubbingGlobal && !state.scrubbingVid && v.paused && !v._frozenByAnalysis) {
        v.play().catch(() => {});
      }
    });

    const updateMatchMomentHighlight = (tSec) => {
      if (!els.matchAnalysis || els.matchAnalysis.hidden) return;
      const btns = els.matchAnalysis.querySelectorAll(".mv-match-jump");
      let activeIdx = -1;
      btns.forEach((b, i) => {
        const ts = Number(b.getAttribute("data-seek"));
        if (tSec + 0.5 >= ts) activeIdx = i;
      });
      btns.forEach((b, i) => b.classList.toggle("is-active", i === activeIdx));
    };

    if (els.matchAnalysis) {
      els.matchAnalysis.onclick = (ev) => {
        const btn = ev.target.closest(".mv-match-jump");
        if (!btn) return;
        const t = Number(btn.getAttribute("data-seek"));
        if (!Number.isFinite(t)) return;
        score.playMatchScanSfx();
        clearMatchOverlay();
        const annots = MATCH_ANNOTATIONS[mediaKey] || [];
        annots.forEach((a) => {
          if (t >= a.start && t <= a.end) state.matchFrozenKeys.delete(`${mediaKey}|${a.start}`);
        });
        v.currentTime = t;
        updateSubtitleDisplay(cues, t);
        updateCornerSongLyrics(mediaKey, t);
        triggerDirectorSfx(mediaKey, t);
        updateGlobalBar(t);
        updateMatchMomentHighlight(t);
        updateMatchOverlay(mediaKey, t, v);
        if (!v.paused) state.subRaf = requestAnimationFrame(syncGiftFrame);
      };
    }

    const syncGiftFrame = () => {
      if (!isAliveVid()) return;
      const tNow = getSmoothVideoTime();
      applyClipSpeedAndWii(tNow);
      if (clip.isLetter) { els.subtitles.hidden = true; syncLetterUi(tNow, !v.paused && !v.ended); }
      else updateSubtitleDisplay(cues, tNow);
      updateCornerSongLyrics(mediaKey, tNow, !v.paused && !v.ended && !v.seeking);
      triggerDirectorSfx(mediaKey, tNow);
      updateGlobalBar(tNow);
      updateMatchMomentHighlight(tNow);
      updateMatchOverlay(mediaKey, tNow, v);
      const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : clip.dur;
      if (dur) {
        els.vidSeek.max = dur;
        if (!state.scrubbingVid && !v.seeking) els.vidSeek.value = tNow;
        els.vidTime.textContent = `${fmtTime(tNow)} / ${fmtTime(dur)}`;
      }
      if (!v.paused && !v.ended) {
        state.subRaf = requestAnimationFrame(syncGiftFrame);
      }
    };

    v.addEventListener("play", () => {
      if (!isAliveVid()) return;
      if (v._frozenByAnalysis) {
        v._frozenByAnalysis = false;
        if (state.matchFreezeTimer) { clearTimeout(state.matchFreezeTimer); state.matchFreezeTimer = null; }
        if (state.matchFreezeInterval) { clearInterval(state.matchFreezeInterval); state.matchFreezeInterval = null; }
        if (els.freezeBadge) els.freezeBadge.hidden = true;
      }
      els.vidPlay.textContent = "⏸";
      resetVidSmoothClock(effectiveVidTime());
      applyClipSpeedAndWii(effectiveVidTime());
      if (clip.isLetter) {
        syncLetterUi(effectiveVidTime(), true);
        score.startLettersBgm();
      }
      if (state.subRaf) cancelAnimationFrame(state.subRaf);
      state.subRaf = requestAnimationFrame(syncGiftFrame);
    });
    v.addEventListener("pause", () => {
      if (!isAliveVid()) return;
      els.vidPlay.textContent = "▶";
      score.stopWiiMusic();
      resetVidSmoothClock(effectiveVidTime());
      if (clip.isLetter) {
        syncLetterUi(effectiveVidTime(), false);
        if (!v.ended) score.pauseLettersBgm();
      }
      if (state.subRaf) { cancelAnimationFrame(state.subRaf); state.subRaf = null; }
    });
    v.addEventListener("seeked", () => {
      if (!isAliveVid()) return;
      if (v._pendingSeekSec != null) {
        if (Math.abs((v.currentTime || 0) - v._pendingSeekSec) <= 2.0 || v._pendingSeekSec <= 0.5) {
          v._pendingSeekSec = null;
        }
      }
      const tNow = effectiveVidTime();
      resetVidSmoothClock(tNow);
      applyClipSpeedAndWii(tNow);
      if (clip.isLetter) { els.subtitles.hidden = true; syncLetterUi(tNow, !v.paused && !v.ended); }
      else updateSubtitleDisplay(cues, tNow);
      updateCornerSongLyrics(mediaKey, tNow, false);
      triggerDirectorSfx(mediaKey, tNow);
      updateGlobalBar(tNow);
      updateMatchMomentHighlight(tNow);
      updateMatchOverlay(mediaKey, tNow, v);
      if (v.duration && !state.scrubbingVid) {
        els.vidSeek.value = tNow;
        els.vidTime.textContent = `${fmtTime(tNow)} / ${fmtTime(v.duration)}`;
      }
    });
    v.addEventListener("timeupdate", () => {
      if (!isAliveVid()) return;
      const tNow = effectiveVidTime();
      applyClipSpeedAndWii(tNow);
      if (clip.isLetter) { els.subtitles.hidden = true; syncLetterUi(tNow, !v.paused && !v.ended); }
      else updateSubtitleDisplay(cues, tNow);
      // Only update song lyrics from timeupdate when paused/ended so syncGiftFrame rAF is the sole smooth 60-144Hz driver
      if (v.paused || v.ended || v.seeking) {
        updateCornerSongLyrics(mediaKey, tNow, false);
      }
      triggerDirectorSfx(mediaKey, tNow);
      updateMatchOverlay(mediaKey, tNow, v);
    });
    v.addEventListener("ended", () => {
      if (!isAliveVid()) return;
      score.stopWiiMusic();
      if (state.subRaf) { cancelAnimationFrame(state.subRaf); state.subRaf = null; }
      els.subtitles.hidden = true;
      hideCornerSongLyrics();
      if (state.playing && state.giftsMode) {
        playGiftsClip(state.giftsIdx + 1, 0);
      }
    });
    v.addEventListener("error", () => {
      if (!isAliveVid()) return;
      score.stopWiiMusic();
      if (state.subRaf) { cancelAnimationFrame(state.subRaf); state.subRaf = null; }
      els.subtitles.hidden = true;
      hideCornerSongLyrics();
      if (state.playing && state.giftsMode) {
        playGiftsClip(state.giftsIdx + 1, 0);
      }
    });

    els.mediaWrap.appendChild(v);
    if (state.playing && !state.scrubbingGlobal && !state.scrubbingVid && initialSeekSec <= 0) {
      state.subRaf = requestAnimationFrame(syncGiftFrame);
      v.play().catch(() => {});
    }
  }

  function stopNightwalkCredits() {
    state.creditsMode = false;
    if (window.NIGHTWALK_CREDITS) window.NIGHTWALK_CREDITS.stop();
    if (els.mvStage) els.mvStage.classList.remove("is-nightwalk-stage");
  }

  let fadeCurtainTimer = null;
  let fadeCurtainAudioRaf = null;

  function cancelFadeCurtain() {
    if (fadeCurtainTimer) {
      clearTimeout(fadeCurtainTimer);
      fadeCurtainTimer = null;
    }
    if (fadeCurtainAudioRaf) {
      cancelAnimationFrame(fadeCurtainAudioRaf);
      fadeCurtainAudioRaf = null;
    }
    if (els.fadeCurtain) {
      els.fadeCurtain.classList.remove("is-black", "is-fast");
    }
  }

  function fadeOutLettersToWwtbam() {
    cancelFadeCurtain();
    // Gently fade out active letter audio & Part VIII BGM while the stage dissolves into black (5s total transition)
    const activeMedia = els.mediaWrap ? els.mediaWrap.querySelector("video, audio") : null;
    const bgmEl = score.lettersAudio && !score.lettersAudio.paused ? score.lettersAudio : null;
    if ((activeMedia && !activeMedia.paused) || bgmEl) {
      const startVol = activeMedia && typeof activeMedia.volume === "number" ? activeMedia.volume : 1;
      const bgmStartVol = bgmEl && typeof bgmEl.volume === "number" ? bgmEl.volume : 0.16;
      const t0 = performance.now();
      const fadeDur = 2600;
      const stepFade = (now) => {
        const p = Math.min(1, (now - t0) / fadeDur);
        if (activeMedia) { try { activeMedia.volume = Math.max(0, startVol * (1 - p)); } catch {} }
        if (bgmEl) { try { bgmEl.volume = Math.max(0, bgmStartVol * (1 - p)); } catch {} }
        if (p < 1) {
          fadeCurtainAudioRaf = requestAnimationFrame(stepFade);
        } else {
          fadeCurtainAudioRaf = null;
          if (activeMedia) { try { activeMedia.pause(); } catch {} }
          score.stopLettersBgm(true);
        }
      };
      fadeCurtainAudioRaf = requestAnimationFrame(stepFade);
    } else {
      score.stopLettersBgm(true);
    }

    if (els.fadeCurtain) {
      els.fadeCurtain.classList.remove("is-fast");
      void els.fadeCurtain.offsetWidth;
      els.fadeCurtain.classList.add("is-black");
    }

    // 3.2s fade-to-black + 1.8s calm black hold = 5.0s before Part IX WWTBAM intro begins!
    fadeCurtainTimer = setTimeout(() => {
      fadeCurtainTimer = null;
      startWwtbamPart(false);
      // Dissolve curtain smoothly right as the trimmed WWTBAM intro fades in from black
      requestAnimationFrame(() => {
        if (!els.fadeCurtain) return;
        els.fadeCurtain.classList.add("is-fast");
        els.fadeCurtain.classList.remove("is-black");
      });
    }, 5000);
  }

  function stopWwtbamPart() {
    cancelFadeCurtain();
    stopNightwalkCredits();
    state.wwtbamMode = false;
    if (window.WWTBAM) window.WWTBAM.stop();
    if (els.mvStage) els.mvStage.classList.remove("is-wwtbam-stage", "is-wwtbam-intro");
    if (els.globalBar) els.globalBar.classList.remove("is-game-only");
  }

  function startWwtbamPart(skipIntro = false) {
    clearTimer();
    score.stop();
    score.stopWiiMusic(true);
    if (state.totgaRaf) { cancelAnimationFrame(state.totgaRaf); state.totgaRaf = null; }
    if (state.subRaf) { cancelAnimationFrame(state.subRaf); state.subRaf = null; }
    totgaAudio.pause();
    state.totgaMode = false;
    state.giftsMode = false;
    stopGiftsFx();
    resetTotgaLyrics();
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) {
      existingVid.pause();
      existingVid.removeAttribute("src");
      existingVid.load();
    }
    if (els.lyricDock) els.lyricDock.hidden = true;
    if (els.lyricCanvas) els.lyricCanvas.hidden = true;
    if (els.giftsHud) els.giftsHud.hidden = true;
    els.mediaWrap.hidden = true;
    els.mediaWrap.innerHTML = "";
    els.dateLabel.hidden = true;
    els.subtitles.hidden = true;
    els.titleCard.hidden = true;
    els.creditsCard.hidden = true;
    els.storyIntro.hidden = true;
    els.videoBar.hidden = true;
    els.mvBackHub.hidden = false;
    if (els.mvStage) {
      els.mvStage.classList.remove("is-full-height", "is-video-only", "is-fam-wide", "is-bottom-karaoke", "is-letters-stage");
      els.mvStage.classList.add("is-wwtbam-stage");
    }
    setPartJumpButtons("wwtbam");
    els.globalBar.hidden = false;
    els.globalBar.classList.add("is-game-only");
    state.wwtbamMode = true;
    if (window.WWTBAM && els.wwtbamStage) {
      window.WWTBAM.start({
        mountEl: els.wwtbamStage,
        canvasEl: els.giftsCanvas,
        skipIntro,
        isMuted: () => state.muted,
        onIntroState: (isIntro) => {
          if (els.mvStage) els.mvStage.classList.toggle("is-wwtbam-intro", !!isIntro);
        },
        onFinish: () => {
          stopWwtbamPart();
          showCredits();
        }
      });
    }
  }

  function startPartSequence(partKey = "gifts", startClipIdx = 0, showIntroCard = true) {
    stopWwtbamPart();
    const part = SEQ_PARTS[partKey] || SEQ_PARTS.gifts;
    clearTimer();
    score.stop();
    if (state.totgaRaf) { cancelAnimationFrame(state.totgaRaf); state.totgaRaf = null; }
    totgaAudio.pause();
    state.totgaMode = false;
    resetTotgaLyrics();
    if (els.lyricDock) els.lyricDock.hidden = true;
    if (els.lyricCanvas) els.lyricCanvas.hidden = true;
    state.lastCalloutKey = "";
    state.seqPartKey = partKey in SEQ_PARTS ? partKey : "gifts";
    setPartJumpButtons(state.seqPartKey);
    state.giftsMode = true;
    state.giftsIdx = Math.max(0, Math.min(part.clips.length - 1, startClipIdx));
    state.playing = true;

    if (showIntroCard) {
      startGiftsFx();
      score.playPartSting(state.seqPartKey);
      if (state.seqPartKey === "letters") score.startLettersBgm();
      else score.stopLettersBgm(true);
      showTitleCard(
        part.cardKicker,
        part.cardTitle,
        part.cardSub,
        3200,
        () => {
          if (state.giftsMode) playGiftsClip(state.giftsIdx, 0);
        },
        {
          cardClass: part.cardClass || "",
          hookKo: part.hookKo || "",
          hookEn: part.hookEn || "",
          collageChapters: part.collageChapters || []
        }
      );
    } else {
      playGiftsClip(state.giftsIdx, 0);
    }
  }

  function startGiftsSequence(startClipIdx = 0, showIntroCard = true) {
    startPartSequence("gifts", startClipIdx, showIntroCard);
  }

  function showTotgaCredits() {
    startPartSequence("special", 0, true);
  }

  let totgaClockSmooth = 0;
  let totgaClockPerf = 0;
  function getSmoothTotgaTime() {
    if (totgaAudio._pendingSeekSec != null) {
      return totgaAudio._pendingSeekSec;
    }
    const rawT = totgaAudio.currentTime || 0;
    const now = performance.now();
    if (totgaAudio.paused || !state.playing || !totgaClockPerf || Math.abs(rawT - totgaClockSmooth) > 0.12) {
      totgaClockSmooth = rawT;
      totgaClockPerf = now;
      return rawT;
    }
    const dt = Math.min(0.05, Math.max(0, (now - totgaClockPerf) / 1000));
    totgaClockPerf = now;
    // Symmetric soft phase-lock: smoothly tracks audio currentTime without ever drifting permanently early
    const predicted = totgaClockSmooth + dt;
    const err = rawT - predicted;
    totgaClockSmooth = Math.max(totgaClockSmooth - 0.005, predicted + err * 0.45);
    return totgaClockSmooth;
  }

  function totgaTick() {
    if (!state.totgaMode) return;
    const t = getSmoothTotgaTime();
    const idx = findTotgaCueIdx(t);
    if (idx !== state.totgaLastCueIdx) {
      renderTotgaCue(idx);
    }
    renderTotgaLyrics(t, state.playing && !totgaAudio.paused);
    updateGlobalBar(t);
    if (state.playing && !totgaAudio.ended) {
      state.totgaRaf = requestAnimationFrame(totgaTick);
    }
  }

  function startTotgaPhotoMontage() {
    clearTimer();
    score.stop();
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) existingVid.pause();

    const photos = collectAllPhotos();
    state.totgaCues = buildTotgaPhotoCues(photos);
    state.totgaLyricCues = buildTotgaLyricCues();
    state.totgaMode = true;
    state.totgaLastCueIdx = -1;
    state.totgaCache.clear();
    state.playing = true;

    els.storyIntro.hidden = true;
    els.titleCard.hidden = true;
    els.creditsCard.hidden = true;
    els.videoBar.hidden = true;
    els.mvBackHub.hidden = false;
    els.globalBar.hidden = false;
    setPartJumpButtons("totga");
    if (els.mvStage) {
      els.mvStage.classList.remove("is-video-only", "is-bottom-karaoke", "is-letters-stage");
      els.mvStage.classList.add("is-full-height");
    }
    els.mediaWrap.className = "mv-media-wrap";
    els.mediaWrap.hidden = false;
    els.subtitles.hidden = true;
    if (els.lyricDock) els.lyricDock.hidden = false;
    if (els.lyricCanvas) els.lyricCanvas.hidden = false;
    resetTotgaLyrics();

    totgaAudio._pendingSeekSec = null;
    totgaAudio.currentTime = 0;
    totgaAudio.muted = state.muted;
    totgaAudio.onloadedmetadata = () => {
      if (Number.isFinite(totgaAudio.duration) && totgaAudio.duration > 0) {
        state.totgaDur = totgaAudio.duration;
      }
      if (totgaAudio._pendingSeekSec != null && totgaAudio.readyState >= 1) {
        const clamped = Math.max(0, Math.min((state.totgaDur || 269.08) - 0.15, totgaAudio._pendingSeekSec));
        try { totgaAudio.currentTime = clamped; } catch {}
      }
      updateGlobalBar(totgaAudio._pendingSeekSec != null ? totgaAudio._pendingSeekSec : (totgaAudio.currentTime || 0));
    };
    totgaAudio.onseeked = () => {
      totgaAudio._pendingSeekSec = null;
      totgaClockSmooth = totgaAudio.currentTime || 0;
      totgaClockPerf = performance.now();
    };
    totgaAudio.onended = showTotgaCredits;

    renderTotgaCue(0);
    renderTotgaLyrics(0, true);
    updateGlobalBar(0);
    state.totgaRaf = requestAnimationFrame(totgaTick);
    totgaAudio.play().catch(() => {});
  }

  function preloadAhead(fromIdx) {
    state.preload = [];
    for (let i = 1; i <= 8; i++) {
      const item = state.queue[fromIdx + i];
      if (item && item.type === "photo") {
        const img = new Image();
        img.src = encodeSrc(item.src);
        state.preload.push(img);
      }
    }
  }

  function buildCollageHtml(chapterIds) {
    if (!chapterIds || !chapterIds.length) return "";
    const chapters = (window.MOVIE_DATA && window.MOVIE_DATA.months) || [];
    const picks = [];
    chapterIds.forEach((cid) => {
      const ch = chapters.find((m) => m.id === cid);
      if (!ch) return;
      const photo = (ch.items || []).find((it) => it.type === "photo");
      if (photo) picks.push(photo.src);
    });
    if (!picks.length) return "";
    const tilts = ["-6deg", "2deg", "6deg"];
    return picks.slice(0, 3).map((src, i) => (
      `<div class="mv-collage-frame" style="--tilt:${tilts[i % tilts.length]}"><img src="${encodeSrc(src)}" alt="" /></div>`
    )).join("");
  }

  let titleCardToken = 0;
  function showTitleCard(kicker, title, sub, durationMs, onDone, opts = {}) {
    clearTimer();
    const myCardToken = ++titleCardToken;
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) { existingVid.pause(); existingVid.removeAttribute("src"); existingVid.load(); }
    if (els.mvStage) els.mvStage.classList.remove("is-full-height", "is-video-only", "is-fam-wide", "is-bottom-karaoke", "is-letters-stage");
    els.mediaWrap.hidden = true;
    els.mediaWrap.innerHTML = "";
    els.dateLabel.hidden = true;
    els.subtitles.hidden = true;
    if (els.giftsHud) els.giftsHud.hidden = true;
    hideCornerSongLyrics();
    if (els.beatVignette) els.beatVignette.hidden = true;
    triggerStageFlash();
    els.videoBar.hidden = true;
    els.globalBar.hidden = false;
    updateGlobalBar(0);
    els.creditsCard.hidden = true;

    els.titleCard.className = opts.cardClass ? `mv-card ${opts.cardClass}` : "mv-card";
    if (els.cardCollage) {
      const collageMarkup = buildCollageHtml(opts.collageChapters);
      els.cardCollage.innerHTML = collageMarkup;
      els.cardCollage.hidden = !collageMarkup;
    }

    els.cardKicker.textContent = kicker;
    els.cardTitle.textContent = title;
    els.cardSub.textContent = sub;

    if (els.cardHookKo && els.cardHookEn) {
      els.cardHookKo.hidden = !opts.hookKo;
      els.cardHookEn.hidden = !opts.hookEn;
      els.cardHookKo.textContent = "";
      els.cardHookEn.textContent = "";
    }
    els.titleCard.hidden = false;

    const runTypeHook = () => {
      if (!els.cardHookEn || !opts.hookEn) return;
      if (opts.hookKo && els.cardHookKo) {
        els.cardHookKo.textContent = opts.hookKo;
      }
      const line = opts.hookEn;
      let idx = 0;
      const stepChar = () => {
        if (els.titleCard.hidden || myCardToken !== titleCardToken) return;
        idx += 1;
        els.cardHookEn.innerHTML = `${line.slice(0, idx)}<span class="type-cursor"></span>`;
        if (idx % 2 === 1) score.playWriteTap(line[idx - 1] === " ");
        if (idx < line.length) {
          setTimeout(stepChar, 24);
        } else if (myCardToken === titleCardToken) {
          els.cardHookEn.textContent = line;
        }
      };
      stepChar();
    };

    if (state.playing) {
      runTypeHook();
      state.timer = setTimeout(() => {
        els.titleCard.hidden = true;
        if (els.cardCollage) els.cardCollage.innerHTML = "";
        onDone();
      }, durationMs);
    }
  }

  function showCredits(startInCookie = false) {
    stopWwtbamPart();
    clearTimer();
    score.stop();
    score.stopWiiMusic(true);
    if (state.totgaRaf) { cancelAnimationFrame(state.totgaRaf); state.totgaRaf = null; }
    if (state.subRaf) { cancelAnimationFrame(state.subRaf); state.subRaf = null; }
    totgaAudio.pause();
    state.totgaMode = false;
    state.giftsMode = false;
    stopGiftsFx();
    stopCreditsFx();
    resetTotgaLyrics();
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) {
      existingVid.pause();
      existingVid.removeAttribute("src");
      existingVid.load();
    }
    if (els.lyricDock) els.lyricDock.hidden = true;
    if (els.lyricCanvas) els.lyricCanvas.hidden = true;
    if (els.giftsHud) els.giftsHud.hidden = true;
    if (els.mvStage) {
      els.mvStage.classList.remove("is-full-height", "is-video-only", "is-fam-wide", "is-bottom-karaoke", "is-letters-stage", "is-wwtbam-stage", "is-wwtbam-intro");
    }
    els.mediaWrap.className = "mv-media-wrap";
    els.mediaWrap.hidden = true;
    els.mediaWrap.innerHTML = "";
    els.titleCard.hidden = true;
    els.storyIntro.hidden = true;
    els.dateLabel.hidden = true;
    els.subtitles.hidden = true;
    els.videoBar.hidden = true;
    els.creditsCard.hidden = true;
    els.mvBackHub.hidden = false;
    els.globalBar.hidden = false;
    els.globalBar.classList.remove("is-game-only");
    setPartJumpButtons(startInCookie ? "cookie" : "credits");

    if (window.NIGHTWALK_CREDITS && els.nightwalkStage) {
      state.creditsMode = true;
      state.playing = true;
      if (els.mvStage) els.mvStage.classList.add("is-nightwalk-stage");
      window.NIGHTWALK_CREDITS.start({
        mountEl: els.nightwalkStage,
        startInCookie: !!startInCookie,
        isMuted: () => state.muted,
        onCookieModeChange: (isCookie) => {
          if (!state.creditsMode) return;
          setPartJumpButtons(isCookie ? "cookie" : "credits");
        },
        onTimeUpdate: (t, dur, isPlaying) => {
          if (!state.creditsMode) return;
          els.globalSeek.max = dur;
          if (!state.scrubbingGlobal) {
            els.globalSeek.value = t;
            els.globalTime.textContent = `${fmtTime(t)} / ${fmtTime(dur)}`;
            els.globalPlay.textContent = isPlaying ? "⏸" : "▶";
            state.playing = isPlaying;
          } else {
            els.globalTime.textContent = `${fmtTime(t)} / ${fmtTime(dur)}`;
          }
        },
        onReplayMovie: () => {
          if (els.mvReplayBtn) els.mvReplayBtn.click();
        },
        onBackEpisodes: () => {
          exitMovie();
        }
      });
      return;
    }

    score.start();
    els.creditsStats.textContent = "Every stream, every late-night laugh, and every milestone we built together made 2026 unforgettable. Thank you for being our everything — here's to another year with Team Flamingo.";
    els.creditsCard.hidden = false;
    startCreditsFx();
    state.playing = false;
    const endSec = state.totalDurationSec || GIFTS_TOTAL_SEC;
    els.globalSeek.value = endSec;
    els.globalTime.textContent = `${fmtTime(endSec)} / ${fmtTime(endSec)}`;
    els.globalPlay.textContent = "▶";
  }

  function getVideoSubtitles(srcPath) {
    const subsMap = window.VIDEO_SUBTITLES || {};
    const fileName = srcPath.split("/").pop();
    return subsMap[fileName] || [];
  }

  function updateSubtitleDisplay(cues, t) {
    if (!cues || cues.length === 0 || !els.titleCard.hidden || !els.creditsCard.hidden) {
      els.subtitles.hidden = true;
      els.subtitles.classList.remove("is-analysis");
      els.subKo.textContent = "";
      els.subEn.textContent = "";
      if (els.subNote) { els.subNote.textContent = ""; els.subNote.hidden = true; }
      return;
    }
    const active = cues.find((c) => t >= c.start && t <= c.end);
    if (!active) {
      els.subtitles.hidden = true;
      els.subtitles.classList.remove("is-analysis");
      els.subKo.textContent = "";
      els.subEn.textContent = "";
      if (els.subNote) { els.subNote.textContent = ""; els.subNote.hidden = true; }
      return;
    }
    els.subtitles.classList.toggle("is-analysis", Boolean(active.analysis));
    els.subKo.textContent = active.ko || "";
    els.subEn.textContent = active.en || "";
    if (els.subNote) {
      els.subNote.textContent = active.note || "";
      els.subNote.hidden = !active.note;
    }
    els.subtitles.hidden = !(active.ko || active.en || active.note);
  }

  function renderFrame(skipChapterCard = false) {
    clearTimer();
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) existingVid.pause();

    if (state.idx >= state.queue.length) {
      showCredits();
      return;
    }

    const item = state.queue[state.idx];
    preloadAhead(state.idx);

    if (!skipChapterCard && item.chapterId !== state.lastChapterId) {
      state.lastChapterId = item.chapterId;
      showTitleCard(item.chapterLabel, item.chapterTitle, item.chapterSub, 1900, () => {
        renderFrame(true);
      });
      return;
    }

    state.lastChapterId = item.chapterId;
    els.titleCard.hidden = true;
    els.creditsCard.hidden = true;
    els.mvBackHub.hidden = false;
    els.globalBar.hidden = false;
    if (els.mvStage) {
      els.mvStage.classList.remove("is-full-height", "is-video-only", "is-bottom-karaoke", "is-letters-stage");
      const itemCues = item.type === "video" ? getVideoSubtitles(item.src) : [];
      if (item.type !== "video") els.mvStage.classList.add("is-full-height");
      else if (!itemCues.length) els.mvStage.classList.add("is-video-only");
    }
    els.mediaWrap.className = "mv-media-wrap";
    els.mediaWrap.hidden = false;
    els.mediaWrap.innerHTML = "";
    els.dateLabel.textContent = item.date || "";
    els.dateLabel.hidden = !item.date;
    updateGlobalBar(item.pendingSeekSec || 0);

    const src = encodeSrc(
      item.src && item.src.endsWith("2026_08_25 01_35.mp4") ? "sleep-cam-fast.mp4"
        : (item.src && item.src.endsWith("lv_0_20260809011137~2.mp4") ? "reframed-interstellar-tribute.mp4" : item.src)
    );
    if (item.type === "video") {
      // Completely stop background music during every video
      score.stop();
      els.videoBar.hidden = false;
      const initialSec = item.pendingSeekSec || 0;
      els.vidSeek.max = item.durationSec || 100;
      els.vidSeek.value = initialSec;
      els.vidTime.textContent = `${fmtTime(initialSec)} / ${fmtTime(item.durationSec)}`;
      els.vidPlay.textContent = state.playing ? "⏸" : "▶";

      const cues = getVideoSubtitles(item.src);
      updateSubtitleDisplay(cues, initialSec);

      const v = document.createElement("video");
      v.src = src;
      v.playsInline = true;
      v.autoplay = state.playing && !state.scrubbingGlobal;
      v.controls = false;

      v.addEventListener("loadedmetadata", () => {
        const targetSeek = item.pendingSeekSec || 0;
        delete item.pendingSeekSec;
        if (targetSeek > 0 && Number.isFinite(v.duration)) {
          v.currentTime = Math.min(targetSeek, Math.max(0, v.duration - 0.2));
        }
        els.vidSeek.max = Number.isFinite(v.duration) ? v.duration : 100;
        if (!state.scrubbingVid) els.vidSeek.value = v.currentTime;
        els.vidTime.textContent = `${fmtTime(v.currentTime)} / ${fmtTime(v.duration)}`;
        updateSubtitleDisplay(cues, v.currentTime);
        updateGlobalBar(v.currentTime);
      });

      const syncFrame = () => {
        if (!v.isConnected) return;
        updateSubtitleDisplay(cues, v.currentTime);
        updateGlobalBar(v.currentTime);
        if (v.duration) {
          els.vidSeek.max = v.duration;
          if (!state.scrubbingVid) els.vidSeek.value = v.currentTime;
          els.vidTime.textContent = `${fmtTime(v.currentTime)} / ${fmtTime(v.duration)}`;
        }
        if (!v.paused && !v.ended) {
          state.subRaf = requestAnimationFrame(syncFrame);
        }
      };

      v.addEventListener("play", () => {
      if (!isAliveVid()) return;
        els.vidPlay.textContent = "⏸";
        if (state.subRaf) cancelAnimationFrame(state.subRaf);
        state.subRaf = requestAnimationFrame(syncFrame);
      });
      v.addEventListener("pause", () => {
      if (!isAliveVid()) return;
        els.vidPlay.textContent = "▶";
        if (state.subRaf) {
          cancelAnimationFrame(state.subRaf);
          state.subRaf = null;
        }
      });
      v.addEventListener("seeked", () => {
      if (!isAliveVid()) return;
        updateSubtitleDisplay(cues, v.currentTime);
        updateGlobalBar(v.currentTime);
        if (v.duration && !state.scrubbingVid) {
          els.vidSeek.value = v.currentTime;
          els.vidTime.textContent = `${fmtTime(v.currentTime)} / ${fmtTime(v.duration)}`;
        }
      });
      v.addEventListener("ended", () => {
        if (state.subRaf) {
          cancelAnimationFrame(state.subRaf);
          state.subRaf = null;
        }
        els.subtitles.hidden = true;
        if (state.playing) {
          state.idx += 1;
          renderFrame(false);
        }
      });
      v.addEventListener("error", () => {
        if (state.subRaf) {
          cancelAnimationFrame(state.subRaf);
          state.subRaf = null;
        }
        els.subtitles.hidden = true;
        if (state.playing) {
          state.idx += 1;
          renderFrame(false);
        }
      });
      els.mediaWrap.appendChild(v);
      if (state.playing) state.subRaf = requestAnimationFrame(syncFrame);
    } else {
      // Resume background music on photos
      if (state.playing && !state.scrubbingGlobal) score.start();
      els.videoBar.hidden = true;
      els.subtitles.hidden = true;

      const img = document.createElement("img");
      img.src = src;
      img.alt = item.date;
      els.mediaWrap.appendChild(img);

      if (state.playing && !state.scrubbingGlobal) {
        state.timer = setTimeout(() => {
          if (state.playing) {
            state.idx += 1;
            renderFrame(false);
          }
        }, PHOTO_PACE_MS);
      }
    }
  }

  function build2026DaysBackward() {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const list = [];
    const cur = new Date(2026, 11, 31);
    const start = new Date(2026, 0, 1);
    while (cur >= start) {
      list.push(`${months[cur.getMonth()]} ${cur.getDate()}, 2026`);
      cur.setDate(cur.getDate() - 1);
    }
    return list;
  }

  function startIntroFxCanvas() {
    const c = els.introCanvas;
    if (!c) return;
    if (state.introFxRaf) cancelAnimationFrame(state.introFxRaf);

    const streaks = Array.from({ length: 130 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.08 + Math.random() * 0.9,
      speed: 0.4 + Math.random() * 1.15,
      hue: Math.random() < 0.38 ? "gold" : Math.random() < 0.68 ? "pink" : "ice"
    }));
    const sparks = [];
    const shockwaves = [];
    state._pushIntroShockwave = (color = "rgba(244, 201, 119, 0.72)") => {
      shockwaves.push({ r: 42, alpha: 0.85, color });
      const rect = els.storyIntro.getBoundingClientRect();
      const cx = rect.width * 0.5;
      const cy = rect.height * 0.5;
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1.6 + Math.random() * 4.2;
        sparks.push({
          x: cx + Math.cos(a) * 46,
          y: cy + Math.sin(a) * 46,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 1,
          decay: 0.022 + Math.random() * 0.018,
          gold: i % 3 === 0 ? "gold" : i % 3 === 1 ? "pink" : "ice"
        });
      }
    };
    let lastBursted = false;
    let rotA = 0;

    const frame = () => {
      if (els.storyIntro.hidden) {
        state.introFxRaf = null;
        return;
      }
      const rect = els.storyIntro.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.max(1, Math.round(rect.width * dpr));
      const th = Math.max(1, Math.round(rect.height * dpr));
      if (c.width !== tw || c.height !== th) {
        c.width = tw;
        c.height = th;
      }
      const ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const cx = rect.width * 0.5;
      const cy = rect.height * 0.5;
      const maxR = Math.hypot(cx, cy);
      const spd = state.introSpeedNorm || 0;
      const now = performance.now();

      // 0. Season-reactive dual ambient aurora halos
      const seasonPal = {
        WINTER: ["rgba(103, 232, 249, 0.16)", "rgba(129, 140, 248, 0.14)"],
        SPRING: ["rgba(244, 114, 182, 0.18)", "rgba(253, 224, 71, 0.12)"],
        SUMMER: ["rgba(251, 146, 60, 0.18)", "rgba(244, 63, 94, 0.14)"],
        AUTUMN: ["rgba(245, 158, 11, 0.18)", "rgba(192, 132, 252, 0.15)"]
      };
      const [aurA, aurB] = seasonPal[state.introSeason || "WINTER"] || seasonPal.WINTER;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ag1 = ctx.createRadialGradient(
        cx - rect.width * 0.22 + Math.sin(now * 0.0012) * 30,
        cy + Math.cos(now * 0.001) * 28,
        0,
        cx - rect.width * 0.22,
        cy,
        maxR * 0.48
      );
      ag1.addColorStop(0, aurA);
      ag1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag1;
      ctx.fillRect(0, 0, rect.width, rect.height);

      const ag2 = ctx.createRadialGradient(
        cx + rect.width * 0.22 + Math.cos(now * 0.0011) * 30,
        cy + Math.sin(now * 0.0013) * 28,
        0,
        cx + rect.width * 0.22,
        cy,
        maxR * 0.48
      );
      ag2.addColorStop(0, aurB);
      ag2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag2;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Expanding milestone shockwave rings
      for (let si = shockwaves.length - 1; si >= 0; si--) {
        const sw = shockwaves[si];
        sw.r += 7.5 + spd * 8;
        sw.alpha -= 0.022;
        if (sw.alpha <= 0) { shockwaves.splice(si, 1); continue; }
        ctx.strokeStyle = sw.color.replace(/[\d.]+\)$/, `${sw.alpha.toFixed(3)})`);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 1. Radial cosmic time-warp streaks speeding up in mid-rewind
      streaks.forEach((s) => {
        s.dist -= (0.0035 + spd * 0.028) * s.speed;
        if (s.dist < 0.04) {
          s.dist = 0.95 + Math.random() * 0.15;
          s.angle = Math.random() * Math.PI * 2;
        }
        const r1 = s.dist * maxR;
        const r2 = r1 + (7 + spd * 56) * s.speed;
        const x1 = cx + Math.cos(s.angle) * r1;
        const y1 = cy + Math.sin(s.angle) * r1;
        const x2 = cx + Math.cos(s.angle) * r2;
        const y2 = cy + Math.sin(s.angle) * r2;
        const alpha = Math.min(0.74, (0.16 + spd * 0.46) * (1 - s.dist * 0.46));
        ctx.strokeStyle = s.hue === "gold"
          ? `rgba(244, 201, 119, ${alpha.toFixed(3)})`
          : s.hue === "pink"
          ? `rgba(255, 107, 139, ${alpha.toFixed(3)})`
          : `rgba(145, 224, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15 + spd * 1.35;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      // Horizontal anamorphic warp flare at peak rewind velocity
      if (spd > 0.28 && els.dateRollWrap && !els.dateRollWrap.hidden) {
        const fw = rect.width * (0.28 + spd * 0.44);
        const fGrad = ctx.createLinearGradient(cx - fw, cy, cx + fw, cy);
        fGrad.addColorStop(0, "rgba(139, 233, 255, 0)");
        fGrad.addColorStop(0.5, `rgba(139, 233, 255, ${(spd * 0.22).toFixed(3)})`);
        fGrad.addColorStop(1, "rgba(139, 233, 255, 0)");
        ctx.strokeStyle = fGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - fw, cy);
        ctx.lineTo(cx + fw, cy);
        ctx.stroke();
      }

      // 2. 3-layer counter-rotating orbital timeline dials around the date
      if (els.dateRollWrap && !els.dateRollWrap.hidden) {
        rotA -= 0.009 + spd * 0.072;
        const baseR = Math.min(rect.width, rect.height) * 0.24;
        for (let ring = 0; ring < 3; ring++) {
          const r = baseR * (ring === 0 ? 1 : ring === 1 ? 1.24 : 1.48);
          const a0 = rotA * (ring === 0 ? 1 : ring === 1 ? -0.7 : 0.45);
          ctx.strokeStyle = ring === 0
            ? "rgba(244, 201, 119, 0.28)"
            : ring === 1
            ? "rgba(255, 107, 139, 0.2)"
            : "rgba(139, 233, 255, 0.14)";
          ctx.lineWidth = ring === 2 ? 1.0 : 1.35;
          ctx.setLineDash(ring === 0 ? [9, 14] : ring === 1 ? [4, 10] : [2, 16]);
          ctx.beginPath();
          ctx.arc(cx, cy, r, a0, a0 + Math.PI * (ring === 2 ? 1.35 : 1.68));
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // 3. Jan 1 landing dual-shockwave & 72-spark sunburst
      if (state.introLandAt > 0 && !lastBursted) {
        lastBursted = true;
        for (let i = 0; i < 72; i++) {
          const a = (Math.PI * 2 * i) / 72 + Math.random() * 0.08;
          const v = 2.0 + Math.random() * 5.6;
          sparks.push({
            x: cx, y: cy,
            vx: Math.cos(a) * v, vy: Math.sin(a) * v,
            life: 1, decay: 0.013 + Math.random() * 0.014,
            gold: i % 3 === 0 ? "gold" : i % 3 === 1 ? "pink" : "ice"
          });
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx; sp.y += sp.vy;
        sp.vx *= 0.968; sp.vy *= 0.968;
        sp.life -= sp.decay;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = sp.gold === "gold"
          ? `rgba(244, 201, 119, ${(sp.life * 0.94).toFixed(3)})`
          : sp.gold === "pink"
          ? `rgba(255, 134, 174, ${(sp.life * 0.92).toFixed(3)})`
          : `rgba(139, 233, 255, ${(sp.life * 0.9).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.4 + sp.life * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      // 4. Continuous 60fps GPU progress bar interpolation during 2026 date rewind
      if (els.dateProgressFill && els.dateRollWrap && !els.dateRollWrap.hidden) {
        const diff = state.introProgressTarget - state.introProgressCur;
        state.introProgressCur = Math.abs(diff) < 0.0005 ? state.introProgressTarget : state.introProgressCur + diff * 0.16;
        els.dateProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, state.introProgressCur)).toFixed(4)})`;
      }
      state.introFxRaf = requestAnimationFrame(frame);
    };
    state.introFxRaf = requestAnimationFrame(frame);
  }

  function runIntroSequence(onComplete, startScoreAfter = true) {
    stopWwtbamPart();
    clearTimer();
    stopGiftsFx();
    stopCreditsFx();
    hideCornerSongLyrics();
    if (els.mvStage) els.mvStage.classList.remove("is-full-height", "is-video-only", "is-fam-wide", "is-bottom-karaoke", "is-letters-stage");
    els.mediaWrap.hidden = true;
    els.mediaWrap.innerHTML = "";
    els.dateLabel.hidden = true;
    els.subtitles.hidden = true;
    els.videoBar.hidden = true;
    els.globalBar.hidden = true;
    els.titleCard.hidden = true;
    els.creditsCard.hidden = true;
    els.mvBackHub.hidden = true;
    els.storyIntro.hidden = false;
    // Immediately preload ALL 2026 photos + Part I audio at high concurrency during the 365-day countdown!
    preloadAllRecapPhotos(12);
    state.introSpeedNorm = 0;
    state.introProgressTarget = 0;
    state.introProgressCur = 0;
    state.introLandAt = 0;
    state.introSeason = "WINTER";
    if (els.introMemories) els.introMemories.innerHTML = "";
    if (els.introMonths) els.introMonths.hidden = true;
    if (els.hudWarp) els.hudWarp.textContent = "⏪ ×1";
    if (els.dateRollWrap) els.dateRollWrap.hidden = true;
    if (els.introHud) els.introHud.hidden = true;
    if (els.dateGhost) els.dateGhost.textContent = "DEC";
    els.dateRoll.classList.remove("is-landed", "is-tick");
    els.dateRoll.style.setProperty("--roll-blur", "0");
    if (els.dateProgressFill) els.dateProgressFill.style.transform = "scaleX(0)";
    els.krHand.hidden = true;
    els.enSub.hidden = true;
    startIntroFxCanvas();

    const dates = build2026DaysBackward(); // Every single day: Dec 31 -> Jan 1 (365 days)
    let dIdx = 0;
    let lastTickSoundAt = 0;

    // Slow at first -> fast blur across the year -> slow down onto Jan 1
    const stepDelay = (idx) => {
      const rem = dates.length - 1 - idx;
      if (idx === 0) return 440;
      if (idx === 1) return 320;
      if (idx === 2) return 220;
      if (idx === 3) return 150;
      if (idx === 4) return 95;
      if (rem === 4) return 100;
      if (rem === 3) return 160;
      if (rem === 2) return 250;
      if (rem === 1) return 380;
      if (rem === 0) return 520;
      const u = idx / (dates.length - 1);
      // Fast middle (~14ms/day), easing near edges
      return Math.round(14 + 90 * Math.pow(1 - Math.sin(Math.PI * u), 5));
    };

    const startTypewriter = () => {
      if (els.dateRollWrap) els.dateRollWrap.hidden = true;
      if (els.introHud) els.introHud.hidden = true;
      if (els.introMonths) els.introMonths.hidden = true;
      if (els.introMemories) els.introMemories.innerHTML = "";
      state.introSpeedNorm = 0;
      els.krHand.hidden = false;
      els.enSub.hidden = false;
      els.krHand.innerHTML = "";
      els.enSub.innerHTML = "";

      const krText = "2026년 한 해 동안 형과 함께 웃고, 응원하고,\n모아온 소중한 순간들.";
      const enText = "Every laugh, late-night LIVE, and milestone we saved together in 2026.";

      const typeLine = (targetEl, text, speedBase, onLineDone) => {
        let idx = 0;
        const step = () => {
          if (!state.playing) return;
          idx += 1;
          const ch = text[idx - 1];
          const safeHtml = text.slice(0, idx).replace(/\n/g, "<br>");
          targetEl.innerHTML = `${safeHtml}<span class="type-cursor"></span>`;
          score.playWriteTap(ch === " " || ch === "\n");

          if (idx < text.length) {
            const jitter = (ch === "," || ch === "." || ch === "\n")
              ? 220
              : ch === " "
              ? speedBase + 25 + Math.random() * 25
              : speedBase + Math.random() * 36;
            state.timer = setTimeout(step, jitter);
          } else {
            targetEl.innerHTML = text.replace(/\n/g, "<br>");
            score.playTypeBell();
            onLineDone();
          }
        };
        step();
      };

      typeLine(els.krHand, krText, 76, () => {
        state.timer = setTimeout(() => {
          typeLine(els.enSub, enText, 54, () => {
            state.timer = setTimeout(() => {
              if (!state.playing) return;
              els.storyIntro.hidden = true;
              if (startScoreAfter) score.start();
              onComplete();
            }, 2200);
          });
        }, 380);
      });
    };

    const TIMELINE_MILESTONES = {
      // December
      "December 31": "🎆 REWINDING ALL OF 2026",
      "December 30": "✨ LAST STREAM COUNTDOWN OF 2026",
      "December 29": "🌙 BEFORE MIDNIGHT PROLOGUE",
      "December 27": "💌 FLYING VOICE LETTERS ACROSS THE MILES",
      "December 25": "🎄 CHRISTMAS SPECIAL · MILLIONAIRE!",
      "December 24": "🦩 FLAM FAM QUIZ SUBMISSIONS LOCKED",
      "December 22": "❄️ COZY WINTER NIGHT TALK",
      "December 20": "✈️ BLUEBIRD LOVE FLIGHT & LV.50!",
      "December 18": "🎙️ LATE-DECEMBER CHAT BANTER",
      "December 16": "🔥 ROAD TO TEAM LEVEL 50!",
      "December 15": "🎁 DECEMBER GIFT VAULT SURGE",
      "December 13": "🥊 VAULT GLOVE STAGE 1 · 83K!",
      "December 12": "🎞️ 2026 RECAP EDIT LOCKED IN",
      "December 11": "🌌 TIKTOK UNIVERSE & LION UNLOCK!",
      "December 10": "⚡ POWER UP & WONTON'S TAROT GIFT",
      "December 9": "📸 FINAL DECEMBER STREAM SNAP",
      "December 8": "🎁 OPEN LIVE FEST '26 GIFT!",
      "December 7": "🏆 MEGASTAR WONTON · JUST DANCE!",
      "December 5": "🕺 FLAM FAM JUST DANCE ZUMBA NIGHT!",
      "December 3": "☃️ FIRST DECEMBER SNOW STREAM",
      "December 1": "🗓️ ENTERING THE FINAL CHAPTER",
      // November (LIVE FEST '26)
      "November 29": "🌟 CLOSING OUT LIVE FEST MONTH",
      "November 27": "🔥 LIVE FEST '26 · VALKYRIE & DOUBLE PTS",
      "November 25": "🍂 LATE-NOVEMBER FLAM FAM NIGHT",
      "November 23": "😈 EVIL BIATCH WONTON SNIPE",
      "November 21": "⚖️ DEBATE COURT: ARCHAEOLOGICAL SPECIMENS!",
      "November 19": "🌌 GORGEOUS GALAXY · JOSIE",
      "November 17": "🔥 LIVE FEST QUALIFIER GRIND",
      "November 15": "🏆 LIVE FEST '26 PUSH NIGHT",
      "November 13": "🏔️ WINTER HALLASAN GIFT",
      "November 12": "😂 QUICK LIVE LAUGH ATTACK",
      "November 11": "⚔️ PEAK HERO RANKING CLIMB",
      "November 10": "💫 MID-NOVEMBER FLAM FAM DROPS",
      "November 9": "🎵 WONTON I LOVE YOU SINGING",
      "November 8": "🎮 FLAM FAM GAME NIGHT #2!",
      "November 7": "🎧 NOVEMBER VIBES & BANTER",
      "November 6": "💔 LOST MEANING · BOOSTER FAIL",
      "November 5": "🚨 DO NOT LET WONTON SNIPE!",
      "November 3": "💣 BOMB CORP · 6-BOMB RECORD!",
      "November 1": "🎊 500-DAY LIVE & GAME NIGHT #1!",
      // October (500 Days, Lv. 36 & Penalty War)
      "October 31": "🎃 HALLOWEEN GRIFFIN & FLY LOVE",
      "October 29": "⚡ LAST MATCH BEFORE MIDNIGHT",
      "October 28": "🎯 FIRST DRAW + 6-WIN STREAK SNIPE",
      "October 26": "🦁 LEON, LION & MINJUN CLUTCH",
      "October 25": "😱 LOST BY 1 POINT W/ MINJUN!",
      "October 23": "😈 WONTON SNIPE VS. JISEO",
      "October 22": "🍗 EAT MILD & MOON SUN'S KNEE",
      "October 21": "🦁 MUNCH MONSTER & LV. 24",
      "October 19": "🃏 4-WAY PENALTY WAR & DANCE BREAK",
      "October 17": "📷 OCTOBER STUDIO SNAPSHOTS",
      "October 15": "🍁 COZY MID-OCTOBER NIGHT CHAT",
      "October 14": "🍂 AUTUMN NIGHT LIVESTREAM",
      "October 12": "🎸 AUTUMN ACOUSTIC REQUESTS",
      "October 10": "🌠 GALAXY SNIPE VS. ROEN",
      "October 8": "🏆 LV. 36 MIDNIGHT WIN VS. ROEN",
      "October 5": "🔥 ROAD TO LEVEL 36 WARMUP",
      "October 2": "✨ 500 DAYS ERA COVER SNAP",
      "October 1": "🎃 WELCOME TO OCTOBER CHAOS",
      // September (Interstellar & Lv. 34)
      "September 30": "🌙 WRAPPING UP SEPTEMBER MAGIC",
      "September 28": "🎙️ LATE-SEPTEMBER NIGHT TALK",
      "September 26": "📸 10-CAPTURE STREAM HIGHLIGHTS",
      "September 24": "🦩 TEAM FLAMINGO LATE-NIGHT CREW",
      "September 21": "🌙 EQUINOX COMMUNITY CHAT",
      "September 20": "🚀 POST-INTERSTELLAR CELEBRATION",
      "September 17": "💫 LV. 34 VICTORY LAP LIVE",
      "September 14": "💎 TEAM FLAMINGO SEPTEMBER GRIND",
      "September 12": "🚀 INTERSTELLAR DREAM & LV. 34",
      "September 11": "👑 QUEEN STATUE & GALAXY",
      "September 10": "🔮 COUNTDOWN TO QUEEN STATUE",
      "September 7": "🎧 SEPTEMBER SUNDAY CHILL LIVE",
      "September 4": "⚡ SEPTEMBER BATTLE MOMENTUM",
      "September 2": "🛡️ ARCANE CARD & AEGIS DROP",
      "September 1": "🍂 AUTUMN CHAPTER BEGINS",
      // August (Late Summer, Matches & Sleep Stream)
      "August 30": "🔥 AUGUST BIG MATCH FINALE",
      "August 28": "💙 BLUEBIRD'S 3× TTU LEGENDARY CARRY!",
      "August 27": "🎶 LATE-AUGUST NIGHT CHILL",
      "August 25": "😴 50× WII SLEEP STREAM + ROCK ALARM",
      "August 23": "🎮 LATE-SUMMER CHAT ROASTS",
      "August 21": "💃 STRIKE A POSE + TELETUBBIES 341K",
      "August 19": "🔥 VS. P.O · 377K (WIN ×34)",
      "August 18": "😈 WONTON: 'I GOT BORED SO I JUST TAP'",
      "August 15": "🌊 MIDSUMMER BATTLE STREAK",
      "August 13": "🌞 MIDSUMMER STREAM LAUGHS",
      "August 10": "🌟 AUGUST FAN CLUB MILESTONES",
      "August 9": "🌲 INTERSTELLAR TRIBUTE EDIT",
      "August 6": "🥊 NEIGHBORHOOD PUNCHING BAG?!",
      "August 5": "📱 GALAXY FOLD SPOILER & PPL",
      "August 3": "🕵️ WONTON'S SECRET YWM ACCOUNT",
      "August 1": "🤐 STEALING BOYFRIEND BANTER",
      // July (Summer Streams)
      "July 31": "🪑 ROLLIN' CHAIR DANCE + 1ST YR STICKER",
      "July 30": "😂 WONTON CALLING US OLD?!",
      "July 28": "🎙️ YOUR SONG, WONTON & YWM",
      "July 25": "🌊 PEAK SUMMER NIGHT CHAT",
      "July 23": "🔥 JULY STREAK DEFENDER NIGHT",
      "July 21": "🎬 MIDSUMMER PHOTO VAULT",
      "July 20": "⚡ JULY BATTLE HIGHLIGHTS",
      "July 19": "👻 GHOST PHOTO DOOR PRANK!",
      "July 16": "🌴 SUMMER NIGHT TEAM FLAMINGO",
      "July 14": "😅 WEIRD FLEX & RUN BACK TO YUMI",
      "July 12": "🕺 DANCING LIKE THAT THOUGH",
      "July 10": "🎤 KARAOKE REQUEST MARATHON",
      "July 8": "🪩 GUESS THAT DANCE W/ ROEN",
      "July 7": "👑 NOT A DANCING QUEEN!",
      "July 6": "⚔️ STORM BLADE CLUTCH · HOYA",
      "July 3": "🔥 FIRST WEEK OF JULY GRIND",
      "July 1": "☀️ SUMMER STREAMS KICKOFF",
      // June (Halfway Through 2026)
      "June 28": "🎆 POST-ANNIVERSARY THANK YOU LIVE",
      "June 25": "💌 ANNIVERSARY MESSAGES & LAUGHS",
      "June 22": "🛡️ GUARDIAN'S PLEDGE · JOSIE",
      "June 20": "🎂 1ST ANNIVERSARY · WELCOME TO THE SHOW!",
      "June 18": "⏳ 1ST ANNIVERSARY COUNTDOWN",
      "June 15": "🌈 HALFWAY THROUGH 2026!",
      "June 11": "🎧 JUNE NIGHT LIVE SESSION",
      "June 8": "🦩 TEAM FLAMINGO SUMMER PREP",
      "June 4": "⚡ 11-CAPTURE JUNE SURGE",
      "June 1": "🗓️ WELCOME TO JUNE STREAMS",
      // May (The Golden Month · 139 Saves)
      "May 31": "🌟 CLOSING THE GOLDEN MONTH",
      "May 28": "💥 MAY 28 PEAK · 54 SAVED MOMENTS",
      "May 25": "✨ GOLDEN MONTH WEEK 4",
      "May 22": "🚨 MIDNIGHT DANCE FREAKOUT",
      "May 21": "🕺 DANCE ROUTINE TAKE #1",
      "May 19": "🔥 SWAN SHOWDOWN AFTERPARTY",
      "May 17": "⚔️ SWAN SHOWDOWN VS. ACE · 219K #1!",
      "May 16": "📸 10-SNAP GOLDEN WEEKEND",
      "May 15": "✨ GOLDEN MONTH · 139 SAVES",
      "May 12": "🎶 SPRING BALLAD LATE NIGHT",
      "May 9": "🌸 SPRING FLAMINGO HANGOUT",
      "May 7": "🎙️ MAY BATTLE WARMUP",
      "May 5": "🎏 CHILDREN'S DAY STREAM VIBES",
      "May 3": "☀️ SUNNY MAY WEEKEND LIVE",
      "May 1": "🌼 GOLDEN MONTH BEGINS",
      // April (In Full Swing · 97 Saves)
      "April 28": "🌷 LATE-APRIL MEMORY SPRINT",
      "April 25": "🎧 FRIDAY NIGHT TEAM FLAMINGO",
      "April 23": "🔥 10-CAPTURE APRIL CLIMAX",
      "April 20": "⚡ IN FULL SWING · 11 SAVES",
      "April 19": "📸 APRIL PEAK · 13 MEMORIES",
      "April 16": "🌸 CHERRY BLOSSOM CHAT NIGHT",
      "April 14": "🌧️ RAINY APRIL NIGHT LIVE",
      "April 11": "⚡ APRIL WEEKEND BATTLE RUN",
      "April 8": "🎧 MID-APRIL COMMUNITY VIBES",
      "April 6": "💪 HANDSOME PERSONAL TRAINER?",
      "April 3": "🌱 FIRST FRIDAY OF APRIL",
      "April 1": "🃏 APRIL FOOLS' STREAM ENERGY",
      // March (Spring Momentum & Birthday)
      "March 29": "🌼 CLOSING OUT BIRTHDAY MONTH",
      "March 25": "🌷 SPRING MOMENTUM · 92 SAVES",
      "March 22": "🎁 BIRTHDAY THANK-YOU STREAM",
      "March 20": "🎂 3/20 HAPPY BIRTHDAY YOUNGJAY!",
      "March 19": "🎈 PRE-BIRTHDAY STREAM · 13 SAVES",
      "March 16": "🎉 BIRTHDAY WEEK COUNTDOWN",
      "March 13": "🌙 LATE-NIGHT CHILL LIVE",
      "March 12": "📸 12-CAPTURE MARCH HIGHLIGHT",
      "March 10": "🎵 EARLY MARCH SING-ALONG",
      "March 8": "🏋️ PULL-UP CHALLENGE TRY",
      "March 5": "🔥 MARCH STREAK IGNITION",
      "March 1": "🌱 SPRING MOMENTUM LAUNCH",
      // February (Winter Nights)
      "February 27": "❄️ LATE-FEB 11-SAVE STREAK",
      "February 24": "🎧 COZY WINTER MUSIC SESSION",
      "February 20": "☕ COZY FEBRUARY NIGHT LIVE",
      "February 17": "🎙️ WINTER BATTLE HIGHLIGHTS",
      "February 14": "💘 VALENTINE'S · WINTER NIGHTS",
      "February 10": "❄️ MID-FEBRUARY FAM HANGOUT",
      "February 6": "🔥 FRIDAY NIGHT WINTER LIVE",
      "February 3": "🌙 CHILL FEBRUARY CHAT",
      "February 1": "🦩 LOL FLAMINGO COMMUNITY GIFT",
      // January (New Year, Team Flamingo)
      "January 29": "❄️ WRAPPING UP JANUARY 2026",
      "January 27": "📸 8-CAPTURE JANUARY NIGHT",
      "January 24": "🎧 WINTER WEEKEND CHAT",
      "January 20": "🎶 JANUARY LATE-NIGHT VIBE",
      "January 17": "🦩 GROWING THE FLAMINGO FAMILY",
      "January 14": "⚡ MID-JANUARY LIVE STREAK",
      "January 11": "🔥 EARLY TEAM FLAMINGO GRIND",
      "January 10": "🎉 200TH DAY LIVE CELEBRATION!",
      "January 7": "🌟 FIRST FULL WEEK OF 2026",
      "January 4": "☕ FIRST WEEKEND LIVE OF 2026",
      "January 2": "✨ NEW YEAR GOALS WITH CHAT",
      "January 1": "🌸 WHERE 2026 BEGAN"
    };

    let lastMilestoneText = "";
    let lastMilestonePopAt = 0;
    let lastPolaroidMon = "";
    let lastPolaroidDayIdx = -99;
    let polaroidSide = 0;
    const MON_ORDER = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const monPhotoPool = {};
    const allIntroPhotos = [];
    ((window.MOVIE_DATA && window.MOVIE_DATA.months) || []).forEach((m) => {
      const key = String(m.id || "").slice(0, 3).toUpperCase();
      const photos = (m.items || []).filter((it) => it.type === "photo");
      if (photos.length) {
        monPhotoPool[key] = photos;
        photos.forEach((p) => allIntroPhotos.push({ src: p.src, mon3: key }));
      }
    });
    const spawnIntroPolaroid = (mon3) => {
      if (!els.introMemories) return;
      if (els.introMemories.children.length >= 10) return;
      const pool = monPhotoPool[mon3];
      let pickSrc = null;
      let labelMon = mon3;
      if (pool && pool.length) {
        pickSrc = pool[Math.floor(Math.random() * pool.length)].src;
      } else if (allIntroPhotos.length) {
        const fb = allIntroPhotos[Math.floor(Math.random() * allIntroPhotos.length)];
        pickSrc = fb.src;
        labelMon = fb.mon3;
      }
      if (!pickSrc) return;
      const card = document.createElement("div");
      card.className = "mv-intro-polaroid";
      const isLeft = (polaroidSide++ % 2) === 0;
      const lane = (polaroidSide % 3);
      const leftPct = isLeft ? (3 + lane * 4.5 + Math.random() * 4) : (85 - lane * 4.5 - Math.random() * 4);
      const topPct = 10 + Math.random() * 62;
      const rot = (isLeft ? -1 : 1) * (3 + Math.random() * 10);
      card.style.left = `${leftPct.toFixed(1)}%`;
      card.style.top = `${topPct.toFixed(1)}%`;
      card.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      card.style.setProperty("--dur", `${(1.35 + Math.random() * 0.55).toFixed(2)}s`);
      card.innerHTML = `<img src="${encodeSrc(pickSrc)}" alt="" /><span>${labelMon} · 2026</span>`;
      els.introMemories.appendChild(card);
      card.addEventListener("animationend", () => card.remove());
    };

    const updateCountdownTelemetry = (idx) => {
      const str = dates[idx];
      const dayNum = dates.length - idx;
      const mon3 = str.slice(0, 3).toUpperCase();
      if (els.dateGhost) els.dateGhost.textContent = mon3;
      if (els.dateDayTag) els.dateDayTag.textContent = `DAY ${String(dayNum).padStart(3, "0")} / 365`;
      if (els.dateSeason) {
        const season = (mon3 === "DEC" || mon3 === "JAN" || mon3 === "FEB")
          ? "WINTER"
          : (mon3 === "MAR" || mon3 === "APR" || mon3 === "MAY")
          ? "SPRING"
          : (mon3 === "JUN" || mon3 === "JUL" || mon3 === "AUG")
          ? "SUMMER"
          : "AUTUMN";
        state.introSeason = season;
        els.dateSeason.textContent = season;
      }
      if (els.introMonths) {
        const curMonIdx = MON_ORDER.indexOf(mon3);
        els.introMonths.querySelectorAll(".mv-intro-mon").forEach((el, mi) => {
          el.classList.toggle("is-active", mi === curMonIdx);
          el.classList.toggle("is-passed", mi > curMonIdx);
        });
      }
      if (mon3 !== lastPolaroidMon) {
        lastPolaroidMon = mon3;
        lastPolaroidDayIdx = idx;
        spawnIntroPolaroid(mon3);
        setTimeout(() => { if (state.playing && els.dateRollWrap && !els.dateRollWrap.hidden) spawnIntroPolaroid(mon3); }, 140);
        setTimeout(() => { if (state.playing && els.dateRollWrap && !els.dateRollWrap.hidden) spawnIntroPolaroid(mon3); }, 300);
      } else if (idx - lastPolaroidDayIdx >= 11) {
        lastPolaroidDayIdx = idx;
        spawnIntroPolaroid(mon3);
      }
      if (els.dateMilestone) {
        const key = str.split(",")[0];
        const milestone = TIMELINE_MILESTONES[key] || "";
        if (milestone && milestone !== lastMilestoneText) {
          lastMilestoneText = milestone;
          els.dateMilestone.textContent = milestone;
          const nowPop = performance.now();
          if (nowPop - lastMilestonePopAt >= 120) {
            lastMilestonePopAt = nowPop;
            els.dateMilestone.classList.remove("is-pop");
            void els.dateMilestone.offsetWidth;
            els.dateMilestone.classList.add("is-pop");
            if (state._pushIntroShockwave) {
              const col = (state.introSeason === "SPRING")
                ? "rgba(244, 114, 182, 0.72)"
                : (state.introSeason === "WINTER")
                ? "rgba(103, 232, 249, 0.72)"
                : "rgba(244, 201, 119, 0.75)";
              state._pushIntroShockwave(col);
            }
          }
        }
      }
    };

    const rollNext = () => {
      if (!state.playing) return;
      dIdx += 1;
      if (dIdx < dates.length) {
        els.dateRoll.textContent = dates[dIdx];
        updateCountdownTelemetry(dIdx);
        const u = dIdx / (dates.length - 1);
        const speedNorm = Math.sin(Math.PI * u);
        state.introSpeedNorm = speedNorm;
        state.introProgressTarget = u;
        if (els.hudWarp) {
          const mult = Math.max(1, Math.round(1 + speedNorm * 63));
          els.hudWarp.textContent = `⏪ ×${mult}`;
        }
        els.dateRoll.style.setProperty("--roll-blur", (speedNorm * 0.9).toFixed(2));
        const nowMs = performance.now();

        if (dIdx === dates.length - 1) {
          state.introSpeedNorm = 0;
          state.introLandAt = nowMs;
          els.dateRoll.style.setProperty("--roll-blur", "0");
          els.dateRoll.classList.remove("is-tick");
          els.dateRoll.classList.add("is-landed");
          if (els.dateMilestone) els.dateMilestone.textContent = "🌸 WHERE 2026 BEGAN";
          score.playDateTick(0);
          setTimeout(() => { if (state.playing) score.playDateLand(); }, 95);
          state.timer = setTimeout(rollNext, 1350);
        } else {
          const dly = stepDelay(dIdx);
          if (dly >= 90) {
            els.dateRoll.classList.remove("is-tick");
            void els.dateRoll.offsetWidth;
            els.dateRoll.classList.add("is-tick");
          }
          if (nowMs - lastTickSoundAt >= 44) {
            score.playDateTick(speedNorm);
            lastTickSoundAt = nowMs;
          }
          state.timer = setTimeout(rollNext, dly);
        }
      } else {
        startTypewriter();
      }
    };

    // Wait 3s on pure black screen before starting Dec 31 -> Jan 1 countback
    state.timer = setTimeout(() => {
      if (!state.playing) return;
      score.playRewindSweep();
      if (els.dateRollWrap) els.dateRollWrap.hidden = false;
      if (els.introHud) els.introHud.hidden = false;
      if (els.introMonths) els.introMonths.hidden = false;
      els.dateRoll.textContent = dates[0];
      updateCountdownTelemetry(0);
      els.dateRoll.classList.add("is-tick");
      lastTickSoundAt = performance.now();
      score.playDateTick(0);
      state.timer = setTimeout(rollNext, stepDelay(0));
    }, 3000);
  }

  function prepareQueue() {
    if (state.queue.length === 0) {
      state.queue = buildQueue(COVERAGE_PCT);
      computeTimelineOffsets();
    }
  }

  function formatEpDuration(sec) {
    if (!sec || sec <= 0) return "Soon";
    const s = Math.round(sec);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem >= 15 ? `${m}m ${rem}s` : `${m}m`;
  }

  const VIDEO_CLIP_TITLES = {
    "2026_07_19_18_01_1.mp4": "Ghost Photo Prank & Panic",
    "Interstellar for YJ ajjushi.mp4": "Wonton's Interstellar & Lv. 34",
    "lv_36.mp4": "Lv. 36 Midnight Win vs. Roen",
    "22659-compressed.mp4": "Music Dance Break",
    "23367-compressed.mp4": "Wonton Snipe vs. Jiseo",
    "23364-compressed.mp4": "6-Win Streak Snipe w/ Yumi",
    "23363-compressed.mp4": "First-Ever Draw Match",
    "23361-compressed.mp4": "Leon, Lion & MinJun",
    "23360-compressed.mp4": "Lost by 1 Point w/ MinJun",
    "23417-compressed.mp4": "Last Match Before Midnight",
    "2026_10_31_21_59_20.mp4": "Halloween Griffin Surprise",
    "24077-compressed.mp4": "Best of 3 Clutch Round",
    "2026_11_09_21_01_07.mp4": "Wonton, I Love You Singing",
    "2026_11_12_13_43_20.mp4": "Quick LIVE Laugh",
    "Screen_Recording_20261127_085053_TikTok.mp4": "LIVE Fest '26 Double Points",
    "2026_11_27_22_06_59.mp4": "Sneaky Match Reaction",
    "2026_12_10_20_29_35.mp4": "Wonton's Late Tarot Gift",
    "2026_12_11 00_08 (5).mp4": "TikTok Universe Drop (NEW GALLERY)",
    "2026_12_11 00_08 (6).mp4": "Lion Gift Gallery Unlock",
    "KakaoTalk_20261220_001924062.mp4": "Love Flight ×2 Surge (43K)",
    "KakaoTalk_20261220_001931104.mp4": "Team Lv. 50 Love Flight (60K)",
    "2025_12_29_20_56_18.mp4": "Small Puppy Look & Cuteness",
    "2026_04_06_10_51_47.mp4": "Handsome Personal Trainer?",
    "2026_07_31_01_52_52.mp4": "Chair Screaming for Help + 1st Yr",
    "2026_07_31_14_19_54.mp4": "Your Song, Wonton & YWM",
    "2026_07_08_00_20_04_001.mp4": "Weird Flex & Run Back to Yumi",
    "2026_07_08_23_48_02.mp4": "Guess That Dance w/ Roen",
    "2026_08_06_14_54_12.mp4": "Am I a Neighborhood Punching Bag?!",
    "2026_08_25 01_35.mp4": "Sleeping on Stream + Rock Alarm",
    "2026_11_06_00_29_39.mp4": "A Whole New World Booster Fail",
    "2026_11_05_23_54_27.mp4": "Do Not Let Wonton Snipe!",
    "2026_11_06_01_18_28.mp4": "Sing to Activate the Glove!",
    "2026_11_06_01_38_05.mp4": "Betrayed by Wonton (Lost Meaning)",
    "2026_11_23_21_46_54.mp4": "Evil Biatch Wonton Snipe",
    "22850-compressed.mp4": "Eat Mild & Moon Sun's Knee",
    "YJ Power Up (1).mp4": "POWER UP! & Shy Confession",
    "match-01-teletubbies.mp4": "Teletubbies 341K Knockout",
    "match-02-ace.mp4": "1-Round Swan Showdown vs. Ace",
    "match-03-po.mp4": "3-Round Clash vs. P.O (WIN ×34)"
  };

  let nfHomeBuilt = false;
  let nfEpisodesBuilt = false;

  function createHomeCard({ thumbSrc, title, meta, tag, badge, progressPct, poster, onClick }) {
    const card = document.createElement("button");
    card.className = poster ? "nf-card poster" : "nf-card";
    card.type = "button";
    card.dataset.search = `${title} ${meta} ${tag || ""}`.toLowerCase();
    card.innerHTML = `
      <div class="nf-card-thumb">
        <img src="${thumbSrc}" alt="${title}" loading="lazy" />
        <div class="nf-card-scrim"></div>
        ${tag ? `<span class="nf-card-tag">${tag}</span>` : ""}
        ${badge ? `<span class="nf-card-badge-red">${badge}</span>` : ""}
        <div class="nf-card-play"><div class="nf-ep-play-circle">▶</div></div>
        ${progressPct ? `<div class="nf-card-progress"><div class="nf-card-progress-fill" style="width:${progressPct}%"></div></div>` : ""}
      </div>
      <div class="nf-card-body">
        <div class="nf-card-title">${title}</div>
        <div class="nf-card-meta">${meta}</div>
      </div>
    `;
    card.addEventListener("click", () => {
      score.playNfSelect(true);
      onClick();
    });
    return card;
  }

  function createRankCard({ rank, thumbSrc, title, sub, onClick }) {
    const item = document.createElement("button");
    item.className = "nf-rank-item";
    item.type = "button";
    item.dataset.search = `${title} ${sub}`.toLowerCase();
    item.innerHTML = `
      <span class="nf-rank-num" aria-hidden="true">${rank}</span>
      <span class="nf-rank-poster">
        <img src="${thumbSrc}" alt="${title}" loading="lazy" />
        <span class="nf-rank-label">
          <div class="nf-rank-title">${title}</div>
          <div class="nf-rank-sub">${sub}</div>
        </span>
      </span>
    `;
    item.addEventListener("click", () => {
      score.playNfSelect(true);
      onClick();
    });
    return item;
  }

  function chapterPosterSrc(monthId, pickIdx = 0) {
    const fallback = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/photos/Screenshot_20260902_220954_TikTok.jpg";
    const m = data.months.find((x) => x.id === monthId);
    const photos = m && m.items ? m.items.filter((i) => i.type === "photo") : [];
    if (!photos.length) return encodeSrc(fallback);
    const chosen = photos[(pickIdx * 7) % photos.length];
    return encodeSrc(chosen.src);
  }

  function renderNetflixHome(profileName) {
    prepareQueue();
    els.nfContinueTitle.textContent = `Continue Watching for ${profileName}`;
    if (nfHomeBuilt) return;
    nfHomeBuilt = true;

    const playableMonths = data.months.filter((m) => m.items && m.items.length > 0);
    const totalMoments = data.months.reduce((acc, m) => acc + (m.items ? m.items.length : 0), 0);
    const videoItems = state.queue.filter((it) => it.type === "video");
    els.nfHomeMetaStats.textContent = `${playableMonths.length} Episodes · ${videoItems.length} Clips · ${formatEpDuration(state.totalDurationSec)}`;
    if (els.nfStatMemories) els.nfStatMemories.innerHTML = `${totalMoments}<span>+</span>`;
    if (els.nfStatChapters) els.nfStatChapters.textContent = playableMonths.length;
    if (els.nfStatVideos) els.nfStatVideos.textContent = videoItems.length;
    if (els.nfFooterStats) {
      els.nfFooterStats.textContent = `${state.queue.length} Memories · ${playableMonths.length} Monthly Chapters · ${videoItems.length} Subtitled Clips`;
    }

    initHeroSpotlights();

    const byName = (name) => videoItems.find((it) => it.src.split("/").pop() === name);

    // Row 1: Continue Watching
    const continuePicks = [
      {
        thumbSrc: encodeSrc("Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/photos/Screenshot_20261002_230846_TikTok.jpg"),
        title: "YOUNGJAY · 2026 (Full Recap)",
        meta: `${playableMonths.length} Chapters · ${formatEpDuration(state.totalDurationSec)}`,
        tag: "FULL MOVIE",
        progressPct: 14,
        onClick: () => startMovie(true, 0)
      },
      { name: "Interstellar for YJ ajjushi.mp4", progress: 48, tag: "SEP 12", idx: 1 },
      { name: "lv_36.mp4", progress: 65, tag: "OCT 8", idx: 2 },
      { name: "Screen_Recording_20261127_085053_TikTok.mp4", progress: 35, tag: "NOV 27", idx: 3 }
    ];

    els.nfContinueRow.innerHTML = "";
    continuePicks.forEach((pick) => {
      if (pick.onClick) {
        els.nfContinueRow.appendChild(createHomeCard(pick));
        return;
      }
      const vid = byName(pick.name);
      if (!vid) return;
      els.nfContinueRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(vid.chapterId, pick.idx),
        title: VIDEO_CLIP_TITLES[pick.name] || vid.date,
        meta: `${vid.date} · ${fmtTime(vid.durationSec)}`,
        tag: pick.tag,
        badge: "DIRECTOR'S CUT",
        progressPct: pick.progress,
        onClick: () => launchMovieAtVideo(pick.name)
      }));
    });

    // Row 2: Top 5 Moments of 2026
    const topPicks = [
      {
        rank: 1,
        thumbSrc: chapterPosterSrc("sep", 2),
        title: "Interstellar & Lv. 34",
        sub: "Sep 12 · 2:07",
        onClick: () => launchMovieAtVideo("Interstellar for YJ ajjushi.mp4")
      },
      {
        rank: 2,
        thumbSrc: chapterPosterSrc("oct", 1),
        title: "Lv. 36 Midnight Win",
        sub: "Oct 8 · 2:55",
        onClick: () => launchMovieAtVideo("lv_36.mp4")
      },
      {
        rank: 3,
        thumbSrc: chapterPosterSrc("nov", 2),
        title: "Winter Lion & Valkyrie",
        sub: "Nov 27 · 8:15",
        onClick: () => launchMovieAtVideo("Screen_Recording_20261127_085053_TikTok.mp4")
      },
      {
        rank: 4,
        thumbSrc: chapterPosterSrc("oct", 4),
        title: "500 Days & Battles",
        sub: "Chapter X · Oct",
        onClick: () => launchMovieAtChapter("oct")
      },
      {
        rank: 5,
        thumbSrc: chapterPosterSrc("jan", 0),
        title: "Team Flamingo Lv. 50",
        sub: "Chapter I · Jan",
        onClick: () => launchMovieAtChapter("jan")
      }
    ];
    els.nfTopRow.innerHTML = "";
    topPicks.forEach((p) => els.nfTopRow.appendChild(createRankCard(p)));

    // Row 3: Monthly Chapters (tall 3:4 portrait posters)
    els.nfChaptersRow.innerHTML = "";
    playableMonths.forEach((m, i) => {
      const monthDurSec = state.queue
        .filter((it) => it.chapterId === m.id)
        .reduce((acc, it) => acc + it.durationSec, 0);
      els.nfChaptersRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(m.id, i),
        title: m.title,
        meta: `${m.items.length} moments · ${formatEpDuration(monthDurSec)}`,
        tag: `EP ${i + 1}`,
        poster: true,
        onClick: () => launchMovieAtChapter(m.id)
      }));
    });

    // Row 4: Saved LIVE Clips & Highlights (Special Days + Director's Cut + Match Arena)
    els.nfVideosRow.innerHTML = "";
    const specialPosterMonths = ["jan", "jun", "oct"];
    SPECIAL_CLIPS.forEach((sc, sIdx) => {
      els.nfVideosRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(specialPosterMonths[sIdx % specialPosterMonths.length], sIdx + 1),
        title: sc.title,
        meta: `${sc.date} · Part II Special Day`,
        tag: "🎉 SPECIAL DAY",
        badge: fmtTime(sc.dur),
        onClick: () => launchMovieAtVideo(sc.file)
      }));
    });
    videoItems.forEach((vid, vIdx) => {
      const fn = vid.src.split("/").pop();
      els.nfVideosRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(vid.chapterId, vIdx + 1),
        title: VIDEO_CLIP_TITLES[fn] || fn.replace(/\.mp4$/i, ""),
        meta: `${vid.date} · Director's Cut`,
        tag: vid.date,
        badge: fmtTime(vid.durationSec),
        onClick: () => launchMovieAtVideo(fn)
      }));
    });
    const matchPosterMonths = ["aug", "may", "aug", "oct"];
    MATCH_CLIPS.forEach((mc, mIdx) => {
      els.nfVideosRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(matchPosterMonths[mIdx % matchPosterMonths.length], mIdx + 3),
        title: mc.title,
        meta: `${mc.date} · Part IV Match Arena`,
        tag: "⚔️ MATCH ARENA",
        badge: fmtTime(mc.dur),
        onClick: () => launchMovieAtVideo(mc.file)
      }));
    });
    const famPosterMonths = ["nov", "dec", "oct"];
    FAM_CLIPS.forEach((fc, fIdx) => {
      els.nfVideosRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(famPosterMonths[fIdx % famPosterMonths.length], fIdx + 2),
        title: fc.title,
        meta: `${fc.date} · Part VII Fam Game Night`,
        tag: "🎮 FAM GAME NIGHT",
        badge: fmtTime(fc.dur),
        onClick: () => launchMovieAtVideo(fc.file)
      }));
    });
    const letterPosterMonths = ["dec", "oct", "sep", "nov"];
    LETTERS_CLIPS.forEach((lc, lIdx) => {
      els.nfVideosRow.appendChild(createHomeCard({
        thumbSrc: chapterPosterSrc(letterPosterMonths[lIdx % letterPosterMonths.length], lIdx + 1),
        title: lc.title,
        meta: `${lc.date} · Part VIII Flying Letters`,
        tag: "💌 FLYING LETTER",
        badge: fmtTime(lc.dur),
        onClick: () => launchMovieAtVideo(lc.file)
      }));
    });
  }

  function renderNetflixEpisodes() {
    prepareQueue();
    if (nfEpisodesBuilt) return;
    nfEpisodesBuilt = true;
    const fallbackThumb = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/photos/Screenshot_20260902_220954_TikTok.jpg";

    const playableMonths = data.months.filter((m) => m.items && m.items.length > 0);
    els.nfMetaStats.textContent = `${playableMonths.length} Episodes · ${formatEpDuration(state.totalDurationSec)}`;

    els.nfEpisodesList.innerHTML = "";
    let epNum = 0;
    data.months.forEach((m) => {
      const hasItems = m.items && m.items.length > 0;
      const queuedForMonth = state.queue.filter((it) => it.chapterId === m.id);
      const monthDurSec = queuedForMonth.reduce((acc, it) => acc + it.durationSec, 0);
      const photoCount = m.items.filter((i) => i.type === "photo").length;
      const vidCount = m.items.filter((i) => i.type === "video").length;
      const samplePhoto = m.items.find((i) => i.type === "photo") || null;
      const thumbSrc = encodeSrc(samplePhoto ? samplePhoto.src : fallbackThumb);

      if (hasItems) epNum += 1;
      const row = document.createElement(hasItems ? "button" : "div");
      row.className = hasItems ? "nf-ep-row" : "nf-ep-row upcoming";
      if (hasItems) row.type = "button";

      const countsText = hasItems
        ? [photoCount ? `${photoCount} photos` : "", vidCount ? `${vidCount} video${vidCount > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ")
        : "Not recorded yet";

      row.innerHTML = `
        <div class="nf-ep-num">${hasItems ? epNum : "—"}</div>
        <div class="nf-ep-thumb">
          <img src="${thumbSrc}" alt="${m.title}" loading="lazy" />
          ${hasItems ? `<div class="nf-ep-play-badge"><div class="nf-ep-play-circle">▶</div></div><div class="nf-ep-redbar"></div>` : ""}
        </div>
        <div class="nf-ep-info">
          <div class="nf-ep-top">
            <span class="nf-ep-title">${m.title}</span>
            <span class="nf-ep-dur">${hasItems ? formatEpDuration(monthDurSec) : "Coming Soon"}</span>
          </div>
          <div class="nf-ep-kicker">${m.label} · ${countsText}</div>
          <div class="nf-ep-desc">${m.sub}</div>
        </div>
      `;

      if (hasItems) {
        row.addEventListener("click", () => {
          score.playNfSelect(true);
          launchMovieAtChapter(m.id);
        });
      }
      els.nfEpisodesList.appendChild(row);
    });
  }

  const NETFLIX_INTRO_SRC = "Netflix Intro Remake  4K - VJYO - FX (1080p, h264).mp4";
  let nfStingerTimer = null;

  if (els.nfIntroVideo) {
    els.nfIntroVideo.src = encodeSrc(NETFLIX_INTRO_SRC);
  }

  function finishNetflixStinger() {
    if (nfStingerTimer) {
      clearTimeout(nfStingerTimer);
      nfStingerTimer = null;
    }
    if (els.nfIntroVideo) {
      els.nfIntroVideo.pause();
    }
    els.nfProfilesView.hidden = false;
    els.nfIntroStinger.classList.add("fade-out");
    setTimeout(() => {
      els.nfIntroStinger.hidden = true;
      els.nfIntroStinger.classList.remove("fade-out");
    }, 360);
  }

  let heroSlides = [];
  let heroSlideIdx = 0;
  let heroTimer = null;
  let activeFilter = "all";

  function applyHeroSlide(idx) {
    if (!heroSlides.length) return;
    heroSlideIdx = ((idx % heroSlides.length) + heroSlides.length) % heroSlides.length;
    const s = heroSlides[heroSlideIdx];
    if (els.nfHeroKicker) els.nfHeroKicker.textContent = s.kicker;
    if (els.nfHomeHeroTitle) els.nfHomeHeroTitle.textContent = s.title;
    if (els.nfHeroRankText) els.nfHeroRankText.textContent = s.rankText;
    if (els.nfHomeHeroDesc) els.nfHomeHeroDesc.textContent = s.desc;
    if (els.nfHomePlayBtn) els.nfHomePlayBtn.innerHTML = s.cta;
    if (els.nfHomeAmbient) els.nfHomeAmbient.style.backgroundImage = `url('${s.front}')`;
    if (els.nfShowcaseFrontImg) els.nfShowcaseFrontImg.src = s.front;
    if (els.nfShowcaseBackImg) els.nfShowcaseBackImg.src = s.back;
    if (els.nfShowcasePill) els.nfShowcasePill.textContent = s.pill;
    if (els.nfShowcaseDate) els.nfShowcaseDate.textContent = s.date;
    if (els.nfHeroDots) {
      Array.from(els.nfHeroDots.children).forEach((dot, i) => {
        dot.classList.toggle("active", i === heroSlideIdx);
      });
    }
  }

  function stopHeroCycle() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function startHeroCycle() {
    stopHeroCycle();
    // Gently pre-warm all 2026 photos in the background while browsing the Netflix Hub!
    preloadAllRecapPhotos(4);
    if (heroSlides.length <= 1) return;
    heroTimer = setInterval(() => {
      if (!els.nfHomeView.hidden && !els.nfScreen.hidden) {
        applyHeroSlide(heroSlideIdx + 1);
      }
    }, 6500);
  }

  function initHeroSpotlights() {
    heroSlides = [
      {
        kicker: "2026 ORIGINAL SERIES",
        title: "YOUNGJAY · 2026",
        rankText: "#1 in Team Flamingo Today",
        desc: "A look back at 365 days of streams, laughs, and community milestones. Pick an episode or watch the entire 2026 journey from the beginning.",
        cta: "▶&nbsp; Play",
        front: encodeSrc("Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/photos/Screenshot_20261002_230846_TikTok.jpg"),
        back: encodeSrc("Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/photos/Screenshot_20260902_220954_TikTok.jpg"),
        pill: "FEATURED",
        date: "2026 Archive",
        action: () => startMovie(true, 0)
      }
    ];

    if (els.nfHeroDots) {
      els.nfHeroDots.innerHTML = "";
      els.nfHeroDots.hidden = heroSlides.length <= 1;
    }
    applyHeroSlide(0);
    stopHeroCycle();
  }

  function showNetflixHome() {
    state.lastBrowseView = "home";
    els.nfProfilesView.hidden = true;
    els.nfHubView.hidden = true;
    els.nfHomeView.hidden = false;
    els.nfScreen.scrollTop = 0;
    startHeroCycle();
  }

  function showNetflixHub() {
    stopHeroCycle();
    renderNetflixEpisodes();
    state.lastBrowseView = "hub";
    els.nfProfilesView.hidden = true;
    els.nfHomeView.hidden = true;
    els.nfHubView.hidden = false;
    els.nfScreen.scrollTop = 0;
  }

  function openNetflixProfiles() {
    if (window.__setFxActive) window.__setFxActive(false);
    score.init();

    els.nfHomeView.hidden = true;
    els.nfHubView.hidden = true;
    els.nfProfilesView.hidden = true;
    els.nfIntroStinger.hidden = false;
    els.nfIntroStinger.classList.remove("fade-out");
    els.btnStage.classList.add("fade-away");
    els.nfScreen.hidden = false;
    els.nfScreen.scrollTop = 0;
    requestAnimationFrame(() => els.nfScreen.classList.add("open"));

    const v = els.nfIntroVideo;
    if (v) {
      v.currentTime = 0;
      v.muted = state.muted;
      v.onended = finishNetflixStinger;
      v.onerror = finishNetflixStinger;
      v.play().catch(() => finishNetflixStinger());
      nfStingerTimer = setTimeout(finishNetflixStinger, 6200);
    } else {
      finishNetflixStinger();
    }
  }

  function selectProfile(profileName) {
    renderNetflixHome(profileName);
    score.playNfSelect(true);
    const badge = profileName.charAt(0).toUpperCase();
    const colorMap = {
      YoungJay: "#0080ff",
      Wonton: "#00b4d8",
      "Team Flamingo": "#e50914"
    };
    const dotColor = colorMap[profileName] || "#e50914";
    els.nfActiveName.textContent = profileName;
    els.nfActiveBadge.textContent = badge;
    els.nfActiveBadge.style.background = dotColor;
    els.nfHomeActiveName.textContent = profileName;
    els.nfHomeActiveBadge.textContent = badge;
    els.nfHomeActiveBadge.style.background = dotColor;
    showNetflixHome();
  }

  function startMovie(withIntro = true, startIdx = 0) {
    stopWwtbamPart();
    prepareQueue();
    state.totgaMode = false;
    state.giftsMode = false;
    stopGiftsFx();
    setPartJumpButtons(null);
    totgaAudio.pause();
    state.idx = Math.max(0, Math.min(state.queue.length - 1, startIdx));
    state.lastChapterId = null;
    state.playing = true;
    score.init();

    els.nfScreen.classList.remove("open");
    setTimeout(() => {
      els.nfScreen.hidden = true;
      els.movieScreen.hidden = false;
      requestAnimationFrame(() => els.movieScreen.classList.add("open"));
      if (withIntro && startIdx === 0) {
        runIntroSequence(() => {
          startTotgaPhotoMontage();
        }, false);
      } else if (withIntro) {
        runIntroSequence(() => {
          renderFrame(false);
        });
      } else {
        els.storyIntro.hidden = true;
        els.mvBackHub.hidden = false;
        score.start();
        renderFrame(false);
      }
    }, 340);
  }

  function launchMovieAtChapter(chapterId) {
    prepareQueue();
    const targetIdx = state.queue.findIndex((it) => it.chapterId === chapterId);
    startMovie(false, targetIdx >= 0 ? targetIdx : 0);
  }

  function launchMovieAtVideo(fileName) {
    const launchPartClip = (partKey, idx) => {
      state.totgaMode = false;
      totgaAudio.pause();
      state.playing = true;
      score.init();
      els.nfScreen.classList.remove("open");
      setTimeout(() => {
        els.nfScreen.hidden = true;
        els.movieScreen.hidden = false;
        requestAnimationFrame(() => els.movieScreen.classList.add("open"));
        startPartSequence(partKey, idx, false);
      }, 340);
    };
    const specialIdx = SPECIAL_CLIPS.findIndex((g) => g.file === fileName);
    if (specialIdx >= 0) {
      launchPartClip("special", specialIdx);
      return;
    }
    const giftIdx = GIFTS_CLIPS.findIndex((g) => g.file === fileName);
    if (giftIdx >= 0) {
      launchPartClip("gifts", giftIdx);
      return;
    }
    const funnyIdx = FUNNY_CLIPS.findIndex((g) => g.file === fileName);
    if (funnyIdx >= 0) {
      launchPartClip("funny", funnyIdx);
      return;
    }
    const evilIdx = EVIL_CLIPS.findIndex((g) => g.file === fileName);
    if (evilIdx >= 0) {
      launchPartClip("evil", evilIdx);
      return;
    }
    const matchIdx = MATCH_CLIPS.findIndex((g) => g.file === fileName);
    if (matchIdx >= 0) {
      launchPartClip("match", matchIdx);
      return;
    }
    const famIdx = FAM_CLIPS.findIndex((g) => g.file === fileName);
    if (famIdx >= 0) {
      launchPartClip("fam", famIdx);
      return;
    }
    const letterIdx = LETTERS_CLIPS.findIndex((g) => g.file === fileName);
    if (letterIdx >= 0) {
      launchPartClip("letters", letterIdx);
      return;
    }
    prepareQueue();
    const targetIdx = state.queue.findIndex((it) => it.type === "video" && it.src.split("/").pop() === fileName);
    if (targetIdx < 0) return;
    state.idx = targetIdx;
    state.lastChapterId = state.queue[targetIdx].chapterId;
    state.playing = true;
    score.init();

    els.nfScreen.classList.remove("open");
    setTimeout(() => {
      els.nfScreen.hidden = true;
      els.movieScreen.hidden = false;
      requestAnimationFrame(() => els.movieScreen.classList.add("open"));
      els.storyIntro.hidden = true;
      els.mvBackHub.hidden = false;
      renderFrame(true);
    }, 340);
  }

  function exitMovie() {
    stopWwtbamPart();
    state.playing = false;
    state.totgaMode = false;
    state.giftsMode = false;
    stopGiftsFx();
    setPartJumpButtons(null);
    resetTotgaLyrics();
    if (els.lyricDock) els.lyricDock.hidden = true;
    if (els.lyricCanvas) els.lyricCanvas.hidden = true;
    totgaAudio.pause();
    totgaAudio.currentTime = 0;
    clearTimer();
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) existingVid.pause();
    if (els.mvStage) els.mvStage.classList.remove("is-full-height", "is-video-only", "is-fam-wide", "is-bottom-karaoke", "is-letters-stage");
    els.mediaWrap.hidden = true;
    els.mediaWrap.innerHTML = "";
    els.dateLabel.hidden = true;
    els.subtitles.hidden = true;
    els.videoBar.hidden = true;
    els.globalBar.hidden = true;
    els.storyIntro.hidden = true;
    els.titleCard.hidden = true;
    els.creditsCard.hidden = true;
    els.mvBackHub.hidden = true;
    score.stop();

    els.movieScreen.classList.remove("open");
    setTimeout(() => {
      els.movieScreen.hidden = true;
      els.nfScreen.hidden = false;
      if (state.lastBrowseView === "hub") {
        showNetflixHub();
      } else {
        showNetflixHome();
      }
      requestAnimationFrame(() => els.nfScreen.classList.add("open"));
    }, 300);
  }

  function togglePlayPause() {
    if (state.creditsMode && window.NIGHTWALK_CREDITS) {
      state.playing = window.NIGHTWALK_CREDITS.togglePlay();
      els.globalPlay.textContent = state.playing ? "⏸" : "▶";
      return;
    }
    if (state.totgaMode) {
      state.playing = !state.playing;
      if (state.playing) {
        totgaAudio.play().then(() => {
          if (state.totgaMode && state.playing) {
            if (state.totgaRaf) cancelAnimationFrame(state.totgaRaf);
            state.totgaRaf = requestAnimationFrame(totgaTick);
          }
        }).catch(() => {});
      } else {
        totgaAudio.pause();
        if (state.totgaRaf) {
          cancelAnimationFrame(state.totgaRaf);
          state.totgaRaf = null;
        }
      }
      updateGlobalBar(totgaAudio.currentTime || 0);
      return;
    }

    if (state.idx >= state.queue.length) {
      state.idx = 0;
      state.lastChapterId = null;
    }
    state.playing = !state.playing;

    const v = els.mediaWrap.querySelector("video");
    if (state.giftsMode) {
      if (v) {
        score.stop();
        if (state.playing) v.play().catch(() => {});
        else v.pause();
        updateGlobalBar(v.currentTime || 0);
      } else {
        clearTimer();
        els.titleCard.hidden = true;
        if (state.playing) playGiftsClip(state.giftsIdx, 0);
        else updateGlobalBar(0);
      }
      return;
    }

    if (v) {
      score.stop();
      if (state.playing) v.play().catch(() => {});
      else v.pause();
      updateGlobalBar(v.currentTime || 0);
      return;
    }

    if (state.playing) {
      score.start();
      renderFrame(true);
    } else {
      score.stop();
      clearTimer();
      updateGlobalBar(0);
    }
  }

  function seekActiveVideo(v, targetSec) {
    if (!v) return;
    const part = state.giftsMode ? (SEQ_PARTS[state.seqPartKey] || SEQ_PARTS.gifts) : null;
    const clip = part ? part.clips[state.giftsIdx] : null;
    const dur = (Number.isFinite(v.duration) && v.duration > 0)
      ? v.duration
      : (clip ? clip.dur : (state.queue[state.idx]?.durationSec || 0));
    const maxT = dur > 0.2 ? dur - 0.15 : Math.max(0, dur);
    const clamped = Math.max(0, Math.min(maxT, targetSec));
    v._pendingSeekSec = clamped;
    if (v.readyState >= 1) {
      try { v.currentTime = clamped; } catch {}
    }
    const activeSrc = v.dataset.subFile || (clip && clip.file) || (state.queue[state.idx] && state.queue[state.idx].src);
    if (activeSrc) {
      if (clip && clip.isLetter && state.activeLetterUi && state.activeLetterUi.sync) {
        els.subtitles.hidden = true;
        state.activeLetterUi.sync(clamped, !v.paused && !v.ended);
      } else {
        updateSubtitleDisplay(getVideoSubtitles(activeSrc), clamped);
      }
      updateCornerSongLyrics(activeSrc, clamped, false);
      triggerDirectorSfx(activeSrc, clamped);
      updateMatchOverlay(activeSrc, clamped, v);
    }
    if (dur > 0) {
      els.vidSeek.max = dur;
      if (!state.scrubbingVid) els.vidSeek.value = clamped;
      els.vidTime.textContent = `${fmtTime(clamped)} / ${fmtTime(dur)}`;
    }
    updateGlobalBar(clamped);
  }

  function seekGlobalTime(targetSec, commitCrossClip = true) {
    if (state.creditsMode && window.NIGHTWALK_CREDITS) {
      if (!commitCrossClip && window.NIGHTWALK_CREDITS.previewSeek) {
        window.NIGHTWALK_CREDITS.previewSeek(targetSec);
      } else {
        window.NIGHTWALK_CREDITS.seekTo(targetSec);
      }
      return;
    }
    if (state.totgaMode) {
      const dur = (totgaAudio && Number.isFinite(totgaAudio.duration) && totgaAudio.duration > 0)
        ? totgaAudio.duration
        : (state.totgaDur || 269.08);
      const clamped = Math.max(0, Math.min(dur - 0.15, targetSec));
      totgaClockSmooth = clamped;
      totgaClockPerf = performance.now();
      totgaAudio._pendingSeekSec = clamped;
      if (totgaAudio.readyState >= 1) {
        try { totgaAudio.currentTime = clamped; } catch {}
      }
      const idx = findTotgaCueIdx(clamped);
      renderTotgaCue(idx);
      resetTotgaLyrics();
      renderTotgaLyrics(clamped, state.playing && !totgaAudio.paused);
      updateGlobalBar(clamped);
      return;
    }
    if (state.giftsMode) {
      const part = SEQ_PARTS[state.seqPartKey] || SEQ_PARTS.gifts;
      const clips = part.clips;
      const partTotal = clips.reduce((sum, g) => sum + g.dur, 0);
      const clamped = Math.max(0, Math.min(partTotal - 0.15, targetSec));
      let acc = 0;
      let targetClip = 0;
      let offsetInside = 0;
      for (let i = 0; i < clips.length; i++) {
        if (clamped < acc + clips[i].dur || i === clips.length - 1) {
          targetClip = i;
          offsetInside = Math.max(0, clamped - acc);
          break;
        }
        acc += clips[i].dur;
      }
      const existingVid = els.mediaWrap.querySelector("video");
      if (targetClip === state.giftsIdx && existingVid) {
        seekActiveVideo(existingVid, offsetInside);
        return;
      }
      if (!commitCrossClip) {
        // Preview target clip & timestamp smoothly during a drag without recreating <video> every pixel
        const targetClipObj = clips[targetClip];
        if (targetClipObj) {
          els.globalTime.textContent = `${fmtTime(clamped)} / ${fmtTime(partTotal)}`;
          if (els.vidTime) els.vidTime.textContent = `${fmtTime(offsetInside)} / ${fmtTime(targetClipObj.dur)}`;
          if (els.giftsName) els.giftsName.textContent = targetClipObj.title;
          if (els.dateLabel) els.dateLabel.textContent = targetClipObj.date;
        }
        return;
      }
      playGiftsClip(targetClip, offsetInside);
      return;
    }
    if (!state.queue.length) return;
    const clamped = Math.max(0, Math.min(state.totalDurationSec - 0.1, targetSec));
    let foundIdx = 0;
    for (let i = 0; i < state.queue.length; i++) {
      const it = state.queue[i];
      if (clamped >= it.startOffset && clamped < it.startOffset + it.durationSec) {
        foundIdx = i;
        break;
      }
      foundIdx = i;
    }
    const targetItem = state.queue[foundIdx];
    const offsetInside = Math.max(0, clamped - targetItem.startOffset);

    // If scrubbing inside the currently loaded video, update seek cleanly
    const existingVid = els.mediaWrap.querySelector("video");
    if (foundIdx === state.idx && targetItem.type === "video" && existingVid) {
      targetItem.pendingSeekSec = offsetInside;
      seekActiveVideo(existingVid, offsetInside);
      if (existingVid.readyState >= 1) delete targetItem.pendingSeekSec;
      return;
    }

    state.idx = foundIdx;
    state.lastChapterId = targetItem.chapterId;
    if (targetItem.type === "video") targetItem.pendingSeekSec = offsetInside;
    renderFrame(true);
  }

  els.startBtn.addEventListener("click", openNetflixProfiles);
  els.nfStingerSkip.addEventListener("click", finishNetflixStinger);

  document.querySelectorAll(".nf-profile-card").forEach((card) => {
    card.addEventListener("click", () => {
      const name = card.getAttribute("data-profile") || "YoungJay";
      selectProfile(name);
    });
  });

  const openProfileSwitcher = () => {
    score.playNfSelect(false);
    els.nfHomeView.hidden = true;
    els.nfHubView.hidden = true;
    els.nfProfilesView.hidden = false;
    els.nfScreen.scrollTop = 0;
  };
  els.nfSwitchProfile.addEventListener("click", openProfileSwitcher);
  els.nfHomeSwitchProfile.addEventListener("click", openProfileSwitcher);

  els.nfHomePlayBtn.addEventListener("click", () => {
    stopHeroCycle();
    score.playNfSelect(true);
    const active = heroSlides[heroSlideIdx];
    if (active && active.action) active.action();
    else startMovie(true, 0);
  });

  if (els.nfSurpriseBtn) {
    els.nfSurpriseBtn.addEventListener("click", () => {
      stopHeroCycle();
      prepareQueue();
      score.playNfSelect(true);
      const videoItems = state.queue.filter((it) => it.type === "video");
      if (videoItems.length > 0) {
        const pick = videoItems[Math.floor(Math.random() * videoItems.length)];
        launchMovieAtVideo(pick.src.split("/").pop());
      } else {
        startMovie(true, 0);
      }
    });
  }

  const applyHomeFilters = () => {
    const q = els.nfSearchInput ? els.nfSearchInput.value.trim().toLowerCase() : "";
    const sections = [
      { key: "continue", section: els.nfContinueSection, row: els.nfContinueRow },
      { key: "top", section: els.nfTopSection, row: els.nfTopRow },
      { key: "chapters", section: els.nfChaptersSection, row: els.nfChaptersRow },
      { key: "clips", section: els.nfVideosSection, row: els.nfVideosRow }
    ];
    sections.forEach(({ key, section, row }) => {
      if (!section || !row) return;
      const categoryMatch = activeFilter === "all" || activeFilter === key;
      if (!categoryMatch) {
        section.hidden = true;
        return;
      }
      let visibleCount = 0;
      Array.from(row.children).forEach((card) => {
        const match = !q || (card.dataset.search || "").includes(q);
        card.hidden = !match;
        if (match) visibleCount += 1;
      });
      section.hidden = visibleCount === 0;
    });
  };

  if (els.nfFilterBar) {
    els.nfFilterBar.querySelectorAll(".nf-filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        score.playNfSelect(false);
        activeFilter = pill.getAttribute("data-filter") || "all";
        els.nfFilterBar.querySelectorAll(".nf-filter-pill").forEach((p) => {
          p.classList.toggle("active", p === pill);
        });
        applyHomeFilters();
      });
    });
  }
  els.nfHomeMoreInfoBtn.addEventListener("click", () => {
    score.playNfSelect(false);
    showNetflixHub();
  });
  els.nfHomeNavSeries.addEventListener("click", showNetflixHub);
  els.nfChaptersSeeAll.addEventListener("click", showNetflixHub);
  els.nfHomeNavTop.addEventListener("click", () => {
    els.nfScreen.scrollTo({ top: 0, behavior: "smooth" });
  });
  els.nfHomeNavVideos.addEventListener("click", () => {
    els.nfVideosSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.nfHubNavHome.addEventListener("click", () => {
    score.playNfSelect(false);
    showNetflixHome();
  });

  if (els.nfScreen && els.nfHomeNav) {
    els.nfScreen.addEventListener("scroll", () => {
      els.nfHomeNav.classList.toggle("scrolled", els.nfScreen.scrollTop > 24);
    });
  }

  document.querySelectorAll(".nf-carousel-arrow").forEach((arrow) => {
    arrow.addEventListener("click", () => {
      const targetId = arrow.getAttribute("data-scroll-target");
      const dir = Number(arrow.getAttribute("data-dir") || 1);
      const row = document.getElementById(targetId);
      if (row) row.scrollBy({ left: dir * 620, behavior: "smooth" });
    });
  });

  if (els.nfSearchInput) {
    els.nfSearchInput.addEventListener("input", applyHomeFilters);
  }

  // Interactive Sound Toggle, Highlight Chips, Showcase 3D Tilt & Floating Netflix Embers
  if (els.nfHomeSoundBtn) {
    els.nfHomeSoundBtn.addEventListener("click", () => {
      state.muted = !state.muted;
      score.setMuted(state.muted);
      totgaAudio.muted = state.muted;
      if (window.WWTBAM) window.WWTBAM.setMuted(state.muted);
      if (window.NIGHTWALK_CREDITS) window.NIGHTWALK_CREDITS.setMuted(state.muted);
      els.nfHomeSoundBtn.textContent = state.muted ? "🔇" : "🔊";
      els.nfHomeSoundBtn.title = state.muted ? "Unmute sound" : "Mute sound";
    });
  }

  if (els.nfHighlightChips) {
    els.nfHighlightChips.querySelectorAll(".nf-highlight-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        stopHeroCycle();
        score.playNfSelect(true);
        const action = chip.getAttribute("data-action");
        const clip = chip.getAttribute("data-clip");
        if (action === "credits-nightwalk") {
          state.playing = true;
          score.init();
          els.nfScreen.classList.remove("open");
          setTimeout(() => {
            els.nfScreen.hidden = true;
            els.movieScreen.hidden = false;
            requestAnimationFrame(() => els.movieScreen.classList.add("open"));
            showCredits();
          }, 340);
          return;
        }
        if (action === "montage-part1") {
          state.playing = true;
          score.init();
          primeTotgaAudio();
          els.nfScreen.classList.remove("open");
          setTimeout(() => {
            els.nfScreen.hidden = true;
            els.movieScreen.hidden = false;
            requestAnimationFrame(() => els.movieScreen.classList.add("open"));
            startTotgaPhotoMontage();
          }, 340);
          return;
        }
        if (action === "wwtbam-part9") {
          state.playing = true;
          score.init();
          els.nfScreen.classList.remove("open");
          setTimeout(() => {
            els.nfScreen.hidden = true;
            els.movieScreen.hidden = false;
            requestAnimationFrame(() => els.movieScreen.classList.add("open"));
            startWwtbamPart(false);
          }, 340);
          return;
        }
        if (action === "special-part2" || action === "gifts-part3" || action === "match-part4" || action === "funny-part5" || action === "evil-part6" || action === "fam-part7" || action === "letters-part8") {
          const partMap = {
            "special-part2": "special",
            "gifts-part3": "gifts",
            "match-part4": "match",
            "funny-part5": "funny",
            "evil-part6": "evil",
            "fam-part7": "fam",
            "letters-part8": "letters"
          };
          const partKey = partMap[action];
          state.playing = true;
          score.init();
          els.nfScreen.classList.remove("open");
          setTimeout(() => {
            els.nfScreen.hidden = true;
            els.movieScreen.hidden = false;
            requestAnimationFrame(() => els.movieScreen.classList.add("open"));
            startPartSequence(partKey, 0, true);
          }, 340);
          return;
        }
        if (clip) launchMovieAtVideo(clip);
        else startMovie(true, 0);
      });
    });
  }

  if (els.nfHomeView) {
    const showcaseStack = els.nfHomeView.querySelector(".nf-showcase-stack");
    els.nfHomeView.addEventListener("mousemove", (e) => {
      if (!showcaseStack || els.nfHomeView.hidden) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      showcaseStack.style.transform = `perspective(900px) rotateY(${(nx * 6).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg)`;
    });
    if (showcaseStack) {
      showcaseStack.addEventListener("click", () => {
        stopHeroCycle();
        score.playNfSelect(true);
        const active = heroSlides[heroSlideIdx];
        if (active && active.action) active.action();
        else startMovie(true, 0);
      });
    }
  }

  (function initNfEmbers() {
    const c = els.nfEmberCanvas;
    if (!c) return;
    const embers = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.1,
      vy: 0.00045 + Math.random() * 0.0009,
      vx: (Math.random() - 0.5) * 0.00035,
      alpha: 0.14 + Math.random() * 0.28,
      gold: Math.random() < 0.28
    }));
    const tick = () => {
      if (!els.nfScreen.hidden) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (c.width !== w || c.height !== h) {
          c.width = w;
          c.height = h;
        }
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, w, h);
        embers.forEach((p) => {
          p.y -= p.vy;
          p.x += p.vx;
          if (p.y < -0.04) {
            p.y = 1.04;
            p.x = Math.random();
          }
          ctx.fillStyle = p.gold
            ? `rgba(244, 201, 119, ${p.alpha})`
            : `rgba(229, 9, 20, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  els.nfPlayBtn.addEventListener("click", () => {
    score.playNfSelect(true);
    startMovie(true, 0);
  });

  const scrollToEpisodes = () => {
    els.nfEpisodesSection.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  els.nfJumpEpisodesBtn.addEventListener("click", scrollToEpisodes);
  els.nfNavEpisodes.addEventListener("click", scrollToEpisodes);
  els.nfNavHome.addEventListener("click", () => {
    els.nfScreen.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.mvBackHub.addEventListener("click", exitMovie);
  els.mvCreditsBackBtn.addEventListener("click", exitMovie);
  els.mvReplayBtn.addEventListener("click", () => {
    clearTimer();
    stopGiftsFx();
    stopCreditsFx();
    hideCornerSongLyrics();
    resetTotgaLyrics();
    score.stop();
    score.stopWiiMusic(true);
    const existingVid = els.mediaWrap.querySelector("video");
    if (existingVid) { existingVid.pause(); existingVid.removeAttribute("src"); existingVid.load(); }
    totgaAudio.pause();
    totgaAudio.currentTime = 0;
    state.giftsMode = false;
    state.totgaMode = false;
    state.idx = 0;
    state.lastChapterId = null;
    state.playing = true;
    els.creditsCard.hidden = true;
    els.titleCard.hidden = true;
    if (els.giftsHud) els.giftsHud.hidden = true;
    els.subtitles.hidden = true;
    els.mediaWrap.innerHTML = "";
    els.mediaWrap.hidden = true;
    primeTotgaAudio();
    runIntroSequence(() => {
      startTotgaPhotoMontage();
    }, false);
  });

  els.globalPlay.addEventListener("click", togglePlayPause);

  els.globalSeek.addEventListener("pointerdown", () => {
    state.scrubbingGlobal = true;
    state.pendingGlobalTargetSec = null;
    clearTimer();
    if (state.totgaMode && !totgaAudio.paused) {
      totgaAudio.pause();
    }
    if (state.creditsMode && window.NIGHTWALK_CREDITS) {
      const a = window.NIGHTWALK_CREDITS.getAudio();
      if (a && !a.paused) a.pause();
    }
    const v = els.mediaWrap.querySelector("video");
    if (v && !v.paused) v.pause();
  });

  els.globalSeek.addEventListener("input", () => {
    const val = Number(els.globalSeek.value);
    state.pendingGlobalTargetSec = val;
    seekGlobalTime(val, !state.scrubbingGlobal);
  });

  const finishGlobalScrub = () => {
    if (!state.scrubbingGlobal) return;
    const targetSec = state.pendingGlobalTargetSec != null ? state.pendingGlobalTargetSec : Number(els.globalSeek.value);
    state.scrubbingGlobal = false;
    state.pendingGlobalTargetSec = null;
    seekGlobalTime(targetSec, true);
    els.globalSeek.blur();
    if (state.creditsMode && window.NIGHTWALK_CREDITS) {
      if (state.playing) {
        const a = window.NIGHTWALK_CREDITS.getAudio();
        if (a && a.paused) a.play().catch(() => {});
      }
      return;
    }
    if (state.totgaMode) {
      if (state.playing) {
        totgaAudio.play().then(() => {
          if (state.totgaMode && state.playing) {
            if (state.totgaRaf) cancelAnimationFrame(state.totgaRaf);
            state.totgaRaf = requestAnimationFrame(totgaTick);
          }
        }).catch(() => {});
      }
      return;
    }
    if (state.giftsMode) {
      const v = els.mediaWrap.querySelector("video");
      if (v) {
        const displayT = v._pendingSeekSec != null ? v._pendingSeekSec : (v.currentTime || 0);
        updateGlobalBar(displayT);
        if (state.playing && v.readyState >= 1) {
          v.play().catch(() => {});
        }
      }
      return;
    }
    const item = state.queue[state.idx];
    const v = els.mediaWrap.querySelector("video");
    if (item && item.type === "video" && v) {
      const displayT = v._pendingSeekSec != null ? v._pendingSeekSec : (v.currentTime || item.pendingSeekSec || 0);
      updateGlobalBar(displayT);
      if (state.playing && v.readyState >= 1) v.play().catch(() => {});
    } else if (item && state.playing) {
      renderFrame(true);
    }
  };
  els.globalSeek.addEventListener("pointerup", finishGlobalScrub);
  els.globalSeek.addEventListener("pointercancel", finishGlobalScrub);
  els.globalSeek.addEventListener("change", finishGlobalScrub);

  els.vidRewind.addEventListener("click", () => {
    const v = els.mediaWrap.querySelector("video");
    if (!v) return;
    const baseT = v._pendingSeekSec != null ? v._pendingSeekSec : (v.currentTime || 0);
    seekActiveVideo(v, baseT - 5);
    els.vidRewind.blur();
  });

  if (els.vidForward) {
    els.vidForward.addEventListener("click", () => {
      const v = els.mediaWrap.querySelector("video");
      if (!v) return;
      const baseT = v._pendingSeekSec != null ? v._pendingSeekSec : (v.currentTime || 0);
      seekActiveVideo(v, baseT + 5);
      els.vidForward.blur();
    });
  }

  if (els.vidPrev) {
    els.vidPrev.addEventListener("click", () => {
      if (state.giftsMode && state.giftsIdx > 0) {
        state.playing = true;
        playGiftsClip(state.giftsIdx - 1, 0);
      }
    });
  }

  if (els.vidNext) {
    els.vidNext.addEventListener("click", () => {
      if (state.giftsMode) {
        state.playing = true;
        playGiftsClip(state.giftsIdx + 1, 0);
      }
    });
  }

  if (els.jumpPart1Btn) {
    els.jumpPart1Btn.addEventListener("click", () => {
      stopWwtbamPart();
      clearTimer();
      score.stop();
      score.stopWiiMusic(true);
      stopGiftsFx();
      hideCornerSongLyrics();
      const existingVid = els.mediaWrap.querySelector("video");
      if (existingVid) { existingVid.pause(); existingVid.removeAttribute("src"); existingVid.load(); }
      state.giftsMode = false;
      state.playing = true;
      els.storyIntro.hidden = true;
      els.titleCard.hidden = true;
      els.creditsCard.hidden = true;
      primeTotgaAudio();
      startTotgaPhotoMontage();
    });
  }
  if (els.jumpSpecialBtn) {
    els.jumpSpecialBtn.addEventListener("click", () => {
      startPartSequence("special", 0, true);
    });
  }
  if (els.jumpGiftsBtn) {
    els.jumpGiftsBtn.addEventListener("click", () => {
      startPartSequence("gifts", 0, true);
    });
  }
  if (els.jumpFunnyBtn) {
    els.jumpFunnyBtn.addEventListener("click", () => {
      startPartSequence("funny", 0, true);
    });
  }
  if (els.jumpEvilBtn) {
    els.jumpEvilBtn.addEventListener("click", () => {
      startPartSequence("evil", 0, true);
    });
  }
  if (els.jumpMatchBtn) {
    els.jumpMatchBtn.addEventListener("click", () => {
      startPartSequence("match", 0, true);
    });
  }
  if (els.jumpFamBtn) {
    els.jumpFamBtn.addEventListener("click", () => {
      startPartSequence("fam", 0, true);
    });
  }
  if (els.jumpLettersBtn) {
    els.jumpLettersBtn.addEventListener("click", () => {
      startPartSequence("letters", 0, true);
    });
  }
  if (els.jumpWwtbamBtn) {
    els.jumpWwtbamBtn.addEventListener("click", () => {
      cancelFadeCurtain();
      startWwtbamPart(false);
    });
  }
  if (els.jumpCreditsBtn) {
    els.jumpCreditsBtn.addEventListener("click", () => {
      els.jumpCreditsBtn.blur();
      showCredits(false);
    });
  }
  if (els.jumpCookieBtn) {
    els.jumpCookieBtn.addEventListener("click", () => {
      els.jumpCookieBtn.blur();
      if (state.creditsMode && window.NIGHTWALK_CREDITS) {
        window.NIGHTWALK_CREDITS.openSecretCookie(false);
        setPartJumpButtons("cookie");
        state.playing = true;
      } else {
        showCredits(true);
      }
    });
  }

  els.vidPlay.addEventListener("click", () => {
    const v = els.mediaWrap.querySelector("video");
    if (!v) return;
    score.stop();
    if (v.paused) {
      state.playing = true;
      v.play().catch(() => {});
    } else {
      state.playing = false;
      v.pause();
    }
    updateGlobalBar(v.currentTime);
  });

  els.vidSeek.addEventListener("pointerdown", () => {
    state.scrubbingVid = true;
    const v = els.mediaWrap.querySelector("video");
    if (v && !v.paused) v.pause();
  });

  els.vidSeek.addEventListener("input", () => {
    const v = els.mediaWrap.querySelector("video");
    if (!v) return;
    seekActiveVideo(v, Number(els.vidSeek.value));
  });

  const finishVidScrub = () => {
    if (!state.scrubbingVid) return;
    state.scrubbingVid = false;
    const v = els.mediaWrap.querySelector("video");
    if (v) {
      seekActiveVideo(v, Number(els.vidSeek.value));
      if (state.playing && v.readyState >= 1) v.play().catch(() => {});
    }
    els.vidSeek.blur();
  };
  els.vidSeek.addEventListener("pointerup", finishVidScrub);
  els.vidSeek.addEventListener("pointercancel", finishVidScrub);
  els.vidSeek.addEventListener("change", finishVidScrub);

  document.addEventListener("keydown", (e) => {
    if (els.movieScreen.hidden) return;
    if (e.target && e.target.tagName === "INPUT" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    if (e.key === "Escape") exitMovie();
    if (state.wwtbamMode && (e.key === " " || e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    if (e.key === " ") { e.preventDefault(); togglePlayPause(); }
    if (e.key === "ArrowLeft") {
      if (state.creditsMode && window.NIGHTWALK_CREDITS) {
        if (window.NIGHTWALK_CREDITS.seekBy) window.NIGHTWALK_CREDITS.seekBy(-5);
        else {
          const a = window.NIGHTWALK_CREDITS.getAudio();
          if (a) window.NIGHTWALK_CREDITS.seekTo((a.currentTime || 0) - 5);
        }
      } else if (state.totgaMode) seekGlobalTime((totgaAudio.currentTime || 0) - 5);
      else if (state.giftsMode) {
        const v = els.mediaWrap.querySelector("video");
        if (v) seekActiveVideo(v, (v._pendingSeekSec != null ? v._pendingSeekSec : v.currentTime) - 5);
      } else { state.idx = Math.max(0, state.idx - 1); renderFrame(true); }
    }
    if (e.key === "ArrowRight") {
      if (state.creditsMode && window.NIGHTWALK_CREDITS) {
        if (window.NIGHTWALK_CREDITS.seekBy) window.NIGHTWALK_CREDITS.seekBy(5);
        else {
          const a = window.NIGHTWALK_CREDITS.getAudio();
          if (a) window.NIGHTWALK_CREDITS.seekTo((a.currentTime || 0) + 5);
        }
      } else if (state.totgaMode) seekGlobalTime((totgaAudio.currentTime || 0) + 5);
      else if (state.giftsMode) {
        const v = els.mediaWrap.querySelector("video");
        if (v) seekActiveVideo(v, (v._pendingSeekSec != null ? v._pendingSeekSec : v.currentTime) + 5);
      } else { state.idx = Math.min(state.queue.length - 1, state.idx + 1); renderFrame(true); }
    }
    if (e.key.toLowerCase() === "m") {
      state.muted = !state.muted;
      score.setMuted(state.muted);
      totgaAudio.muted = state.muted;
      if (window.WWTBAM) window.WWTBAM.setMuted(state.muted);
      if (window.NIGHTWALK_CREDITS) window.NIGHTWALK_CREDITS.setMuted(state.muted);
      const v = els.mediaWrap.querySelector("video");
      if (v) v.muted = state.muted;
    }
  });
})();
