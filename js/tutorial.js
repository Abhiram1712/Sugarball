/**
 * Smart Tutorial State Management & Beginner-Friendly Visual Guidance
 * - Full-screen Welcome Dialog before revealing the birthday website
 * - Large, recognizable animated hand pointers (45-75px) & instruction cards
 * - Unified state machine persisted under "sugarball_tutorial_v2"
 * - Separate from actual birthday interaction state (candles, letter, gift)
 */
(function () {
  const STORAGE_KEY = "sugarball_tutorial_v2";
  const STEPS = ["home", "cake", "memories", "letter", "wishes", "gift"];

  function createStepMap(initial = false) {
    return STEPS.reduce((acc, k) => {
      acc[k] = initial;
      return acc;
    }, {});
  }

  function defaultState() {
    return {
      welcomeCompleted: false,
      dismissed: createStepMap(false),
      completed: createStepMap(false),
    };
  }

  class TutorialManager {
    constructor({ announce, onWelcomeReady }) {
      this.announce = announce || (() => {});
      this.onWelcomeReady = onWelcomeReady || (async () => {});
      this.state = this.loadState();
      this.activeSection = "home";
      this.micStatus = "unknown"; // "supported" | "unsupported" | "denied" | "active"
      this.scrollGuideTimer = null;
      this.postActionScrollMsg = "";

      // Welcome dialog elements
      this.welcomeDialog = document.getElementById("welcomeDialog");
      this.welcomeReadyBtn = document.getElementById("welcomeReadyBtn");

      // Scroll guide pill
      this.scrollGuideEl = document.getElementById("scrollGuide");
      this.scrollGuideText = document.getElementById("scrollGuideText");

      // Large step tutorial cards
      this.stepCards = {
        home: document.getElementById("tutStepHome"),
        cake: document.getElementById("tutStepCake"),
        memories: document.getElementById("tutStepMemories"),
        letter: document.getElementById("tutStepLetter"),
        wishes: document.getElementById("tutStepWishes"),
        gift: document.getElementById("tutStepGift"),
      };

      // Reopen buttons
      this.reopenBtns = {
        home: document.getElementById("reopenHomeTut"),
        cake: document.getElementById("reopenCakeTut"),
        memories: document.getElementById("reopenMemoriesTut"),
        letter: document.getElementById("reopenLetterTut"),
        wishes: document.getElementById("reopenWishesTut"),
        gift: document.getElementById("reopenGiftTut"),
      };

      this.tutCakeMicCopy = document.getElementById("tutCakeMicCopy");

      this.init();
    }

    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        const parsed = JSON.parse(raw);
        return {
          welcomeCompleted: Boolean(parsed.welcomeCompleted),
          dismissed: Object.assign(createStepMap(false), parsed.dismissed || {}),
          completed: Object.assign(createStepMap(false), parsed.completed || {}),
        };
      } catch (_) {
        return defaultState();
      }
    }

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {}
    }

    isWelcomePending() {
      return !this.state.welcomeCompleted;
    }

    init() {
      this.detectMicrophoneSupport();
      this.bindEvents();
      this.observeSections();
      this.syncWelcomeVisibility();
      this.refresh();
    }

    detectMicrophoneSupport() {
      const supported = Boolean(
        navigator.mediaDevices &&
          typeof navigator.mediaDevices.getUserMedia === "function" &&
          window.isSecureContext
      );
      this.micStatus = supported ? "supported" : "unsupported";
      this.updateCakeCopy();
    }

    setMicStatus(status) {
      this.micStatus = status;
      this.updateCakeCopy();
    }

    updateCakeCopy() {
      if (!this.tutCakeMicCopy) return;
      if (this.micStatus === "supported") {
        this.tutCakeMicCopy.textContent =
          "🎤 You can also blow into your microphone if you prefer! (Your browser will ask permission first — totally optional; tapping candles or 'Blow All' always works.)";
      } else if (this.micStatus === "denied") {
        this.tutCakeMicCopy.textContent =
          "🎤 Microphone permission was declined — no worries! Simply tap each candle flame or press 'Blow All' 💨";
      } else if (this.micStatus === "active") {
        this.tutCakeMicCopy.textContent =
          "🎤 Microphone is listening! Blow gently toward your mic or tap any candle flame.";
      } else {
        this.tutCakeMicCopy.textContent =
          "💨 Tap each glowing candle flame individually, or press 'Blow All' above the cake!";
      }
    }

    syncWelcomeVisibility() {
      if (this.state.welcomeCompleted) {
        document.documentElement.classList.remove("is-awaiting-welcome");
        if (this.welcomeDialog) {
          this.welcomeDialog.classList.remove("is-leaving");
          this.welcomeDialog.hidden = true;
        }
      } else {
        document.documentElement.classList.add("is-awaiting-welcome");
        if (this.welcomeDialog) {
          this.welcomeDialog.classList.remove("is-leaving");
          this.welcomeDialog.hidden = false;
        }
      }
    }

    bindEvents() {
      // Full-screen Welcome Ready button
      if (this.welcomeReadyBtn) {
        this.welcomeReadyBtn.addEventListener("click", async () => {
          // Trigger music directly inside click handler for mobile/desktop audio unlock
          const audioPromise = this.onWelcomeReady();

          this.state.welcomeCompleted = true;
          this.saveState();

          if (this.welcomeDialog) {
            this.welcomeDialog.classList.add("is-leaving");
          }
          document.documentElement.classList.remove("is-awaiting-welcome");

          setTimeout(() => {
            if (this.welcomeDialog) {
              this.welcomeDialog.hidden = true;
              this.welcomeDialog.classList.remove("is-leaving");
            }
          }, 520);

          this.refresh();
          this.announce("Let's begin! Scroll down to discover your first birthday surprise!");
          await audioPromise;
        });
      }

      // GOT IT! buttons
      document.querySelectorAll("[data-tut-got]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const step = btn.getAttribute("data-tut-got");
          this.dismissStep(step);
        });
      });

      // Skip buttons
      document.querySelectorAll("[data-tut-skip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const step = btn.getAttribute("data-tut-skip");
          this.dismissStep(step);
        });
      });

      // Reopen ("Show me how again") buttons
      Object.entries(this.reopenBtns).forEach(([step, btn]) => {
        if (!btn) return;
        btn.addEventListener("click", () => {
          this.reopenStep(step);
        });
      });

      // Scroll listener for Step 1 auto-hide & bottom guard
      window.addEventListener(
        "scroll",
        () => {
          if (!this.state.welcomeCompleted) return;
          if (this.activeSection === "home" && window.scrollY > 150 && !this.state.completed.home) {
            this.state.completed.home = true;
            this.saveState();
            this.refresh();
          }
          if (this.postActionScrollMsg && window.scrollY > 0) {
            this.clearTransientScrollGuide();
          }
          this.updateScrollGuide();
        },
        { passive: true }
      );
    }

    observeSections() {
      const sectionMap = [
        { id: "home", key: "home" },
        { id: "cake", key: "cake" },
        { id: "memories", key: "memories" },
        { id: "letter", key: "letter" },
        { id: "wishes", key: "wishes" },
        { id: "surprise", key: "gift" },
      ];

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const match = sectionMap.find((s) => s.id === entry.target.id);
            if (!match) return;

            if (match.key !== "home" && this.state.welcomeCompleted && !this.state.completed.home) {
              this.state.completed.home = true;
              this.saveState();
            }

            this.activeSection = match.key;
            this.clearTransientScrollGuide();
            this.refresh();
          });
        },
        { threshold: 0.28 }
      );

      sectionMap.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el) observer.observe(el);
      });
    }

    dismissStep(step) {
      if (!STEPS.includes(step)) return;
      this.state.dismissed[step] = true;
      this.saveState();
      this.refresh();
    }

    reopenStep(step) {
      if (!STEPS.includes(step)) return;
      this.state.dismissed[step] = false;
      this.state.completed[step] = false;
      this.activeSection = step;
      this.saveState();
      this.refresh();
      const card = this.stepCards[step];
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    completeStep(step, scrollNudgeText = "") {
      if (!STEPS.includes(step)) return;
      if (!this.state.completed[step]) {
        this.state.completed[step] = true;
        this.saveState();
      }
      if (scrollNudgeText) {
        this.showTransientScrollGuide(scrollNudgeText);
      }
      this.refresh();
    }

    dismissCakeCardOnInteraction() {
      if (!this.state.dismissed.cake) {
        this.state.dismissed.cake = true;
        this.saveState();
        this.refresh();
      }
    }

    showTransientScrollGuide(message) {
      this.clearTransientScrollGuide();
      this.postActionScrollMsg = message;
      this.updateScrollGuide();
      this.scrollGuideTimer = setTimeout(() => {
        this.clearTransientScrollGuide();
      }, 5400);
    }

    clearTransientScrollGuide() {
      if (this.scrollGuideTimer) {
        clearTimeout(this.scrollGuideTimer);
        this.scrollGuideTimer = null;
      }
      this.postActionScrollMsg = "";
      this.updateScrollGuide();
    }

    getTargetElement(key) {
      switch (key) {
        case "cake":
          return document.getElementById("candlesRow");
        case "memories":
          return document.querySelector("#polaroidGrid .polaroid-card");
        case "letter":
          return document.getElementById("waxSealBtn");
        case "wishes":
          return document.getElementById("wishJarBtn");
        case "gift":
          return document.getElementById("giftBtn");
        default:
          return null;
      }
    }

    refresh() {
      // Hide all step cards & target glows first (prevents competing pointers)
      STEPS.forEach((step) => {
        const card = this.stepCards[step];
        if (card) card.hidden = true;
        const target = this.getTargetElement(step);
        if (target) target.classList.remove("tutorial-target-glow");
      });

      if (!this.state.welcomeCompleted) {
        Object.values(this.reopenBtns).forEach((btn) => {
          if (btn) btn.hidden = true;
        });
        this.updateScrollGuide();
        return;
      }

      this.updateCakeCopy();

      // Show only the currently active section's card if not dismissed & not completed
      const current = this.activeSection;
      const shouldShowCurrent =
        !this.state.dismissed[current] && !this.state.completed[current];

      if (shouldShowCurrent && this.stepCards[current]) {
        this.stepCards[current].hidden = false;
        const target = this.getTargetElement(current);
        if (target) target.classList.add("tutorial-target-glow");
      }

      // Show subtle "Show me how again" button on sections whose card is hidden
      STEPS.forEach((step) => {
        const reopen = this.reopenBtns[step];
        if (!reopen) return;
        const isCardVisible = step === current && shouldShowCurrent;
        reopen.hidden = isCardVisible;
      });

      this.updateScrollGuide();
    }

    updateScrollGuide() {
      if (!this.scrollGuideEl || !this.scrollGuideText) return;

      const hasMoreBelow =
        window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 120;

      if (!hasMoreBelow || !this.state.welcomeCompleted) {
        this.scrollGuideEl.hidden = true;
        return;
      }

      if (this.activeSection === "home" && !this.state.completed.home) {
        this.scrollGuideText.textContent = "Scroll down to discover your first surprise!";
        this.scrollGuideEl.hidden = false;
        return;
      }

      if (this.postActionScrollMsg) {
        this.scrollGuideText.textContent = this.postActionScrollMsg;
        this.scrollGuideEl.hidden = false;
        return;
      }

      this.scrollGuideEl.hidden = true;
    }

    resetGuide() {
      this.clearTransientScrollGuide();
      this.state = defaultState();
      this.saveState();
      this.detectMicrophoneSupport();
      this.activeSection = "home";
      this.syncWelcomeVisibility();
      this.refresh();
      window.scrollTo({ top: 0, behavior: "instant" });
      if (this.welcomeReadyBtn) this.welcomeReadyBtn.focus();
      this.announce("Welcome guide restarted!");
    }
  }

  window.TutorialManager = TutorialManager;
})();
