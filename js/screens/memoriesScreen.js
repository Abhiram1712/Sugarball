/**
 * Memories Screen (Polaroids + Swipeable Lightbox) & Special Moments Spotlight Screen
 * Preserves all configured memory items from window.BIRTHDAY_CONFIG.memories.
 */
(function () {
  const SPECIAL_IDS = new Set(["career-motivation", "random-flirting", "butterfly-moments"]);

  class MemoriesController {
    constructor({ config, onMemoryOpen, onMomentExplore }) {
      this.allMemories = Array.isArray(config.memories) ? config.memories : [];
      this.onMemoryOpen = onMemoryOpen || (() => {});
      this.onMomentExplore = onMomentExplore || (() => {});

      const core = this.allMemories.filter((m) => !SPECIAL_IDS.has(m.id));
      const special = this.allMemories.filter((m) => SPECIAL_IDS.has(m.id));

      this.coreMemories = core.length ? core : this.allMemories;
      this.specialMemories = special.length ? special : this.allMemories;

      this.currentModalIndex = 0;
      this.currentSpotlightIndex = 0;
      this.lastFocusedCard = null;

      this.initMemoriesGrid();
      this.initLightbox();
      this.initSpotlight();
    }

    initMemoriesGrid() {
      const grid = document.getElementById("polaroidGrid");
      const dotsEl = document.getElementById("memoriesDots");
      if (!grid) return;

      const tilts = [-1.8, 1.4, -1.2, 1.8];
      grid.innerHTML = "";
      if (dotsEl) dotsEl.innerHTML = "";

      this.coreMemories.forEach((mem, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "polaroid-card";
        card.style.setProperty("--tilt", `${tilts[index % tilts.length]}deg`);
        card.setAttribute("aria-label", `Open memory: ${mem.title}`);

        const visualHtml = mem.image
          ? `<img src="${mem.image}" alt="${mem.title}" loading="lazy" />`
          : `<span class="polaroid-emoji" aria-hidden="true">${mem.emoji || "✨"}</span>`;

        card.innerHTML = `
          <div class="polaroid-frame" style="background: ${mem.gradient || "linear-gradient(135deg,#ffd8e8,#e7dcff)"}">
            <span class="polaroid-tag">${mem.tag || "Memory"}</span>
            ${visualHtml}
            <span class="polaroid-tap-badge" aria-hidden="true">👆 Tap to open</span>
          </div>
          <h3 class="polaroid-title">${mem.title}</h3>
          <p class="polaroid-caption">${mem.caption}</p>
        `;

        card.addEventListener("click", () => {
          this.lastFocusedCard = card;
          this.openModalAt(index);
        });

        grid.appendChild(card);

        if (dotsEl) {
          const dot = document.createElement("span");
          dot.className = `carousel-dot${index === 0 ? " is-active" : ""}`;
          dotsEl.appendChild(dot);
        }
      });

      // Sync mobile horizontal scroll dots
      if (dotsEl) {
        grid.addEventListener(
          "scroll",
          () => {
            const firstCard = grid.querySelector(".polaroid-card");
            if (!firstCard) return;
            const step = firstCard.offsetWidth + 14;
            const idx = Math.max(0, Math.min(this.coreMemories.length - 1, Math.round(grid.scrollLeft / step)));
            dotsEl.querySelectorAll(".carousel-dot").forEach((d, i) => {
              d.classList.toggle("is-active", i === idx);
            });
          },
          { passive: true }
        );
      }
    }

    initLightbox() {
      this.modal = document.getElementById("memoryModal");
      this.modalCard = document.getElementById("modalCard");
      this.modalCloseBtn = document.getElementById("modalCloseBtn");
      this.modalPrevBtn = document.getElementById("modalPrevBtn");
      this.modalNextBtn = document.getElementById("modalNextBtn");
      this.modalVisual = document.getElementById("modalVisual");
      this.modalTag = document.getElementById("modalTag");
      this.modalCounter = document.getElementById("modalCounter");
      this.modalTitle = document.getElementById("modalTitle");
      this.modalCaption = document.getElementById("modalCaption");
      this.modalDesc = document.getElementById("modalDesc");

      if (this.modalCloseBtn) {
        this.modalCloseBtn.addEventListener("click", () => this.closeModal());
      }
      if (this.modalPrevBtn) {
        this.modalPrevBtn.addEventListener("click", () => this.renderModalAt(this.currentModalIndex - 1));
      }
      if (this.modalNextBtn) {
        this.modalNextBtn.addEventListener("click", () => this.renderModalAt(this.currentModalIndex + 1));
      }
      if (this.modal) {
        this.modal.addEventListener("click", (e) => {
          if (e.target === this.modal) this.closeModal();
        });
      }

      let touchStartX = 0;
      if (this.modalCard) {
        this.modalCard.addEventListener(
          "touchstart",
          (e) => {
            touchStartX = e.changedTouches[0].clientX;
          },
          { passive: true }
        );
        this.modalCard.addEventListener(
          "touchend",
          (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 40) {
              this.renderModalAt(this.currentModalIndex + (dx < 0 ? 1 : -1));
            }
          },
          { passive: true }
        );
      }

      document.addEventListener("keydown", (e) => {
        if (!this.modal || this.modal.hidden) return;
        if (e.key === "Escape") this.closeModal();
        if (e.key === "ArrowLeft") this.renderModalAt(this.currentModalIndex - 1);
        if (e.key === "ArrowRight") this.renderModalAt(this.currentModalIndex + 1);
      });
    }

    openModalAt(index) {
      if (!this.modal || !this.coreMemories.length) return;
      this.onMemoryOpen();
      this.renderModalAt(index);
      this.modal.hidden = false;
      if (this.modalCloseBtn) this.modalCloseBtn.focus();
    }

    renderModalAt(index) {
      const len = this.coreMemories.length;
      if (!len) return;
      this.currentModalIndex = (index + len) % len;
      const mem = this.coreMemories[this.currentModalIndex];

      if (this.modalVisual) {
        this.modalVisual.style.background = mem.gradient || "linear-gradient(135deg,#ffd8e8,#e7dcff)";
        this.modalVisual.innerHTML = mem.image
          ? `<img src="${mem.image}" alt="${mem.title}" />`
          : `<span aria-hidden="true">${mem.emoji || "✨"}</span>`;
      }
      if (this.modalTag) this.modalTag.textContent = mem.tag || "Memory";
      if (this.modalCounter) this.modalCounter.textContent = `${this.currentModalIndex + 1} of ${len}`;
      if (this.modalTitle) this.modalTitle.textContent = mem.title;
      if (this.modalCaption) this.modalCaption.textContent = mem.caption;
      if (this.modalDesc) this.modalDesc.textContent = mem.description;
    }

    closeModal() {
      if (!this.modal || this.modal.hidden) return;
      this.modal.hidden = true;
      if (this.lastFocusedCard) this.lastFocusedCard.focus();
    }

    initSpotlight() {
      this.tabsEl = document.getElementById("momentsTabs");
      this.spotlightCard = document.getElementById("spotlightCard");
      this.spotlightVisual = document.getElementById("spotlightVisual");
      this.spotlightTag = document.getElementById("spotlightTag");
      this.spotlightTitle = document.getElementById("spotlightTitle");
      this.spotlightCaption = document.getElementById("spotlightCaption");
      this.spotlightDesc = document.getElementById("spotlightDesc");
      this.spotlightCounter = document.getElementById("spotlightCounter");
      this.spotlightPrevBtn = document.getElementById("spotlightPrevBtn");
      this.spotlightNextBtn = document.getElementById("spotlightNextBtn");

      if (!this.tabsEl || !this.specialMemories.length) return;

      this.tabsEl.innerHTML = "";
      this.specialMemories.forEach((mem, idx) => {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "spotlight-tab";
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", String(idx === 0));
        tab.textContent = `${mem.emoji || "✨"} ${mem.tag || mem.title}`;
        tab.addEventListener("click", () => {
          this.onMomentExplore();
          this.renderSpotlightAt(idx);
        });
        this.tabsEl.appendChild(tab);
      });

      if (this.spotlightPrevBtn) {
        this.spotlightPrevBtn.addEventListener("click", () => {
          this.onMomentExplore();
          this.renderSpotlightAt(this.currentSpotlightIndex - 1);
        });
      }

      if (this.spotlightNextBtn) {
        this.spotlightNextBtn.addEventListener("click", () => {
          this.onMomentExplore();
          this.renderSpotlightAt(this.currentSpotlightIndex + 1);
        });
      }

      let startX = 0;
      if (this.spotlightCard) {
        this.spotlightCard.addEventListener(
          "touchstart",
          (e) => {
            startX = e.changedTouches[0].clientX;
          },
          { passive: true }
        );
        this.spotlightCard.addEventListener(
          "touchend",
          (e) => {
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 40) {
              this.onMomentExplore();
              this.renderSpotlightAt(this.currentSpotlightIndex + (dx < 0 ? 1 : -1));
            }
          },
          { passive: true }
        );
      }

      this.renderSpotlightAt(0);
    }

    renderSpotlightAt(index) {
      const len = this.specialMemories.length;
      if (!len) return;
      this.currentSpotlightIndex = (index + len) % len;
      const mem = this.specialMemories[this.currentSpotlightIndex];

      if (this.tabsEl) {
        this.tabsEl.querySelectorAll(".spotlight-tab").forEach((tab, i) => {
          const active = i === this.currentSpotlightIndex;
          tab.classList.toggle("is-active", active);
          tab.setAttribute("aria-selected", String(active));
        });
      }

      if (this.spotlightVisual) {
        this.spotlightVisual.style.background = mem.gradient || "linear-gradient(135deg,#ffd8e8,#e7dcff)";
        this.spotlightVisual.innerHTML = mem.image
          ? `<img src="${mem.image}" alt="${mem.title}" loading="lazy" />`
          : `<span aria-hidden="true">${mem.emoji || "✨"}</span>`;
      }
      if (this.spotlightTag) this.spotlightTag.textContent = mem.tag || "Moment";
      if (this.spotlightTitle) this.spotlightTitle.textContent = mem.title;
      if (this.spotlightCaption) this.spotlightCaption.textContent = mem.caption;
      if (this.spotlightDesc) this.spotlightDesc.textContent = mem.description;
      if (this.spotlightCounter) {
        this.spotlightCounter.textContent = `${this.currentSpotlightIndex + 1} of ${len}`;
      }
    }
  }

  window.MemoriesController = MemoriesController;
})();
