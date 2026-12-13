/**
 * Birthday Letter Screen Controller
 * Handles wax-seal envelope opening, reading state preservation, and folding.
 */
(function () {
  class LetterController {
    constructor({ config, audio, confetti, announce, onOpen }) {
      this.audio = audio;
      this.confetti = confetti;
      this.announce = announce;
      this.onOpen = onOpen || (() => {});
      this.isOpen = false;

      this.container = document.getElementById("envelopeContainer");
      this.closedEl = document.getElementById("envelopeClosed");
      this.ctaWrap = document.getElementById("envelopeCtaWrap");
      this.waxSealBtn = document.getElementById("waxSealBtn");
      this.openBtn = document.getElementById("openLetterBtn");
      this.letterPaper = document.getElementById("letterPaper");
      this.closeBtn = document.getElementById("closeLetterBtn");
      this.letterBody = document.getElementById("letterBody");

      this.hydrate(config.letter);
      this.bindEvents();
    }

    hydrate(letterCfg) {
      if (!letterCfg) return;
      const heading = document.getElementById("letterHeading");
      const subtext = document.getElementById("letterSubtext");
      if (heading && letterCfg.heading) heading.textContent = `${letterCfg.heading} 💌`;
      if (subtext && letterCfg.subtext) subtext.textContent = letterCfg.subtext;

      if (this.letterBody) {
        const frag = document.createDocumentFragment();
        const sal = document.createElement("p");
        sal.textContent = letterCfg.salutation;
        frag.appendChild(sal);

        letterCfg.paragraphs.forEach((text) => {
          const p = document.createElement("p");
          p.textContent = text;
          frag.appendChild(p);
        });

        const sig = document.createElement("div");
        sig.className = "letter-signature";
        sig.textContent = letterCfg.signature;
        frag.appendChild(sig);

        this.letterBody.innerHTML = "";
        this.letterBody.appendChild(frag);
      }
    }

    bindEvents() {
      const handleOpen = () => this.open();
      if (this.waxSealBtn) this.waxSealBtn.addEventListener("click", handleOpen);
      if (this.openBtn) this.openBtn.addEventListener("click", handleOpen);
      if (this.closeBtn) this.closeBtn.addEventListener("click", () => this.close());
    }

    open() {
      if (this.isOpen || !this.container || !this.closedEl || !this.letterPaper) return;
      this.isOpen = true;
      this.container.classList.add("is-opening");
      if (this.waxSealBtn) this.waxSealBtn.setAttribute("aria-expanded", "true");
      if (this.ctaWrap) this.ctaWrap.hidden = true;

      this.onOpen();
      this.audio.playSparkleChime();

      if (this.waxSealBtn) {
        const rect = this.waxSealBtn.getBoundingClientRect();
        this.confetti.burst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          count: 42,
          spread: 0.85,
        });
      }

      setTimeout(() => {
        this.closedEl.hidden = true;
        this.letterPaper.hidden = false;
        this.announce("Birthday letter opened.");
      }, 360);
    }

    close() {
      if (!this.container || !this.closedEl || !this.letterPaper) return;
      this.isOpen = false;
      this.letterPaper.hidden = true;
      this.closedEl.hidden = false;
      if (this.ctaWrap) this.ctaWrap.hidden = false;
      this.container.classList.remove("is-opening");
      if (this.waxSealBtn) {
        this.waxSealBtn.setAttribute("aria-expanded", "false");
        this.waxSealBtn.focus();
      }
    }

    reset() {
      this.isOpen = false;
      if (this.letterPaper) this.letterPaper.hidden = true;
      if (this.closedEl) this.closedEl.hidden = false;
      if (this.ctaWrap) this.ctaWrap.hidden = false;
      if (this.container) this.container.classList.remove("is-opening");
      if (this.waxSealBtn) this.waxSealBtn.setAttribute("aria-expanded", "false");
    }
  }

  window.LetterController = LetterController;
})();
