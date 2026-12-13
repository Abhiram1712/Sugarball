/**
 * Screen-by-Screen Navigation State Manager
 * Single source of truth for the 8-chapter mobile-first birthday experience.
 * Supports Back/Next, browser history (popstate), refresh recovery, and transitions.
 */
(function () {
  const SCREENS = [
    { id: "welcome", title: "Welcome", nextLabel: "YES, I'M READY! 💗" },
    { id: "cake", title: "Make a Wish", nextLabel: "NEXT: OUR MEMORIES →" },
    { id: "memories", title: "Our Memories", nextLabel: "NEXT: MORE MOMENTS →" },
    { id: "moments", title: "More Moments", nextLabel: "NEXT: BIRTHDAY LETTER →" },
    { id: "letter", title: "Birthday Letter", nextLabel: "NEXT: LITTLE REMINDERS →" },
    { id: "wishes", title: "Wish Jar", nextLabel: "NEXT: FINAL SURPRISE →" },
    { id: "gift", title: "Final Gift", nextLabel: "NEXT: CELEBRATION 🎉" },
    { id: "celebration", title: "Celebration", nextLabel: "REPLAY EXPERIENCE ↺" },
  ];

  const SESSION_KEY = "sugarball_active_screen";

  class ScreenNavigator {
    constructor({ onScreenChange, announce }) {
      this.onScreenChange = onScreenChange || (() => {});
      this.announce = announce || (() => {});
      this.currentIndex = 0;
      this.isTransitioning = false;

      this.appHeader = document.getElementById("appHeader");
      this.screenFooter = document.getElementById("screenFooter");
      this.navBackBtn = document.getElementById("navBackBtn");
      this.navNextBtn = document.getElementById("navNextBtn");
      this.navNextLabel = document.getElementById("navNextLabel");
      this.chapterCount = document.getElementById("chapterCount");
      this.chapterName = document.getElementById("chapterName");
      this.chapterProgressFill = document.getElementById("chapterProgressFill");

      this.screenEls = new Map();
      SCREENS.forEach((s) => {
        const el = document.querySelector(`.app-screen[data-screen="${s.id}"]`);
        if (el) this.screenEls.set(s.id, el);
      });

      this.bindEvents();
    }

    getScreens() {
      return SCREENS;
    }

    getCurrentScreen() {
      return SCREENS[this.currentIndex];
    }

    getIndexById(id) {
      return SCREENS.findIndex((s) => s.id === id);
    }

    bindEvents() {
      if (this.navBackBtn) {
        this.navBackBtn.addEventListener("click", () => this.back());
      }
      if (this.navNextBtn) {
        this.navNextBtn.addEventListener("click", () => this.next());
      }

      window.addEventListener("popstate", (e) => {
        const stateId = e.state && e.state.screenId;
        const hashId = location.hash ? location.hash.slice(1) : "";
        const targetId = stateId || hashId || "cake";
        const idx = this.getIndexById(targetId);
        if (idx !== -1 && idx !== this.currentIndex) {
          this.goTo(targetId, { pushHistory: false, direction: idx < this.currentIndex ? -1 : 1 });
        }
      });
    }

    resolveInitialScreen(welcomeCompleted) {
      if (!welcomeCompleted) {
        return "welcome";
      }
      const hashId = location.hash ? location.hash.slice(1) : "";
      if (hashId && this.getIndexById(hashId) > 0) {
        return hashId;
      }
      try {
        const saved = sessionStorage.getItem(SESSION_KEY);
        if (saved && this.getIndexById(saved) > 0) {
          return saved;
        }
      } catch (_) {}
      return "cake";
    }

    mount(initialId) {
      const idx = Math.max(0, this.getIndexById(initialId));
      this.currentIndex = idx;

      SCREENS.forEach((s, i) => {
        const el = this.screenEls.get(s.id);
        if (!el) return;
        const active = i === idx;
        el.hidden = !active;
        el.classList.toggle("is-active", active);
        el.classList.remove("is-entering-next", "is-entering-prev", "is-leaving");
      });

      try {
        history.replaceState({ screenId: SCREENS[idx].id }, "", `#${SCREENS[idx].id}`);
      } catch (_) {}

      this.syncChrome();
      this.onScreenChange(SCREENS[idx].id, idx);
    }

    goTo(targetId, options = {}) {
      const { pushHistory = true, direction = null } = options;
      const targetIdx = this.getIndexById(targetId);
      if (targetIdx === -1 || targetIdx === this.currentIndex || this.isTransitioning) {
        return false;
      }

      const prevScreen = SCREENS[this.currentIndex];
      const nextScreen = SCREENS[targetIdx];
      const prevEl = this.screenEls.get(prevScreen.id);
      const nextEl = this.screenEls.get(nextScreen.id);
      if (!nextEl) return false;

      const dir = direction !== null ? direction : targetIdx > this.currentIndex ? 1 : -1;
      this.isTransitioning = true;
      this.currentIndex = targetIdx;

      if (prevEl) {
        prevEl.classList.remove("is-active", "is-entering-next", "is-entering-prev");
        prevEl.hidden = true;
      }

      nextEl.hidden = false;
      nextEl.classList.remove("is-entering-next", "is-entering-prev");
      nextEl.classList.add("is-active", dir >= 0 ? "is-entering-next" : "is-entering-prev");

      const body = nextEl.querySelector(".screen-body");
      if (body) body.scrollTop = 0;

      if (pushHistory) {
        try {
          history.pushState({ screenId: nextScreen.id }, "", `#${nextScreen.id}`);
        } catch (_) {}
      }

      try {
        sessionStorage.setItem(SESSION_KEY, nextScreen.id);
      } catch (_) {}

      this.syncChrome();
      this.onScreenChange(nextScreen.id, targetIdx);
      this.announce(`Screen ${targetIdx + 1} of ${SCREENS.length}: ${nextScreen.title}`);

      setTimeout(() => {
        this.isTransitioning = false;
        nextEl.classList.remove("is-entering-next", "is-entering-prev");
      }, 280);

      return true;
    }

    next() {
      if (this.currentIndex < SCREENS.length - 1) {
        this.goTo(SCREENS[this.currentIndex + 1].id, { direction: 1 });
      }
    }

    back() {
      if (this.currentIndex > 0) {
        this.goTo(SCREENS[this.currentIndex - 1].id, { direction: -1 });
      }
    }

    syncChrome() {
      const current = SCREENS[this.currentIndex];
      const isWelcome = current.id === "welcome";
      const isCelebration = current.id === "celebration";

      if (this.appHeader) {
        this.appHeader.hidden = isWelcome;
      }

      if (this.screenFooter) {
        this.screenFooter.hidden = isWelcome || isCelebration;
      }

      if (this.navBackBtn) {
        this.navBackBtn.disabled = this.currentIndex <= 0;
        this.navBackBtn.style.visibility = this.currentIndex <= 0 ? "hidden" : "visible";
      }

      if (this.chapterCount) {
        this.chapterCount.textContent = `CHAPTER ${this.currentIndex + 1} OF ${SCREENS.length}`;
      }

      if (this.chapterName) {
        this.chapterName.textContent = current.title;
      }

      if (this.chapterProgressFill) {
        const pct = ((this.currentIndex + 1) / SCREENS.length) * 100;
        this.chapterProgressFill.style.width = `${pct}%`;
      }

      if (this.navNextLabel) {
        this.navNextLabel.textContent = current.nextLabel;
      }
    }
  }

  window.ScreenNavigator = ScreenNavigator;
})();
