/**
 * Main Application Orchestrator
 * Composes ScreenNavigator, TutorialManager, Audio, Confetti, Cake, and Feature Screens.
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

    // Hydrate top-level copy from config.js
    document.title = cfg.pageTitle || `Happy Birthday, ${cfg.recipientName} 💗`;
    setText("heroEyebrow", cfg.eyebrowText);
    setText("heroName", `${cfg.recipientName}!`);
    if (cfg.cake) {
      setText("cakePrompt", cfg.cake.wishPrompt);
      setText("cakeCelebTitle", cfg.cake.celebrationTitle);
      setText("cakeCelebMsg", cfg.cake.celebrationMessage);
      setText("cakeFlavorLabel", cfg.cake.flavorLabel);
    }

    // Core engines
    const confetti = new window.ConfettiEngine("confettiCanvas");
    const audio = new window.BirthdayAudio("audioVizCanvas");

    // Music UI elements
    const musicBtn = document.getElementById("musicBtn");
    const musicLabel = document.getElementById("musicLabel");
    const muteBtn = document.getElementById("muteBtn");
    const muteIcon = document.getElementById("muteIcon");
    const trackTitle = document.getElementById("trackTitle");
    const trackSwitchBtn = document.getElementById("trackSwitchBtn");
    const audioFallbackBar = document.getElementById("audioFallbackBar");
    const audioFallbackBtn = document.getElementById("audioFallbackBtn");
    const audioFallbackClose = document.getElementById("audioFallbackClose");

    const syncMusicUI = (playing) => {
      if (musicBtn) musicBtn.setAttribute("aria-pressed", String(playing));
      if (musicLabel) musicLabel.textContent = playing ? "Pause" : "Music";
    };

    const syncMuteUI = (muted) => {
      if (muteBtn) muteBtn.setAttribute("aria-pressed", String(muted));
      if (muteIcon) muteIcon.textContent = muted ? "🔇" : "🔊";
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

    // Theme switcher (Daydream / Starlight) + Starfield
    const themeBtn = document.getElementById("themeBtn");
    const themeIcon = document.getElementById("themeIcon");
    const themeColorMeta = document.getElementById("themeColorMeta");
    generateStarfield("starfield", 42);

    const applyTheme = (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      const isNight = theme === "starlight";
      if (themeBtn) themeBtn.setAttribute("aria-pressed", String(isNight));
      if (themeIcon) themeIcon.textContent = isNight ? "☀️" : "🌙";
      if (themeColorMeta) themeColorMeta.setAttribute("content", isNight ? "#16101e" : "#fff4f8");
      try {
        localStorage.setItem("sugarball_theme", theme);
      } catch (_) {}
    };

    try {
      const savedTheme = localStorage.getItem("sugarball_theme");
      if (savedTheme === "starlight" || savedTheme === "daydream") applyTheme(savedTheme);
    } catch (_) {}

    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "starlight" ? "daydream" : "starlight";
        applyTheme(next);
        announce(`Switched to ${next} theme.`);
      });
    }

    // Screen Navigation + Tutorial Manager
    let tutorial = null;
    const navigatorCtrl = new window.ScreenNavigator({
      announce,
      onScreenChange: (screenId) => {
        if (tutorial) tutorial.setActiveScreen(screenId);
        if (screenId === "celebration") {
          confetti.fireworks();
        }
      },
    });

    tutorial = new window.TutorialManager({
      announce,
      onWelcomeReady: async () => {
        navigatorCtrl.goTo("cake", { direction: 1 });
        confetti.rain(48);
        await startMusicVerified();
      },
      onResetToWelcome: () => {
        navigatorCtrl.goTo("welcome", { direction: -1 });
      },
    });

    // Feature Controllers
    const cakeInstance = new window.BirthdayCake({
      config: cfg,
      confetti,
      audio,
      announce,
      onFirstBlow: () => tutorial.dismissCakeCardOnInteraction(),
      onAllBlown: () => tutorial.completeStep("cake"),
      onMicStateChange: (status) => tutorial.setMicStatus(status),
    });

    new window.MemoriesController({
      config: cfg,
      onMemoryOpen: () => tutorial.completeStep("memories"),
      onMomentExplore: () => tutorial.completeStep("moments"),
    });

    const letterCtrl = new window.LetterController({
      config: cfg,
      audio,
      confetti,
      announce,
      onOpen: () => tutorial.completeStep("letter"),
    });

    const wishJarCtrl = new window.WishJarController({
      config: cfg,
      audio,
      confetti,
      onPull: () => tutorial.completeStep("wishes"),
    });

    const giftCtrl = new window.GiftAndCelebrationController({
      config: cfg,
      audio,
      confetti,
      announce,
      onGiftOpen: () => tutorial.completeStep("gift"),
      onReplay: () => {
        cakeInstance.relightAll();
        letterCtrl.reset();
        wishJarCtrl.reset();
        giftCtrl.reset();
        tutorial.resetGuide();
        announce("Birthday experience restarted from the beginning!");
      },
    });

    // Guide Replay button in header
    const guideReplayBtn = document.getElementById("guideReplayBtn");
    if (guideReplayBtn) {
      guideReplayBtn.addEventListener("click", () => {
        tutorial.resetGuide();
      });
    }

    // Mount initial screen (Welcome for first-time visitor, saved/Cake for returning)
    const initialScreen = navigatorCtrl.resolveInitialScreen(tutorial.isWelcomeCompleted());
    navigatorCtrl.mount(initialScreen);
    tutorial.setActiveScreen(initialScreen);

    // Register Service Worker on HTTP/HTTPS
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  });

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === "string") el.textContent = value;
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
