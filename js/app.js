/**
 * Main Application Controller
 * Hydrates UI from window.BIRTHDAY_CONFIG and wires all interactive modules.
 */
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const cfg = window.BIRTHDAY_CONFIG;
    if (!cfg) return;

    const announcer = document.getElementById("liveAnnouncer");
    const announce = (msg) => {
      if (!announcer) return;
      announcer.textContent = "";
      requestAnimationFrame(() => {
        announcer.textContent = msg;
      });
    };

    // Core engines
    const confetti = new window.ConfettiEngine("confettiCanvas");
    const audio = new window.BirthdayAudio("audioVizCanvas");

    const musicBtn = document.getElementById("musicBtn");
    const musicLabel = document.getElementById("musicLabel");
    const muteBtn = document.getElementById("muteBtn");
    const muteIcon = document.getElementById("muteIcon");
    const muteLabel = document.getElementById("muteLabel");
    const trackTitle = document.getElementById("trackTitle");
    const trackSwitchBtn = document.getElementById("trackSwitchBtn");
    const audioFallbackBar = document.getElementById("audioFallbackBar");
    const audioFallbackBtn = document.getElementById("audioFallbackBtn");
    const audioFallbackClose = document.getElementById("audioFallbackClose");

    const syncMusicUI = (playing) => {
      if (musicBtn) musicBtn.setAttribute("aria-pressed", String(playing));
      if (musicLabel) musicLabel.textContent = playing ? "Pause" : "Play Music";
    };

    const syncMuteUI = (muted) => {
      if (muteBtn) muteBtn.setAttribute("aria-pressed", String(muted));
      if (muteIcon) muteIcon.textContent = muted ? "🔇" : "🔊";
      if (muteLabel) muteLabel.textContent = muted ? "Muted" : "Sound";
    };

    const startMusicVerified = async () => {
      const ok = await audio.startWithVerification();
      syncMusicUI(ok);
      if (ok) {
        if (audioFallbackBar) audioFallbackBar.hidden = true;
      } else if (audioFallbackBar) {
        audioFallbackBar.hidden = false;
      }
      return ok;
    };

    const tutorial = new window.TutorialManager({
      announce,
      onWelcomeReady: async () => {
        const started = await startMusicVerified();
        confetti.rain(48);
        return started;
      },
    });

    // ------------------------------------------------------------------------
    // 1. HYDRATE TEXT CONTENT FROM CONFIG
    // ------------------------------------------------------------------------
    document.title = cfg.pageTitle || `Happy Birthday, ${cfg.recipientName} 💗`;
    setText("brandText", `for ${cfg.recipientName.toLowerCase()}`);
    setText("heroEyebrow", cfg.eyebrowText);
    setText("heroPrefix", cfg.heroHeadlinePrefix);
    setText("heroName", `${cfg.recipientName}!`);
    setText("heroSubtitle", cfg.heroSubtitle);

    const badgeEl = document.getElementById("heroBadge");
    if (badgeEl) {
      if (cfg.birthdayBadge) {
        badgeEl.textContent = `✦ ${cfg.birthdayBadge} ✦`;
      } else {
        badgeEl.hidden = true;
      }
    }

    // Cake text
    setText("cakePrompt", cfg.cake.wishPrompt);
    setText("cakeCelebTitle", cfg.cake.celebrationTitle);
    setText("cakeCelebMsg", cfg.cake.celebrationMessage);
    setText("cakeFlavorLabel", cfg.cake.flavorLabel);

    // Letter text
    setText("letterKicker", cfg.letter.kicker);
    setText("letterHeading", cfg.letter.heading);
    setText("letterSubtext", cfg.letter.subtext);
    const letterBody = document.getElementById("letterBody");
    if (letterBody) {
      const frag = document.createDocumentFragment();
      const sal = document.createElement("p");
      sal.textContent = cfg.letter.salutation;
      frag.appendChild(sal);

      cfg.letter.paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        frag.appendChild(p);
      });

      const sig = document.createElement("div");
      sig.className = "letter-signature";
      sig.textContent = cfg.letter.signature;
      frag.appendChild(sig);

      letterBody.innerHTML = "";
      letterBody.appendChild(frag);
    }

    // Gift text
    setText("giftKicker", cfg.gift.kicker);
    setText("giftHeading", cfg.gift.heading);
    setText("giftSubtext", cfg.gift.subtext);
    setText("surpriseTitle", cfg.gift.surpriseTitle);
    setText("surpriseMessage", cfg.gift.surpriseMessage);
    setText("voucherTicket", cfg.gift.voucherText);

    // Finale & footer text
    setText("finaleHeading", cfg.finale.heading);
    setText("finaleBody", cfg.finale.body);
    setText("finaleClosing", cfg.finale.closingLine);
    setText("footerText", cfg.finale.footerText);

    // ------------------------------------------------------------------------
    // 2. THEME SWITCHER (Daydream <-> Starlight) & STARFIELD
    // ------------------------------------------------------------------------
    const themeBtn = document.getElementById("themeBtn");
    const themeIcon = document.getElementById("themeIcon");
    const themeLabel = document.getElementById("themeLabel");
    const themeColorMeta = document.getElementById("themeColorMeta");

    generateStarfield("starfield", 48);

    const applyTheme = (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      const isNight = theme === "starlight";
      if (themeBtn) themeBtn.setAttribute("aria-pressed", String(isNight));
      if (themeIcon) themeIcon.textContent = isNight ? "☀️" : "🌙";
      if (themeLabel) themeLabel.textContent = isNight ? "Daydream" : "Starlight";
      if (themeColorMeta) themeColorMeta.setAttribute("content", isNight ? "#16101e" : "#fff4f8");
      try {
        localStorage.setItem("sugarball_theme", theme);
      } catch (_) {}
    };

    try {
      const savedTheme = localStorage.getItem("sugarball_theme");
      if (savedTheme === "starlight" || savedTheme === "daydream") {
        applyTheme(savedTheme);
      }
    } catch (_) {}

    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "starlight" ? "daydream" : "starlight";
        applyTheme(next);
        announce(`Switched to ${next} theme.`);
      });
    }

    // ------------------------------------------------------------------------
    // 3. MUSIC BOX CONTROLS (Play/Pause + Mute + Blocked Fallback)
    // ------------------------------------------------------------------------
    if (trackTitle) trackTitle.textContent = audio.getCurrentTrackName();

    if (musicBtn) {
      musicBtn.addEventListener("click", async () => {
        if (audio.isPlaying) {
          audio.stop();
          syncMusicUI(false);
          announce("Music paused");
        } else {
          const ok = await startMusicVerified();
          announce(ok ? `Playing ${audio.getCurrentTrackName()}` : "Tap Play Music again to allow audio");
        }
      });
    }

    if (audioFallbackBtn) {
      audioFallbackBtn.addEventListener("click", async () => {
        const ok = await startMusicVerified();
        if (ok) announce(`Playing ${audio.getCurrentTrackName()}`);
      });
    }

    if (audioFallbackClose && audioFallbackBar) {
      audioFallbackClose.addEventListener("click", () => {
        audioFallbackBar.hidden = true;
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        const muted = audio.toggleMute();
        syncMuteUI(muted);
        announce(muted ? "Audio muted" : "Audio unmuted");
      });
    }

    if (trackSwitchBtn) {
      trackSwitchBtn.addEventListener("click", () => {
        const nextName = audio.switchTrack();
        if (trackTitle) trackTitle.textContent = nextName;
        announce(`Switched melody to ${nextName}`);
      });
    }

    // ------------------------------------------------------------------------
    // 4. INTERACTIVE BIRTHDAY CAKE
    // ------------------------------------------------------------------------
    const cakeInstance = new window.BirthdayCake({
      config: cfg,
      confetti,
      audio,
      announce,
      onFirstBlow: () => tutorial.dismissCakeCardOnInteraction(),
      onAllBlown: () => tutorial.completeStep("cake", "✨ YOU DID IT! Scroll down to relive your memories!"),
      onMicStateChange: (status) => tutorial.setMicStatus(status),
    });

    // ------------------------------------------------------------------------
    // 5. POLAROID SCRAPBOOK & SWIPEABLE LIGHTBOX GALLERY
    // ------------------------------------------------------------------------
    const polaroidGrid = document.getElementById("polaroidGrid");
    const modal = document.getElementById("memoryModal");
    const modalCard = document.getElementById("modalCard");
    const modalCloseBtn = document.getElementById("modalCloseBtn");
    const modalPrevBtn = document.getElementById("modalPrevBtn");
    const modalNextBtn = document.getElementById("modalNextBtn");
    const modalVisual = document.getElementById("modalVisual");
    const modalTag = document.getElementById("modalTag");
    const modalCounter = document.getElementById("modalCounter");
    const modalTitle = document.getElementById("modalTitle");
    const modalCaption = document.getElementById("modalCaption");
    const modalDesc = document.getElementById("modalDesc");
    const memories = Array.isArray(cfg.memories) ? cfg.memories : [];
    let currentMemoryIndex = 0;
    let lastFocusedCard = null;

    const tilts = [-2.4, 1.8, -1.6, 2.2];

    if (polaroidGrid && memories.length) {
      polaroidGrid.innerHTML = "";
      memories.forEach((mem, index) => {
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
            <span class="polaroid-tap-badge" aria-hidden="true">👆 Tap to view</span>
          </div>
          <h3 class="polaroid-title">${mem.title}</h3>
          <p class="polaroid-caption">${mem.caption}</p>
        `;

        card.addEventListener("click", () => {
          lastFocusedCard = card;
          openMemoryAt(index);
        });

        polaroidGrid.appendChild(card);
      });
    }

    function renderModalContent(index) {
      if (!memories.length) return;
      currentMemoryIndex = (index + memories.length) % memories.length;
      const mem = memories[currentMemoryIndex];

      if (modalVisual) {
        modalVisual.style.background = mem.gradient || "linear-gradient(135deg,#ffd8e8,#e7dcff)";
        modalVisual.innerHTML = mem.image
          ? `<img src="${mem.image}" alt="${mem.title}" />`
          : `<span aria-hidden="true">${mem.emoji || "✨"}</span>`;
      }
      if (modalTag) modalTag.textContent = mem.tag || "Memory";
      if (modalCounter) modalCounter.textContent = `${currentMemoryIndex + 1} of ${memories.length}`;
      if (modalTitle) modalTitle.textContent = mem.title;
      if (modalCaption) modalCaption.textContent = mem.caption;
      if (modalDesc) modalDesc.textContent = mem.description;
    }

    function openMemoryAt(index) {
      if (!modal || !memories.length) return;
      tutorial.completeStep("memories");
      renderModalContent(index);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeMemoryModal() {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedCard) lastFocusedCard.focus();
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeMemoryModal);
    if (modalPrevBtn) modalPrevBtn.addEventListener("click", () => renderModalContent(currentMemoryIndex - 1));
    if (modalNextBtn) modalNextBtn.addEventListener("click", () => renderModalContent(currentMemoryIndex + 1));

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeMemoryModal();
      });
    }

    // Touch swipe support inside Polaroid Lightbox
    let touchStartX = 0;
    if (modalCard) {
      modalCard.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
        },
        { passive: true }
      );
      modalCard.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 42) {
            renderModalContent(currentMemoryIndex + (dx < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", (e) => {
      if (!modal || modal.hidden) return;
      if (e.key === "Escape") closeMemoryModal();
      if (e.key === "ArrowLeft") renderModalContent(currentMemoryIndex - 1);
      if (e.key === "ArrowRight") renderModalContent(currentMemoryIndex + 1);
    });

    // ------------------------------------------------------------------------
    // 6. WAX-SEAL ENVELOPE LETTER
    // ------------------------------------------------------------------------
    const envelopeContainer = document.getElementById("envelopeContainer");
    const envelopeClosed = document.getElementById("envelopeClosed");
    const waxSealBtn = document.getElementById("waxSealBtn");
    const letterPaper = document.getElementById("letterPaper");
    const closeLetterBtn = document.getElementById("closeLetterBtn");

    if (waxSealBtn && envelopeContainer && envelopeClosed && letterPaper) {
      waxSealBtn.addEventListener("click", () => {
        envelopeContainer.classList.add("is-opening");
        waxSealBtn.setAttribute("aria-expanded", "true");
        tutorial.completeStep("letter", "Letter opened! Scroll down for the Wish Jar ✨");
        audio.playSparkleChime();

        const rect = waxSealBtn.getBoundingClientRect();
        confetti.burst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          count: 42,
          spread: 0.85,
        });

        setTimeout(() => {
          envelopeClosed.hidden = true;
          letterPaper.hidden = false;
          announce("Birthday letter opened.");
        }, 380);
      });
    }

    if (closeLetterBtn && envelopeContainer && envelopeClosed && letterPaper && waxSealBtn) {
      closeLetterBtn.addEventListener("click", () => {
        letterPaper.hidden = true;
        envelopeClosed.hidden = false;
        envelopeContainer.classList.remove("is-opening");
        waxSealBtn.setAttribute("aria-expanded", "false");
        waxSealBtn.focus();
      });
    }

    // ------------------------------------------------------------------------
    // 7. STARLIGHT WISH JAR
    // ------------------------------------------------------------------------
    const wishJarBtn = document.getElementById("wishJarBtn");
    const wishQuote = document.getElementById("wishQuote");
    const wishCounter = document.getElementById("wishCounter");
    let wishIndex = -1;
    const compliments = Array.isArray(cfg.compliments) && cfg.compliments.length
      ? cfg.compliments
      : ["You are wildly appreciated and deeply loved! 💗"];

    if (wishCounter) {
      wishCounter.textContent = `${compliments.length} notes inside`;
    }

    if (wishJarBtn && wishQuote) {
      wishJarBtn.addEventListener("click", () => {
        wishIndex = (wishIndex + 1) % compliments.length;
        wishQuote.classList.add("is-swapping");
        tutorial.completeStep("wishes", "Scroll down for your final birthday gift 🎁");
        audio.playSparkleChime();

        const rect = wishJarBtn.getBoundingClientRect();
        confetti.burst({
          x: rect.left + rect.width / 2,
          y: rect.top + 30,
          count: 24,
          spread: 0.65,
        });

        setTimeout(() => {
          wishQuote.textContent = `“${compliments[wishIndex]}”`;
          if (wishCounter) {
            wishCounter.textContent = `Note ${wishIndex + 1} of ${compliments.length}`;
          }
          wishQuote.classList.remove("is-swapping");
        }, 180);
      });
    }

    // ------------------------------------------------------------------------
    // 8. 3D GIFT BOX SURPRISE
    // ------------------------------------------------------------------------
    const giftBtn = document.getElementById("giftBtn");
    const surpriseCard = document.getElementById("surpriseCard");

    if (giftBtn && surpriseCard) {
      giftBtn.addEventListener("click", () => {
        const isOpen = giftBtn.classList.toggle("open");
        giftBtn.setAttribute("aria-expanded", String(isOpen));
        surpriseCard.hidden = !isOpen;

        if (isOpen) {
          giftBtn.setAttribute("aria-label", "Birthday gift opened");
          tutorial.completeStep("gift");
          audio.playCelebrationArpeggio();
          const rect = giftBtn.getBoundingClientRect();
          confetti.burst({
            x: rect.left + rect.width / 2,
            y: rect.top + 30,
            count: 90,
            spread: 1.1,
          });
          confetti.fireworks();
          announce("Birthday gift opened! Your wish and bestie voucher are revealed.");
        } else {
          giftBtn.setAttribute("aria-label", "Open your birthday gift");
        }
      });
    }

    // ------------------------------------------------------------------------
    // 9. CELEBRATE BUTTONS, SCROLL PROGRESS & REVEAL OBSERVER
    // ------------------------------------------------------------------------
    const sparkleBtn = document.getElementById("sparkleBtn");
    if (sparkleBtn) {
      sparkleBtn.addEventListener("click", () => {
        audio.playSparkleChime();
        confetti.rain(85);
      });
    }

    const finaleCelebrateBtn = document.getElementById("finaleCelebrateBtn");
    if (finaleCelebrateBtn) {
      finaleCelebrateBtn.addEventListener("click", () => {
        audio.playCelebrationArpeggio();
        confetti.fireworks();
        confetti.rain(70);
      });
    }

    // Secret Birthday Message Toggle
    const secretTriggerBtn = document.getElementById("secretTriggerBtn");
    const secretTriggerLabel = document.getElementById("secretTriggerLabel");
    const secretMessageCard = document.getElementById("secretMessageCard");
    if (secretTriggerBtn && secretMessageCard) {
      secretTriggerBtn.addEventListener("click", () => {
        const isOpen = secretMessageCard.hidden;
        secretMessageCard.hidden = !isOpen;
        secretTriggerBtn.setAttribute("aria-expanded", String(isOpen));
        if (secretTriggerLabel) {
          secretTriggerLabel.textContent = isOpen
            ? "Secret note unlocked ♡"
            : "A tiny secret waiting for you…";
        }
        if (isOpen) {
          audio.playSparkleChime();
          const rect = secretTriggerBtn.getBoundingClientRect();
          confetti.burst({ x: rect.left + rect.width / 2, y: rect.top, count: 28, spread: 0.7 });
          announce("Secret birthday message unlocked!");
        }
      });
    }

    // Replay Birthday Journey (safely resets interactive states without deleting content)
    const replayJourneyBtn = document.getElementById("replayJourneyBtn");
    if (replayJourneyBtn) {
      replayJourneyBtn.addEventListener("click", () => {
        cakeInstance.relightAll();

        if (letterPaper && envelopeClosed && envelopeContainer && waxSealBtn) {
          letterPaper.hidden = true;
          envelopeClosed.hidden = false;
          envelopeContainer.classList.remove("is-opening");
          waxSealBtn.setAttribute("aria-expanded", "false");
        }

        if (giftBtn && surpriseCard) {
          giftBtn.classList.remove("open");
          giftBtn.setAttribute("aria-expanded", "false");
          giftBtn.setAttribute("aria-label", "Open your birthday gift");
          surpriseCard.hidden = true;
        }

        wishIndex = -1;
        if (wishQuote) wishQuote.textContent = "Tap the glowing jar to pull your first birthday reminder ✨";
        if (wishCounter) wishCounter.textContent = `${compliments.length} notes inside`;

        if (secretMessageCard && secretTriggerBtn) {
          secretMessageCard.hidden = true;
          secretTriggerBtn.setAttribute("aria-expanded", "false");
          if (secretTriggerLabel) secretTriggerLabel.textContent = "A tiny secret waiting for you…";
        }

        tutorial.resetGuide();
        announce("Birthday journey reset! Starting from the beginning.");
      });
    }

    // Replay Guide / How to Explore buttons
    const guideReplayBtn = document.getElementById("guideReplayBtn");
    const finaleGuideBtn = document.getElementById("finaleGuideBtn");
    [guideReplayBtn, finaleGuideBtn].forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", () => tutorial.resetGuide());
      }
    });

    // Scroll progress bar
    const scrollProgress = document.getElementById("scrollProgress");
    const updateScrollProgress = () => {
      if (!scrollProgress) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    };
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    // IntersectionObserver scroll reveals
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".fade").forEach((el) => observer.observe(el));

    // Active Chapter Sync across Desktop Nav, Chapter Rail & Mobile Bottom Dock
    const chapterNavTargets = document.querySelectorAll("[data-section]");
    if (chapterNavTargets.length) {
      const sectionIds = ["home", "cake", "memories", "letter", "wishes", "surprise"];
      const chapterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              chapterNavTargets.forEach((el) => {
                el.classList.toggle("is-active", el.dataset.section === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px" }
      );
      sectionIds.forEach((id) => {
        const sec = document.getElementById(id);
        if (sec) chapterObserver.observe(sec);
      });
    }

    // Gentle welcome confetti on load (only for returning visitors; first-time visitors see it on Ready click)
    if (!tutorial.isWelcomePending()) {
      setTimeout(() => confetti.rain(36), 550);
    }

    // Safe PWA Service Worker registration (HTTP/HTTPS only)
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  });

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  function generateStarfield(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement("span");
      star.className = "star";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty("--dur", `${(2.2 + Math.random() * 3.4).toFixed(2)}s`);
      star.style.setProperty("--delay", `${(-Math.random() * 4).toFixed(2)}s`);
      frag.appendChild(star);
    }
    container.appendChild(frag);
  }
})();
