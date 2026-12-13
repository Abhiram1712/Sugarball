/**
 * Wish Jar Screen Controller
 * Preserves compliments from window.BIRTHDAY_CONFIG.compliments and tracks discovered count.
 */
(function () {
  class WishJarController {
    constructor({ config, audio, confetti, onPull }) {
      this.audio = audio;
      this.confetti = confetti;
      this.onPull = onPull || (() => {});

      this.compliments =
        Array.isArray(config.compliments) && config.compliments.length
          ? config.compliments
          : ["You are wildly appreciated and deeply loved! 💗"];

      this.wishIndex = -1;
      this.discovered = new Set();

      this.jarBtn = document.getElementById("wishJarBtn");
      this.quoteEl = document.getElementById("wishQuote");
      this.counterEl = document.getElementById("wishCounter");
      this.discoveredEl = document.getElementById("wishDiscovered");

      this.syncEmpty();
      this.bindEvents();
    }

    syncEmpty() {
      if (this.counterEl) {
        this.counterEl.textContent = `${this.compliments.length} reminders inside`;
      }
      if (this.quoteEl) {
        this.quoteEl.textContent = "Tap the glowing jar to pull your first birthday reminder ✨";
      }
      if (this.discoveredEl) {
        this.discoveredEl.textContent = `0 of ${this.compliments.length} discovered`;
      }
    }

    bindEvents() {
      if (!this.jarBtn || !this.quoteEl) return;
      this.jarBtn.addEventListener("click", () => this.pullWish());
    }

    pullWish() {
      this.wishIndex = (this.wishIndex + 1) % this.compliments.length;
      this.discovered.add(this.wishIndex);
      this.quoteEl.classList.add("is-swapping");
      this.onPull();
      this.audio.playSparkleChime();

      const rect = this.jarBtn.getBoundingClientRect();
      this.confetti.burst({
        x: rect.left + rect.width / 2,
        y: rect.top + 30,
        count: 24,
        spread: 0.65,
      });

      setTimeout(() => {
        this.quoteEl.textContent = `“${this.compliments[this.wishIndex]}”`;
        if (this.counterEl) {
          this.counterEl.textContent = `Note ${this.wishIndex + 1} of ${this.compliments.length}`;
        }
        if (this.discoveredEl) {
          this.discoveredEl.textContent = `${this.discovered.size} of ${this.compliments.length} discovered`;
        }
        this.quoteEl.classList.remove("is-swapping");
      }, 170);
    }

    reset() {
      this.wishIndex = -1;
      this.discovered.clear();
      this.syncEmpty();
    }
  }

  window.WishJarController = WishJarController;
})();
