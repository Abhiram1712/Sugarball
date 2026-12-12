/**
 * Interactive 3D Birthday Cake Controller
 * Supports clicking/tapping individual candles, "Blow All", Relight,
 * and real-time Microphone Breath Blow-Out detection via Web Audio API.
 */
(function () {
  const CANDLE_COLORS = ["#f59ec0", "#c39ef0", "#f6be6d", "#84d9bc", "#f285a8", "#9ec5f8", "#f7a48a"];

  class BirthdayCake {
    constructor({ config, confetti, audio, announce, onFirstBlow, onAllBlown, onMicStateChange }) {
      this.config = config;
      this.confetti = confetti;
      this.audio = audio;
      this.announce = announce;
      this.onFirstBlow = onFirstBlow || (() => {});
      this.onAllBlown = onAllBlown || (() => {});
      this.onMicStateChange = onMicStateChange || (() => {});

      this.candlesRow = document.getElementById("candlesRow");
      this.statusText = document.getElementById("candleStatusText");
      this.counterDot = document.querySelector(".counter-dot");
      this.cakeGlow = document.getElementById("cakeGlow");
      this.celebrationEl = document.getElementById("cakeCelebration");

      this.micBtn = document.getElementById("micBtn");
      this.micBtnLabel = document.getElementById("micBtnLabel");
      this.micMeterWrap = document.getElementById("micMeterWrap");
      this.micMeterFill = document.getElementById("micMeterFill");
      this.micLevelPercent = document.getElementById("micLevelPercent");
      this.micProgress = document.getElementById("micProgress");

      this.blowAllBtn = document.getElementById("blowAllBtn");
      this.relightBtn = document.getElementById("relightBtn");
      this.micNotice = document.getElementById("micNotice");

      this.candleCount = Math.max(1, Math.min(9, config.cake.candleCount || 5));
      this.candles = [];
      this.blowAllTimers = [];

      // Microphone state
      this.micActive = false;
      this.micStream = null;
      this.micAudioCtx = null;
      this.micAnalyser = null;
      this.micRaf = null;
      this.lastBlowTime = 0;

      this.init();
    }

    init() {
      this.renderCandles();
      this.bindEvents();
      this.updateStatus();
    }

    renderCandles() {
      if (!this.candlesRow) return;
      this.candlesRow.innerHTML = "";
      this.candles = [];

      for (let i = 0; i < this.candleCount; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "candle-btn";
        btn.dataset.index = String(i);
        btn.setAttribute("aria-label", `Blow out candle ${i + 1}`);
        btn.style.setProperty("--candle-stripe", CANDLE_COLORS[i % CANDLE_COLORS.length]);
        btn.style.setProperty("--flicker-delay", `${(i * 0.23).toFixed(2)}s`);

        btn.innerHTML = `
          <span class="candle-flame" aria-hidden="true"></span>
          <span class="candle-smoke" aria-hidden="true"></span>
          <span class="candle-wick" aria-hidden="true"></span>
          <span class="candle-stick" aria-hidden="true"></span>
        `;

        btn.addEventListener("click", () => this.blowCandle(i));
        this.candlesRow.appendChild(btn);
        this.candles.push({ el: btn, lit: true });
      }
    }

    bindEvents() {
      if (this.blowAllBtn) {
        this.blowAllBtn.addEventListener("click", () => this.blowAll());
      }
      if (this.relightBtn) {
        this.relightBtn.addEventListener("click", () => this.relightAll());
      }
      if (this.micBtn) {
        this.micBtn.addEventListener("click", () => {
          if (this.micActive) {
            this.stopMicrophone();
          } else {
            this.startMicrophone();
          }
        });
      }
      window.addEventListener("pagehide", () => this.stopMicrophone());
    }

    showMicNotice(message) {
      if (!this.micNotice) return;
      if (!message) {
        this.micNotice.hidden = true;
        this.micNotice.textContent = "";
        return;
      }
      this.micNotice.textContent = message;
      this.micNotice.hidden = false;
    }

    clearBlowAllTimers() {
      this.blowAllTimers.forEach((id) => clearTimeout(id));
      this.blowAllTimers = [];
    }

    getLitCount() {
      return this.candles.filter((c) => c.lit).length;
    }

    blowCandle(index, silent = false) {
      const candle = this.candles[index];
      if (!candle || !candle.lit) return;

      candle.lit = false;
      candle.el.classList.add("is-blown");
      candle.el.setAttribute("aria-label", `Candle ${index + 1} blown out`);
      candle.el.disabled = true;

      this.onFirstBlow();

      if (!silent) {
        this.audio.playCandleBlowSound();
        const rect = candle.el.getBoundingClientRect();
        this.confetti.burst({
          x: rect.left + rect.width / 2,
          y: rect.top + 14,
          count: 18,
          spread: 0.65,
        });
      }

      this.updateStatus();

      if (this.getLitCount() === 0) {
        this.onAllCandlesBlown();
      }
    }

    blowAll() {
      this.clearBlowAllTimers();
      const litIndices = this.candles
        .map((c, i) => (c.lit ? i : -1))
        .filter((i) => i !== -1);

      if (litIndices.length === 0) return;

      this.audio.playCandleBlowSound();
      litIndices.forEach((idx, step) => {
        const timerId = setTimeout(() => this.blowCandle(idx, true), step * 95);
        this.blowAllTimers.push(timerId);
      });
    }

    relightAll() {
      this.clearBlowAllTimers();
      this.showMicNotice("");
      this.candles.forEach((candle, i) => {
        candle.lit = true;
        candle.el.classList.remove("is-blown");
        candle.el.disabled = false;
        candle.el.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      });

      if (this.celebrationEl) this.celebrationEl.hidden = true;
      if (this.relightBtn) this.relightBtn.hidden = true;
      if (this.blowAllBtn) this.blowAllBtn.hidden = false;

      this.audio.playSparkleChime();
      this.updateStatus();
      this.announce("All birthday candles relit!");
    }

    updateStatus() {
      const lit = this.getLitCount();
      if (this.statusText) {
        this.statusText.textContent =
          lit > 0
            ? `${lit} of ${this.candleCount} candle${this.candleCount === 1 ? "" : "s"} lit`
            : "All candles blown out! ✨";
      }

      if (this.counterDot) {
        this.counterDot.classList.toggle("extinguished", lit === 0);
      }

      if (this.cakeGlow) {
        const ratio = lit / this.candleCount;
        this.cakeGlow.style.opacity = String(0.08 + ratio * 0.92);
        this.cakeGlow.style.transform = `scale(${0.7 + ratio * 0.3})`;
      }
    }

    onAllCandlesBlown() {
      this.stopMicrophone();

      if (this.celebrationEl) this.celebrationEl.hidden = false;
      if (this.relightBtn) this.relightBtn.hidden = false;
      if (this.blowAllBtn) this.blowAllBtn.hidden = true;

      this.audio.playCelebrationArpeggio();
      this.confetti.fireworks();
      this.confetti.rain(75);
      this.onAllBlown();
      this.announce("All birthday candles blown out! Make a wish!");
    }

    async startMicrophone() {
      this.showMicNotice("");

      if (!window.isSecureContext) {
        const msg = "Microphone blow-out requires HTTPS (like your live Vercel site). No worries — tap any candle flame or press 'Blow All'!";
        this.showMicNotice(msg);
        this.onMicStateChange("unsupported");
        this.announce(msg);
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const msg = "Microphone blow-out isn't supported in this browser. Tap any candle flame or press 'Blow All'!";
        this.showMicNotice(msg);
        this.onMicStateChange("unsupported");
        this.announce(msg);
        return;
      }

      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        this.micAudioCtx = new AudioContextCtor();
        const source = this.micAudioCtx.createMediaStreamSource(this.micStream);
        this.micAnalyser = this.micAudioCtx.createAnalyser();
        this.micAnalyser.fftSize = 256;
        source.connect(this.micAnalyser);

        this.micActive = true;
        if (this.micBtn) this.micBtn.setAttribute("aria-pressed", "true");
        if (this.micBtnLabel) this.micBtnLabel.textContent = "Stop Mic";
        if (this.micMeterWrap) this.micMeterWrap.hidden = false;

        this.onMicStateChange("active");
        this.announce("Microphone active. Blow gently toward your microphone to blow out the candles.");
        this.monitorBreath();
      } catch (err) {
        const msg = "Microphone permission was declined — no worries! Tap each candle flame or press 'Blow All'.";
        this.showMicNotice(msg);
        this.onMicStateChange("denied");
        this.announce(msg);
      }
    }

    monitorBreath() {
      if (!this.micActive || !this.micAnalyser) return;
      const data = new Uint8Array(this.micAnalyser.frequencyBinCount);

      const loop = () => {
        if (!this.micActive) return;
        this.micAnalyser.getByteTimeDomainData(data);

        // Compute normalized RMS amplitude
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const norm = (data[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const levelPct = Math.min(100, Math.round(rms * 380));

        if (this.micMeterFill) this.micMeterFill.style.width = `${levelPct}%`;
        if (this.micLevelPercent) this.micLevelPercent.textContent = `${levelPct}%`;
        if (this.micProgress) this.micProgress.setAttribute("aria-valuenow", String(levelPct));

        // Blow out a candle when breath exceeds threshold
        const now = performance.now();
        if (levelPct >= 38 && now - this.lastBlowTime > 260) {
          this.lastBlowTime = now;
          const nextLit = this.candles.findIndex((c) => c.lit);
          if (nextLit !== -1) {
            this.blowCandle(nextLit);
          }
        }

        this.micRaf = requestAnimationFrame(loop);
      };

      this.micRaf = requestAnimationFrame(loop);
    }

    stopMicrophone() {
      this.micActive = false;
      if (this.micRaf) {
        cancelAnimationFrame(this.micRaf);
        this.micRaf = null;
      }
      if (this.micStream) {
        this.micStream.getTracks().forEach((track) => track.stop());
        this.micStream = null;
      }
      if (this.micAudioCtx) {
        this.micAudioCtx.close().catch(() => {});
        this.micAudioCtx = null;
      }
      if (this.micBtn) this.micBtn.setAttribute("aria-pressed", "false");
      if (this.micBtnLabel) this.micBtnLabel.textContent = "Use Mic to Blow";
      if (this.micMeterWrap) this.micMeterWrap.hidden = true;
      if (this.micMeterFill) this.micMeterFill.style.width = "0%";
    }
  }

  window.BirthdayCake = BirthdayCake;
})();
