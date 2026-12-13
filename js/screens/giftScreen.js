/**
 * Final Gift & Final Celebration Screen Controller
 * Preserves existing gift, voucher, finale message, secret note, and Replay Journey.
 */
(function () {
  class GiftAndCelebrationController {
    constructor({ config, audio, confetti, announce, onGiftOpen, onReplay }) {
      this.audio = audio;
      this.confetti = confetti;
      this.announce = announce;
      this.onGiftOpen = onGiftOpen || (() => {});
      this.onReplay = onReplay || (() => {});

      this.giftBtn = document.getElementById("giftBtn");
      this.openActionBtn = document.getElementById("openGiftActionBtn");
      this.openActionWrap = document.getElementById("giftOpenBtnWrap");
      this.surpriseCard = document.getElementById("surpriseCard");

      this.secretBtn = document.getElementById("secretTriggerBtn");
      this.secretLabel = document.getElementById("secretTriggerLabel");
      this.secretCard = document.getElementById("secretMessageCard");

      this.celebrateBtn = document.getElementById("finaleCelebrateBtn");
      this.replayBtn = document.getElementById("replayJourneyBtn");

      this.hydrate(config);
      this.bindEvents();
    }

    hydrate(cfg) {
      if (cfg.gift) {
        this.setText("giftHeading", cfg.gift.heading);
        this.setText("giftSubtext", cfg.gift.subtext);
        this.setText("surpriseTitle", cfg.gift.surpriseTitle);
        this.setText("surpriseMessage", cfg.gift.surpriseMessage);
        this.setText("voucherTicket", cfg.gift.voucherText);
      }
      if (cfg.finale) {
        this.setText("finaleHeading", cfg.finale.heading);
        this.setText("finaleBody", cfg.finale.body);
        this.setText("finaleClosing", cfg.finale.closingLine);
        this.setText("footerText", cfg.finale.footerText);
      }
    }

    setText(id, val) {
      const el = document.getElementById(id);
      if (el && typeof val === "string") el.textContent = val;
    }

    bindEvents() {
      const toggleGift = () => this.toggleGift();
      if (this.giftBtn) this.giftBtn.addEventListener("click", toggleGift);
      if (this.openActionBtn) this.openActionBtn.addEventListener("click", () => this.openGift());

      if (this.secretBtn && this.secretCard) {
        this.secretBtn.addEventListener("click", () => {
          const isOpen = this.secretCard.hidden;
          this.secretCard.hidden = !isOpen;
          this.secretBtn.setAttribute("aria-expanded", String(isOpen));
          if (this.secretLabel) {
            this.secretLabel.textContent = isOpen
              ? "Secret note unlocked ♡"
              : "A tiny secret waiting for you…";
          }
          if (isOpen) {
            this.audio.playSparkleChime();
            const rect = this.secretBtn.getBoundingClientRect();
            this.confetti.burst({ x: rect.left + rect.width / 2, y: rect.top, count: 28, spread: 0.7 });
            this.announce("Secret birthday message unlocked!");
          }
        });
      }

      if (this.celebrateBtn) {
        this.celebrateBtn.addEventListener("click", () => {
          this.audio.playCelebrationArpeggio();
          this.confetti.fireworks();
          this.confetti.rain(70);
        });
      }

      if (this.replayBtn) {
        this.replayBtn.addEventListener("click", () => this.onReplay());
      }
    }

    openGift() {
      if (!this.giftBtn || !this.surpriseCard) return;
      if (this.giftBtn.classList.contains("open")) return;
      this.toggleGift();
    }

    toggleGift() {
      if (!this.giftBtn || !this.surpriseCard) return;
      const isOpen = this.giftBtn.classList.toggle("open");
      this.giftBtn.setAttribute("aria-expanded", String(isOpen));
      this.surpriseCard.hidden = !isOpen;
      if (this.openActionWrap) this.openActionWrap.hidden = isOpen;

      if (isOpen) {
        this.giftBtn.setAttribute("aria-label", "Birthday gift opened");
        this.onGiftOpen();
        this.audio.playCelebrationArpeggio();
        const rect = this.giftBtn.getBoundingClientRect();
        this.confetti.burst({
          x: rect.left + rect.width / 2,
          y: rect.top + 30,
          count: 90,
          spread: 1.1,
        });
        this.confetti.fireworks();
        this.announce("Birthday gift opened! Your wish and bestie voucher are revealed.");
      } else {
        this.giftBtn.setAttribute("aria-label", "Open your birthday gift");
      }
    }

    reset() {
      if (this.giftBtn) {
        this.giftBtn.classList.remove("open");
        this.giftBtn.setAttribute("aria-expanded", "false");
        this.giftBtn.setAttribute("aria-label", "Open your birthday gift");
      }
      if (this.surpriseCard) this.surpriseCard.hidden = true;
      if (this.openActionWrap) this.openActionWrap.hidden = false;

      if (this.secretCard && this.secretBtn) {
        this.secretCard.hidden = true;
        this.secretBtn.setAttribute("aria-expanded", "false");
        if (this.secretLabel) this.secretLabel.textContent = "A tiny secret waiting for you…";
      }
    }
  }

  window.GiftAndCelebrationController = GiftAndCelebrationController;
})();
