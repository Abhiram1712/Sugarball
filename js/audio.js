/**
 * Web Audio API Polyphonic Music Box Synthesizer & Live Equalizer
 * Zero external audio files required — runs cleanly offline & in modern browsers.
 */
(function () {
  const TRACKS = [
    {
      name: "Happy Birthday (Celesta)",
      tempoMs: 430,
      // [frequencyHz, durationBeats]
      notes: [
        [392.0, 0.75], [392.0, 0.25], [440.0, 1], [392.0, 1], [523.25, 1], [493.88, 2],
        [392.0, 0.75], [392.0, 0.25], [440.0, 1], [392.0, 1], [587.33, 1], [523.25, 2],
        [392.0, 0.75], [392.0, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440.0, 1.5],
        [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2.2],
      ],
    },
    {
      name: "Starlight Lullaby (Music Box)",
      tempoMs: 480,
      notes: [
        [523.25, 1], [659.25, 1], [783.99, 1], [659.25, 1],
        [587.33, 1], [698.46, 1], [880.0, 1], [698.46, 1],
        [523.25, 1], [659.25, 1], [783.99, 1], [1046.5, 1.5],
        [987.77, 1], [783.99, 1], [659.25, 1], [523.25, 2],
      ],
    },
  ];

  class BirthdayAudio {
    constructor(vizCanvasId) {
      this.ctx = null;
      this.masterGain = null;
      this.analyser = null;
      this.isPlaying = false;
      this.isMuted = false;
      this.trackIndex = 0;
      this.noteIndex = 0;
      this.timerId = null;

      this.vizCanvas = document.getElementById(vizCanvasId);
      this.vizCtx = this.vizCanvas ? this.vizCanvas.getContext("2d") : null;
      this.vizRaf = null;
      this.drawIdleVisualizer();
    }

    ensureContext() {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return false;
      if (!this.ctx) {
        this.ctx = new AudioContextCtor();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 0.26;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;

        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return true;
    }

    playCelestaNote(freq, durationSec = 0.7, volume = 0.22) {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;

      // Fundamental sine + gentle bell overtone
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.value = 0.18;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.35, durationSec));

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + Math.max(0.38, durationSec) + 0.05);
      osc2.stop(now + Math.max(0.38, durationSec) + 0.05);
    }

    scheduleNextNote() {
      if (!this.isPlaying) return;
      const track = TRACKS[this.trackIndex];
      const [freq, beats] = track.notes[this.noteIndex % track.notes.length];
      const stepMs = track.tempoMs * beats;

      this.playCelestaNote(freq, (stepMs / 1000) * 1.4, 0.24);
      this.noteIndex = (this.noteIndex + 1) % track.notes.length;

      this.timerId = setTimeout(() => this.scheduleNextNote(), stepMs);
    }

    start() {
      if (!this.ensureContext()) return false;
      if (this.ctx.state !== "running") return false;
      if (this.isPlaying) return true;
      this.isPlaying = true;
      this.scheduleNextNote();
      this.startVisualizer();
      return true;
    }

    async startWithVerification() {
      if (!this.ensureContext()) return false;
      try {
        if (this.ctx.state === "suspended") {
          await this.ctx.resume();
        }
      } catch (_) {
        return false;
      }
      if (this.ctx.state !== "running") {
        return false;
      }
      return this.start();
    }

    stop() {
      this.isPlaying = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.vizRaf) {
        cancelAnimationFrame(this.vizRaf);
        this.vizRaf = null;
      }
      this.drawIdleVisualizer();
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      return this.start();
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.26, this.ctx.currentTime, 0.03);
      }
      return this.isMuted;
    }

    toggleMute() {
      return this.setMuted(!this.isMuted);
    }

    switchTrack() {
      this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
      this.noteIndex = 0;
      if (this.isPlaying) {
        clearTimeout(this.timerId);
        this.scheduleNextNote();
      }
      return TRACKS[this.trackIndex].name;
    }

    getCurrentTrackName() {
      return TRACKS[this.trackIndex].name;
    }

    playCandleBlowSound() {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.16);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
    }

    playSparkleChime() {
      if (!this.ensureContext()) return;
      const notes = [659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playCelestaNote(f, 0.55, 0.16), idx * 75);
      });
    }

    playCelebrationArpeggio() {
      if (!this.ensureContext()) return;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, idx) => {
        setTimeout(() => this.playCelestaNote(f, 0.9, 0.22), idx * 90);
      });
    }

    drawIdleVisualizer() {
      if (!this.vizCtx || !this.vizCanvas) return;
      const { width, height } = this.vizCanvas;
      this.vizCtx.clearRect(0, 0, width, height);
      const bars = 16;
      const barW = 6;
      const gap = (width - bars * barW) / (bars - 1);
      this.vizCtx.fillStyle = "rgba(217, 100, 148, 0.28)";
      for (let i = 0; i < bars; i++) {
        const h = 4 + (i % 3) * 2;
        const x = i * (barW + gap);
        const y = (height - h) / 2;
        this.vizCtx.beginPath();
        this.vizCtx.roundRect(x, y, barW, h, 3);
        this.vizCtx.fill();
      }
    }

    startVisualizer() {
      if (!this.vizCtx || !this.analyser) return;
      const data = new Uint8Array(this.analyser.frequencyBinCount);
      const bars = 16;
      const { width, height } = this.vizCanvas;
      const barW = 6;
      const gap = (width - bars * barW) / (bars - 1);

      const render = () => {
        if (!this.isPlaying) return;
        this.analyser.getByteFrequencyData(data);
        this.vizCtx.clearRect(0, 0, width, height);

        const grad = this.vizCtx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, "#e579a6");
        grad.addColorStop(1, "#b98be8");
        this.vizCtx.fillStyle = grad;

        for (let i = 0; i < bars; i++) {
          const val = data[i % data.length] || 0;
          const h = Math.max(4, (val / 255) * (height - 4));
          const x = i * (barW + gap);
          const y = (height - h) / 2;
          this.vizCtx.beginPath();
          this.vizCtx.roundRect(x, y, barW, h, 3);
          this.vizCtx.fill();
        }
        this.vizRaf = requestAnimationFrame(render);
      };
      this.vizRaf = requestAnimationFrame(render);
    }
  }

  window.BirthdayAudio = BirthdayAudio;
})();
