/**
 * Screen-Scoped Interactive Tutorial State Manager
 * - Manages Welcome completion & per-screen tutorial cards ("GOT IT!", "Skip", "Show tip again")
 * - Completely decoupled from birthday interaction states (candles, letter, wishes, gift)
 */
(function () {
  const STORAGE_KEY = "sugarball_tutorial_v3";
  const STEPS = ["cake", "memories", "moments", "letter", "wishes", "gift"];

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
    constructor({ announce, onWelcomeReady, onResetToWelcome }) {
      this.announce = announce || (() => {});
      this.onWelcomeReady = onWelcomeReady || (async () => {});
      this.onResetToWelcome = onResetToWelcome || (() => {});
      this.state = this.loadState();
      this.activeScreen = "welcome";
      this.micStatus = "unknown";

      this.welcomeReadyBtn = document.getElementById("welcomeReadyBtn");

      this.stepCards = {
        cake: document.getElementById("tutStepCake"),
        memories: document.getElementById("tutStepMemories"),
        moments: document.getElementById("tutStepMoments"),
        letter: document.getElementById("tutStepLetter"),
        wishes: document.getElementById("tutStepWishes"),
        gift: document.getElementById("tutStepGift"),
      };

      this.reopenBtns = {
        cake: document.getElementById("reopenCakeTut"),
        memories: document.getElementById("reopenMemoriesTut"),
        moments: document.getElementById("reopenMomentsTut"),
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

    isWelcomeCompleted() {
      return Boolean(this.state.welcomeCompleted);
    }

    init() {
      this.detectMicrophoneSupport();
      this.bindEvents();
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
          "Tap each glowing candle flame — or tap 'Use Mic' to blow into your microphone! 🎤";
      } else if (this.micStatus === "denied") {
        this.tutCakeMicCopy.textContent =
          "Microphone permission declined — no worries! Simply tap each candle flame or 'Blow All' 💨";
      } else if (this.micStatus === "active") {
        this.tutCakeMicCopy.textContent =
          "Microphone is listening! Blow gently toward your mic or tap any candle flame 🎤";
      } else {
        this.tutCakeMicCopy.textContent =
          "Tap each glowing candle flame individually, or press 'Blow All' 💨";
      }
    }

    bindEvents() {
      if (this.welcomeReadyBtn) {
        this.welcomeReadyBtn.addEventListener("click", async () => {
          this.state.welcomeCompleted = true;
          this.saveState();
          await this.onWelcomeReady();
        });
      }

      document.querySelectorAll("[data-tut-got]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.dismissStep(btn.getAttribute("data-tut-got"));
        });
      });

      document.querySelectorAll("[data-tut-skip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.dismissStep(btn.getAttribute("data-tut-skip"));
        });
      });

      Object.entries(this.reopenBtns).forEach(([step, btn]) => {
        if (btn) {
          btn.addEventListener("click", () => this.reopenStep(step));
        }
      });
    }

    setActiveScreen(screenId) {
      this.activeScreen = screenId;
      this.refresh();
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
      this.saveState();
      this.refresh();
    }

    completeStep(step) {
      if (!STEPS.includes(step)) return;
      if (!this.state.completed[step]) {
        this.state.completed[step] = true;
        this.saveState();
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

    getTargetElement(key) {
      switch (key) {
        case "cake":
          return document.getElementById("candlesRow");
        case "memories":
          return document.querySelector("#polaroidGrid .polaroid-card");
        case "moments":
          return document.getElementById("momentsTabs");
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
      STEPS.forEach((step) => {
        const card = this.stepCards[step];
        if (card) card.hidden = true;
        const target = this.getTargetElement(step);
        if (target) target.classList.remove("tutorial-target-glow");
      });

      this.updateCakeCopy();

      const current = this.activeScreen;
      const isStepScreen = STEPS.includes(current);
      const shouldShow =
        isStepScreen && !this.state.dismissed[current] && !this.state.completed[current];

      if (shouldShow && this.stepCards[current]) {
        this.stepCards[current].hidden = false;
        const target = this.getTargetElement(current);
        if (target) target.classList.add("tutorial-target-glow");
      }

      STEPS.forEach((step) => {
        const reopen = this.reopenBtns[step];
        if (!reopen) return;
        const cardVisible = step === current && shouldShow;
        reopen.hidden = cardVisible;
      });
    }

    resetGuide() {
      this.state = defaultState();
      this.saveState();
      this.detectMicrophoneSupport();
      this.onResetToWelcome();
      this.refresh();
      this.announce("Welcome guide restarted!");
    }
  }

  window.TutorialManager = TutorialManager;
})();
