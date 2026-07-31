/**
 * SOCHE AI Navigator 2026: Enterprise Decision Quest & Office Simulator
 * Modular Architecture Engine - 8 Fault-Tolerant Isolated Subsystems under window.SOCHE
 */

var SOCHE = window.SOCHE = window.SOCHE || {};

// =============================================================================
// MODULE 1: SOUND & AUDIO SYNTHESIZER
// =============================================================================
SOCHE.Audio = {
  ctx: null,

  getContext() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (e) {
      return null;
    }
  },

  play(type) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "click") {
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else if (type === "correct") {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === "wrong") {
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.setValueAtTime(174.61, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === "drink") {
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === "shred") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "alert_ready") {
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === "fanfare") {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          o.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
          g.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.1);
          o.start(ctx.currentTime + i * 0.1);
          o.stop(ctx.currentTime + i * 0.1 + 0.2);
        });
      }
    } catch (e) {
      // Audio fallback swallows exceptions gracefully
    }
  }
};

// =============================================================================
// MODULE 2: SCREEN & NAVIGATION MANAGER
// =============================================================================
SOCHE.Screens = {
  cheatSheetScreen: null,
  trackSelectionScreen: null,
  officeScreen: null,
  endScreen: null,
  playerStatsBar: null,
  btnReturnHomeHeader: null,

  init() {
    this.cheatSheetScreen = document.getElementById("screen-cheat-sheet");
    this.trackSelectionScreen = document.getElementById("screen-track-selection");
    this.officeScreen = document.getElementById("screen-office");
    this.endScreen = document.getElementById("screen-end");
    this.playerStatsBar = document.querySelector(".player-stats-bar");
    this.btnReturnHomeHeader = document.getElementById("btn-return-home");

    this.bindTabButtons();
    this.bindModalTriggers();
    this.parseURLParameters();
  },

  show(targetScreen) {
    if (!targetScreen) return;
    [this.cheatSheetScreen, this.trackSelectionScreen, this.officeScreen, this.endScreen].forEach(s => {
      if (s) {
        s.classList?.remove("active");
        s.style.display = "none";
      }
    });

    targetScreen.classList?.add("active");
    targetScreen.style.display = "flex";

    const isOffice = (targetScreen === this.officeScreen);
    if (this.playerStatsBar) this.playerStatsBar.style.display = isOffice ? "flex" : "none";
    if (this.btnReturnHomeHeader) this.btnReturnHomeHeader.style.display = isOffice ? "flex" : "none";

    // Dynamic Navigation state checks for returning to active game session
    const hasActiveGame = !!(SOCHE.Quest && SOCHE.Quest.state && SOCHE.Quest.state.currentTrack);
    const gameNavHeader = document.getElementById("cheat-header-game-nav");
    const btnSideGameText = document.querySelector("#btn-side-game span");

    if (gameNavHeader) {
      gameNavHeader.style.display = (hasActiveGame && targetScreen === this.cheatSheetScreen) ? "flex" : "none";
    }

    if (btnSideGameText) {
      btnSideGameText.textContent = hasActiveGame ? "Resume Active Game ➔" : "Play Game";
    }

    if (isOffice && SOCHE.Office && SOCHE.Office.engine) {
      SOCHE.Office.engine.resizeCanvas();
    }
  },

  switchCheatSheetTab(tabId) {
    document.querySelectorAll(".cheat-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabId);
    });
    document.querySelectorAll(".cheat-tab-content").forEach(content => {
      const active = (content.id === tabId);
      content.style.display = active ? "flex" : "none";
      content.classList.toggle("active", active);
    });
  },

  openCheatSheetView(tabId = "tab-cheat-sheet", playAudio = false) {
    if (playAudio) SOCHE.Audio.play("click");
    SOCHE.Office.resetInputKeys();
    this.show(this.cheatSheetScreen);
    this.switchCheatSheetTab(tabId);
  },

  bindTabButtons() {
    document.querySelectorAll(".cheat-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        SOCHE.Audio.play("click");
        const targetTab = btn.getAttribute("data-tab");
        if (targetTab) this.switchCheatSheetTab(targetTab);
      });
    });

    const triggerBtn = document.getElementById("btn-cheat-sheet-trigger");
    const heroBtn = document.getElementById("btn-hero-cheat-sheet");
    const sidebarCheatBtn = document.getElementById("btn-sidebar-cheat-sheet");
    const resumeGameBtnHeader = document.getElementById("btn-resume-active-game");

    if (triggerBtn) triggerBtn.addEventListener("click", () => this.openCheatSheetView("tab-cheat-sheet", true));
    if (heroBtn) heroBtn.addEventListener("click", () => this.openCheatSheetView("tab-cheat-sheet", true));
    if (sidebarCheatBtn) sidebarCheatBtn.addEventListener("click", () => this.openCheatSheetView("tab-cheat-sheet", true));

    if (resumeGameBtnHeader) {
      resumeGameBtnHeader.addEventListener("click", () => {
        SOCHE.Audio.play("click");
        if (SOCHE.Quest && SOCHE.Quest.state && SOCHE.Quest.state.currentTrack) {
          this.show(this.officeScreen);
        } else {
          this.show(this.trackSelectionScreen);
        }
      });
    }

    const handlePlayOrResumeGame = () => {
      SOCHE.Audio.play("click");
      if (SOCHE.Quest && SOCHE.Quest.state && SOCHE.Quest.state.currentTrack) {
        this.show(this.officeScreen);
      } else {
        this.show(this.trackSelectionScreen);
      }
    };

    const btnSideGame = document.getElementById("btn-side-game");
    const btnPlayGameLaunch = document.getElementById("btn-play-game-launch");
    if (btnSideGame) btnSideGame.addEventListener("click", handlePlayOrResumeGame);
    if (btnPlayGameLaunch) btnPlayGameLaunch.addEventListener("click", handlePlayOrResumeGame);

    const btnOpenFullHtml = document.getElementById("btn-open-full-html");
    if (btnOpenFullHtml) {
      btnOpenFullHtml.addEventListener("click", () => {
        SOCHE.Audio.play("click");
      });
    }

    const btnPrintableTrigger = document.getElementById("btn-printable-trigger");
    if (btnPrintableTrigger) {
      btnPrintableTrigger.addEventListener("click", () => {
        SOCHE.Audio.play("click");
      });
    }

    const btnOpenFullReport = document.getElementById("btn-open-full-report");
    if (btnOpenFullReport) {
      btnOpenFullReport.addEventListener("click", () => {
        SOCHE.Audio.play("click");
        window.open("Reference Document.pdf", "_blank");
      });
    }
  },

  bindModalTriggers() {
    // Intro Game Modal
    const introGameModal = document.getElementById("intro-game-modal");
    const btnGameIntroTrigger = document.getElementById("btn-game-intro-trigger");
    const btnHeroIntro = document.getElementById("btn-hero-intro");
    const btnSidebarFullIntro = document.getElementById("btn-sidebar-full-intro");
    const btnCloseIntro = document.getElementById("btn-close-intro");
    const btnStartFromIntro = document.getElementById("btn-start-from-intro");

    const openIntro = () => {
      SOCHE.Audio.play("click");
      SOCHE.Office.resetInputKeys();
      if (introGameModal) {
        introGameModal.style.display = "flex";
        introGameModal.classList.add("active");
      }
    };
    const closeIntro = () => {
      SOCHE.Audio.play("click");
      if (introGameModal) {
        introGameModal.style.display = "none";
        introGameModal.classList.remove("active");
      }
    };

    if (btnGameIntroTrigger) btnGameIntroTrigger.addEventListener("click", openIntro);
    if (btnHeroIntro) btnHeroIntro.addEventListener("click", openIntro);
    if (btnSidebarFullIntro) btnSidebarFullIntro.addEventListener("click", openIntro);
    if (btnCloseIntro) btnCloseIntro.addEventListener("click", closeIntro);
    if (btnStartFromIntro) btnStartFromIntro.addEventListener("click", closeIntro);
    if (introGameModal) {
      introGameModal.addEventListener("click", (e) => {
        if (e.target === introGameModal) closeIntro();
      });
    }

    // AI Prompt System Modal
    const aiPromptModal = document.getElementById("ai-prompt-modal");
    const btnClosePromptModal = document.getElementById("btn-close-prompt-modal");
    const btnClosePromptFooter = document.getElementById("btn-close-prompt-footer");
    const btnSidePromptButtons = document.querySelectorAll(".btn-side-prompt, #btn-side-prompt");
    const btnCopyPrompt = document.getElementById("btn-copy-prompt");
    const copilotPromptText = document.getElementById("copilot-prompt-text");
    const copyBtnText = document.getElementById("copy-btn-text");

    const openPromptModal = () => {
      SOCHE.Audio.play("click");
      if (aiPromptModal) {
        aiPromptModal.style.display = "flex";
        aiPromptModal.classList.add("active");
      }
    };
    const closePromptModal = () => {
      SOCHE.Audio.play("click");
      if (aiPromptModal) {
        aiPromptModal.style.display = "none";
        aiPromptModal.classList.remove("active");
      }
    };

    btnSidePromptButtons.forEach(btn => btn.addEventListener("click", (e) => { e.preventDefault(); openPromptModal(); }));
    if (btnClosePromptModal) btnClosePromptModal.addEventListener("click", closePromptModal);
    if (btnClosePromptFooter) btnClosePromptFooter.addEventListener("click", closePromptModal);
    if (aiPromptModal) {
      aiPromptModal.addEventListener("click", (e) => {
        if (e.target === aiPromptModal) closePromptModal();
      });
    }

    if (btnCopyPrompt && copilotPromptText) {
      btnCopyPrompt.addEventListener("click", () => {
        SOCHE.Audio.play("correct");
        const val = copilotPromptText.value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(() => this.showCopySuccess(btnCopyPrompt, copyBtnText)).catch(() => this.fallbackCopy(copilotPromptText, copyBtnText));
        } else {
          this.fallbackCopy(copilotPromptText, copyBtnText);
        }
      });
    }

    // Executive Report Reader Modal (Single Definite Handlers)
    const reportReaderModal = document.getElementById("report-reader-modal");
    const btnOpenFullReport = document.getElementById("btn-open-full-report");
    const btnSideReport = document.getElementById("btn-side-report");
    const btnCloseReportModal = document.getElementById("btn-close-report-modal");
    const btnCloseReportFooter = document.getElementById("btn-close-report-footer");

    const openReportModal = () => {
      SOCHE.Audio.play("click");
      if (reportReaderModal) {
        reportReaderModal.style.display = "flex";
        reportReaderModal.classList.add("active");
      }
    };
    const closeReportModal = () => {
      SOCHE.Audio.play("click");
      if (reportReaderModal) {
        reportReaderModal.style.display = "none";
        reportReaderModal.classList.remove("active");
      }
    };

    if (btnOpenFullReport) btnOpenFullReport.addEventListener("click", openReportModal);
    if (btnSideReport) btnSideReport.addEventListener("click", openReportModal);
    if (btnCloseReportModal) btnCloseReportModal.addEventListener("click", closeReportModal);
    if (btnCloseReportFooter) btnCloseReportFooter.addEventListener("click", closeReportModal);
    if (reportReaderModal) {
      reportReaderModal.addEventListener("click", (e) => {
        if (e.target === reportReaderModal) closeReportModal();
      });
    }
  },

  showCopySuccess(btn, textSpan) {
    if (textSpan) textSpan.textContent = "Copied!";
    if (btn) btn.classList.add("copied");
    setTimeout(() => {
      if (textSpan) textSpan.textContent = "Copy Prompt";
      if (btn) btn.classList.remove("copied");
    }, 2500);
  },

  fallbackCopy(textarea, textSpan) {
    try {
      textarea.select();
      textarea.setSelectionRange(0, 99999);
      document.execCommand("copy");
      this.showCopySuccess(null, textSpan);
    } catch (e) {
      if (textSpan) textSpan.textContent = "Manual copy needed";
    }
  },

  parseURLParameters() {
    const searchStr = (typeof window !== "undefined" && window.location) ? window.location.search : "";
    const params = new URLSearchParams(searchStr);
    const view = params.get("tab") || params.get("view");
    if (view === "prompt" || view === "chatbot" || view === "copilot") {
      this.openCheatSheetView("tab-chatbot-prompt");
    } else if (view === "game" || view === "play") {
      this.show(this.trackSelectionScreen);
    } else if (view === "full-report" || view === "executive-report") {
      this.openCheatSheetView("tab-cheat-sheet");
      const reportModal = document.getElementById("report-reader-modal");
      if (reportModal) {
        reportModal.style.display = "flex";
        reportModal.classList.add("active");
      }
    } else {
      this.openCheatSheetView("tab-cheat-sheet");
    }
  }
};

// =============================================================================
// MODULE 3: SAVE SYSTEM MANAGER
// =============================================================================
SOCHE.SaveManager = {
  storageKey: "soche_game_save_2026",

  save(gameState, officeEngine, silent = false) {
    if (!gameState || !gameState.currentTrack) return;
    const saveData = {
      savedAt: new Date().toISOString(),
      currentTrackId: gameState.currentTrack.id,
      level: gameState.level,
      xp: gameState.xp,
      health: gameState.health,
      maxHealth: gameState.maxHealth,
      earnedBadges: Array.from(gameState.earnedBadges || []),
      solvedScenarioIds: Array.from(gameState.solvedScenarioIds || []),
      avatarConfig: gameState.avatarConfig,
      currentScenarioIndex: gameState.currentScenarioIndex,
      isAlertActive: gameState.isAlertActive,
      alertCooldown: gameState.alertCooldown,
      avatarPos: officeEngine?.avatar ? { gx: (officeEngine.avatar.gridX ?? officeEngine.avatar.gx ?? 1), gy: (officeEngine.avatar.gridY ?? officeEngine.avatar.gy ?? 3) } : null
    };

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(saveData));
      this.checkSavedQuest();
      if (!silent) {
        const objText = document.getElementById("office-objective-text");
        if (objText) objText.textContent = "Progress Saved! Returning to Homescreen...";
      }
    } catch (e) {
      console.error("Save state failed:", e);
    }
  },

  checkSavedQuest() {
    const resumeCard = document.getElementById("resume-quest-card");
    const resumeDetails = document.getElementById("resume-quest-details");
    if (!resumeCard || !resumeDetails) return;

    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      resumeCard.style.display = "none";
      return;
    }

    try {
      const saveData = JSON.parse(raw);
      const tracks = (window.CAREER_TRACKS && Array.isArray(window.CAREER_TRACKS)) 
        ? window.CAREER_TRACKS 
        : (typeof CAREER_TRACKS !== "undefined" && Array.isArray(CAREER_TRACKS) ? CAREER_TRACKS : []);
      const track = tracks.find(t => t.id === saveData.currentTrackId);
      if (!track) {
        resumeCard.style.display = "none";
        return;
      }

      // Safe lookup resolving level title directly from track definition
      const levelInfo = track.levels ? track.levels.find(l => l.level === saveData.level) : null;
      const rankTitle = levelInfo ? levelInfo.title : "Intern";
      const dateStr = new Date(saveData.savedAt).toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

      resumeDetails.innerHTML = `<strong>Track:</strong> ${track.name} &bull; <strong>Rank:</strong> L${saveData.level} (${rankTitle}) &bull; <strong>XP:</strong> ${saveData.xp} &bull; <strong>Health:</strong> ${saveData.health}/${saveData.maxHealth} &bull; <small>Saved ${dateStr}</small>`;
      resumeCard.style.display = "flex";
    } catch (e) {
      resumeCard.style.display = "none";
    }
  },

  clear() {
    SOCHE.Audio.play("click");
    localStorage.removeItem(this.storageKey);
    this.checkSavedQuest();
  }
};

// =============================================================================
// MODULE 4: AVATAR CUSTOMIZATION & PREVIEW
// =============================================================================
SOCHE.Avatar = {
  isInitialSetup: true,

  init(gameState) {
    this.gameState = gameState;
    this.modal = document.getElementById("avatar-customization-modal");
    this.nameInput = document.getElementById("avatar-name-input");
    this.previewNameLabel = document.getElementById("avatar-preview-name-label");

    const btnClose = document.getElementById("btn-close-avatar-modal");
    const btnSave = document.getElementById("btn-save-avatar");

    if (btnClose) btnClose.addEventListener("click", () => this.close());
    if (this.nameInput) {
      this.nameInput.addEventListener("input", () => {
        this.gameState.avatarConfig.name = this.nameInput.value.trim() || "Player";
        this.updatePreview();
      });
    }

    // Style Swatches
    document.querySelectorAll(".avatar-style-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-type");
        const val = btn.getAttribute("data-value");
        document.querySelectorAll(`.avatar-style-btn[data-type="${type}"]`).forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        if (type === "hairStyle") this.gameState.avatarConfig.hairStyle = val;
        if (type === "clothingStyle") this.gameState.avatarConfig.clothingStyle = val;

        this.updatePreview();
        SOCHE.Office.setAvatarConfig(this.gameState.avatarConfig);
      });
    });

    // Color Swatches
    document.querySelectorAll(".avatar-color-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-type");
        const color = btn.getAttribute("data-color");
        document.querySelectorAll(`.avatar-color-btn[data-type="${type}"]`).forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        if (type === "hair") this.gameState.avatarConfig.hair = color;
        if (type === "suit") this.gameState.avatarConfig.suit = color;
        this.gameState.avatarConfig.skin = "#fcd34d";

        this.updatePreview();
        SOCHE.Office.setAvatarConfig(this.gameState.avatarConfig);
      });
    });

    if (btnSave) {
      btnSave.addEventListener("click", () => {
        SOCHE.Audio.play("click");
        const name = this.nameInput ? this.nameInput.value.trim() : "";
        this.gameState.avatarConfig.name = name || "Player";
        SOCHE.Office.setAvatarConfig(this.gameState.avatarConfig);
        this.close();

        if (this.isInitialSetup) {
          SOCHE.Quest.enterOfficeQuest();
        }
      });
    }
  },

  open(isInitial = true) {
    this.isInitialSetup = isInitial;
    SOCHE.Office.resetInputKeys();
    if (this.modal) {
      this.modal.style.display = "flex";
      this.modal.classList.add("active");
      this.updatePreview();
    }
  },

  close() {
    if (this.modal) {
      this.modal.style.display = "none";
      this.modal.classList.remove("active");
    }
  },

  updatePreview() {
    if (this.previewNameLabel && this.nameInput) {
      this.previewNameLabel.textContent = this.nameInput.value.trim() || "Player";
    }
    const EngineClass = window.OfficeEngine;
    if (EngineClass && typeof EngineClass.renderAvatarOnCanvas === "function") {
      EngineClass.renderAvatarOnCanvas("avatar-preview-canvas", this.gameState.avatarConfig);
    }
  }
};

// =============================================================================
// MODULE 5: QUEST CONTROLLER & GAME STATE
// =============================================================================
SOCHE.Quest = {
  state: {
    xp: 0,
    health: 4,
    maxHealth: 4,
    currentTrack: null,
    level: 1,
    currentScenarioIndex: 0,
    levelScenarios: [],
    solvedScenarioIds: new Set(),
    earnedBadges: new Set(),
    activeScenario: null,
    alertCooldown: 0,
    isAlertActive: true,
    cooldownIntervalId: null,
    avatarConfig: {
      name: "",
      skin: "#fcd34d",
      hair: "#331800",
      hairStyle: "short",
      suit: "#1e293b",
      clothingStyle: "suit"
    }
  },

  init() {
    this.tracksList = (window.CAREER_TRACKS && Array.isArray(window.CAREER_TRACKS)) 
      ? window.CAREER_TRACKS 
      : (typeof CAREER_TRACKS !== "undefined" && Array.isArray(CAREER_TRACKS) ? CAREER_TRACKS : []);
    this.scenariosList = (window.SCENARIOS && Array.isArray(window.SCENARIOS)) 
      ? window.SCENARIOS 
      : (typeof SCENARIOS !== "undefined" && Array.isArray(SCENARIOS) ? SCENARIOS : []);

    this.renderTracks();
    this.bindSaveButtons();
  },

  renderTracks() {
    const tracksGrid = document.getElementById("tracks-grid");
    if (!tracksGrid) return;

    if (typeof tracksGrid.innerHTML === "string") {
      tracksGrid.innerHTML = "";
    }

    this.tracksList.forEach(track => {
      const card = document.createElement("div");
      card.className = "track-card";
      card.innerHTML = `
        <div class="track-icon">${track.icon || '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 7H2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7z"></path><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>'}</div>
        <div class="track-name">${track.name}</div>
        <div class="track-desc">${track.description}</div>
        <div class="track-footer">
          <span class="track-levels-tag">5 Promotion Ranks (Intern ➔ CAIO)</span>
          <button class="btn-select-track">Start Quest ➔</button>
        </div>
      `;
      card.addEventListener("click", () => this.startTrack(track));
      if (typeof tracksGrid.appendChild === "function") {
        tracksGrid.appendChild(card);
      }
    });
  },

  startTrack(track) {
    SOCHE.Audio.play("click");
    this.state.currentTrack = track;
    SOCHE.Avatar.open(true);
  },

  enterOfficeQuest() {
    this.state.level = 1;
    this.state.health = this.state.maxHealth;
    this.state.xp = 0;
    this.state.solvedScenarioIds = new Set();
    this.state.earnedBadges.clear();

    SOCHE.Screens.show(SOCHE.Screens.officeScreen);
    SOCHE.Office.initEngine(this.state);

    this.loadLevelScenarios();
    this.updateUI();
    SOCHE.SaveManager.save(this.state, SOCHE.Office.engine, true);
  },

  loadLevelScenarios() {
    if (!this.state.currentTrack) return;
    const allTrackScenarios = this.scenariosList.filter(s => s.track === this.state.currentTrack.id);
    this.state.levelScenarios = allTrackScenarios.filter(s => s.level === this.state.level);
    
    if (!this.state.solvedScenarioIds) {
      this.state.solvedScenarioIds = new Set();
    }

    this.state.currentScenarioIndex = 0;
    let attempts = 0;
    while (attempts < this.state.levelScenarios.length && this.state.solvedScenarioIds.has(this.state.levelScenarios[this.state.currentScenarioIndex]?.id)) {
      this.state.currentScenarioIndex = (this.state.currentScenarioIndex + 1) % this.state.levelScenarios.length;
      attempts++;
    }

    if (this.state.cooldownIntervalId) {
      clearInterval(this.state.cooldownIntervalId);
      this.state.cooldownIntervalId = null;
    }

    this.state.isAlertActive = true;
    this.state.alertCooldown = 0;
    if (SOCHE.Office.engine) SOCHE.Office.engine.setAlert(true);
    this.updateObjectiveBanner();
  },

  getSolvedCountForCurrentLevel() {
    if (!this.state.levelScenarios || !this.state.solvedScenarioIds) return 0;
    return this.state.levelScenarios.filter(s => this.state.solvedScenarioIds.has(s.id)).length;
  },

  startWanderingCooldown(seconds = 45) {
    if (this.state.cooldownIntervalId) {
      clearInterval(this.state.cooldownIntervalId);
    }

    this.state.isAlertActive = false;
    this.state.alertCooldown = seconds;
    if (SOCHE.Office.engine) SOCHE.Office.engine.setAlert(false);

    this.updateObjectiveBanner();

    this.state.cooldownIntervalId = setInterval(() => {
      this.state.alertCooldown--;
      this.updateObjectiveBanner();
      if (this.state.alertCooldown <= 0) {
        clearInterval(this.state.cooldownIntervalId);
        this.state.cooldownIntervalId = null;
        this.state.isAlertActive = true;
        if (SOCHE.Office.engine) SOCHE.Office.engine.setAlert(true);
        SOCHE.Audio.play("alert_ready");
        this.updateObjectiveBanner();
      }
    }, 1000);
  },

  accelerateWanderingTime(secondsToReduce = 10) {
    if (!this.state.isAlertActive && this.state.alertCooldown > 0) {
      this.state.alertCooldown = Math.max(1, this.state.alertCooldown - secondsToReduce);
    }
  },

  updateObjectiveBanner() {
    const objText = document.getElementById("office-objective-text");
    const bannerContainer = document.getElementById("office-objective-banner");
    if (!objText) return;

    const solved = this.getSolvedCountForCurrentLevel();
    const total = this.state.levelScenarios.length || 3;

    if (this.state.isAlertActive) {
      objText.textContent = `DECISION ALERT READY! (${solved}/${total} Correct for Promotion) Walk avatar to Computer Terminal!`;
      if (bannerContainer) {
        bannerContainer.style.background = "rgba(220, 38, 38, 0.1)";
        bannerContainer.style.borderColor = "#dc2626";
      }
    } else {
      objText.textContent = `Workday in Progress (${solved}/${total} Correct)... Next Decision Alert in ${this.state.alertCooldown}s (Use Whiteboard or Wardrobe to speed up!)`;
      if (bannerContainer) {
        bannerContainer.style.background = "rgba(37, 99, 235, 0.08)";
        bannerContainer.style.borderColor = "#2563eb";
      }
    }
  },

  openTerminalModal() {
    if (!this.state.isAlertActive) {
      SOCHE.Audio.play("click");
      return;
    }

    SOCHE.Audio.play("click");
    SOCHE.Office.resetInputKeys();
    this.loadTerminalScenario();

    const computerTerminalModal = document.getElementById("computer-terminal-modal");
    if (computerTerminalModal) {
      computerTerminalModal.style.display = "flex";
      computerTerminalModal.classList.add("active");
    }
  },

  closeTerminalModal() {
    const computerTerminalModal = document.getElementById("computer-terminal-modal");
    if (computerTerminalModal) {
      computerTerminalModal.style.display = "none";
      computerTerminalModal.classList.remove("active");
    }
  },

  loadTerminalScenario() {
    if (!this.state.levelScenarios || this.state.levelScenarios.length === 0) return;

    if (this.state.solvedScenarioIds) {
      let attempts = 0;
      while (attempts < this.state.levelScenarios.length && this.state.solvedScenarioIds.has(this.state.levelScenarios[this.state.currentScenarioIndex]?.id)) {
        this.state.currentScenarioIndex = (this.state.currentScenarioIndex + 1) % this.state.levelScenarios.length;
        attempts++;
      }
    }

    const scenario = this.state.levelScenarios[this.state.currentScenarioIndex];
    if (!scenario) return;
    this.state.activeScenario = scenario;

    const currentTitle = this.state.currentTrack.levels.find(l => l.level === this.state.level)?.title || "Intern";
    const trackNameEl = document.getElementById("scenario-track-name");
    const progressEl = document.getElementById("scenario-progress");
    const titleEl = document.getElementById("scenario-title");
    const narrativeEl = document.getElementById("scenario-narrative");
    const dilemmaEl = document.getElementById("scenario-dilemma");
    const feedbackBanner = document.getElementById("feedback-banner");
    const choicesContainer = document.getElementById("choices-container");

    const solved = this.getSolvedCountForCurrentLevel();
    const total = this.state.levelScenarios.length || 3;

    if (trackNameEl) {
      trackNameEl.innerHTML = `<span class="track-indicator-icon">${this.state.currentTrack.icon || '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 7H2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7z"></path><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>'}</span> <span>${this.state.currentTrack.name}</span>`;
    }
    if (progressEl) {
      progressEl.textContent = `Question (${solved}/${total} Correct for Promotion) • Level ${this.state.level}: ${currentTitle}`;
    }
    if (titleEl) titleEl.textContent = scenario.title;
    if (narrativeEl) narrativeEl.textContent = scenario.narrative;
    if (dilemmaEl) dilemmaEl.textContent = scenario.dilemma;

    if (feedbackBanner) {
      feedbackBanner.style.display = "none";
      feedbackBanner.className = "feedback-banner";
    }

    if (choicesContainer) {
      choicesContainer.innerHTML = "";
      const shuffledChoices = [...scenario.choices];
      for (let i = shuffledChoices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledChoices[i], shuffledChoices[j]] = [shuffledChoices[j], shuffledChoices[i]];
      }

      shuffledChoices.forEach((choice, idx) => {
        const letter = String.fromCharCode(65 + idx);
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.innerHTML = `<span class="choice-letter">${letter}</span><span>${choice.text}</span>`;
        btn.addEventListener("click", () => this.handleChoiceSelect(choice));
        choicesContainer.appendChild(btn);
      });
    }

    const btnCloseTerminal = document.getElementById("btn-close-terminal");
    if (btnCloseTerminal) btnCloseTerminal.onclick = () => this.closeTerminalModal();
  },

  handleChoiceSelect(choice) {
    const choicesContainer = document.getElementById("choices-container");
    const feedbackBanner = document.getElementById("feedback-banner");
    if (choicesContainer) {
      choicesContainer.querySelectorAll(".choice-btn").forEach(b => b.style.pointerEvents = "none");
    }

    const activeScenario = this.state.activeScenario;

    if (choice.isCorrect) {
      SOCHE.Audio.play("correct");
      this.state.xp += 100;
      if (activeScenario && this.state.solvedScenarioIds) {
        this.state.solvedScenarioIds.add(activeScenario.id);
      }
      this.updateUI();

      const solved = this.getSolvedCountForCurrentLevel();
      const total = this.state.levelScenarios.length || 3;
      const isLevelComplete = (total > 0 && solved >= total);

      let btnText = `Close Terminal & Return to Office (${solved}/${total} Correct) ➔`;
      if (isLevelComplete) {
        if (this.state.level < 5) {
          btnText = `All ${total} Questions Correct! Earn Promotion ➔`;
        } else {
          btnText = `All ${total} Questions Correct! Complete Quest ➔`;
        }
      }

      if (feedbackBanner) {
        feedbackBanner.className = "feedback-banner correct";
        feedbackBanner.innerHTML = `
          <div class="feedback-header">Decision Approved (+100 XP)</div>
          <div class="feedback-text">${choice.feedback}</div>
          <div class="feedback-citation">Citation: ${choice.citation}</div>
          <button class="btn-next-scenario" id="btn-next-scenario">${btnText}</button>
        `;
        feedbackBanner.style.display = "block";
      }
    } else {
      SOCHE.Audio.play("wrong");
      this.state.health = Math.max(0, this.state.health - 1);
      this.updateUI();

      const solved = this.getSolvedCountForCurrentLevel();
      const total = this.state.levelScenarios.length || 3;

      if (feedbackBanner) {
        feedbackBanner.className = "feedback-banner incorrect";
        feedbackBanner.innerHTML = `
          <div class="feedback-header">Compliance Violation (-1 Health)</div>
          <div class="feedback-text">${choice.feedback}</div>
          <div class="feedback-citation">Citation: ${choice.citation}</div>
          <button class="btn-next-scenario" id="btn-next-scenario">Close Terminal & Return to Office (${solved}/${total} Correct - Retry Question Later) ➔</button>
        `;
        feedbackBanner.style.display = "block";
      }
    }

    const nextBtn = document.getElementById("btn-next-scenario");
    if (nextBtn) nextBtn.addEventListener("click", () => this.advanceScenario(), { once: true });
  },

  advanceScenario() {
    SOCHE.Audio.play("click");
    this.closeTerminalModal();

    if (this.state.health <= 0) {
      this.triggerGameOver(false);
      return;
    }

    const solved = this.getSolvedCountForCurrentLevel();
    const total = this.state.levelScenarios.length || 3;
    const isLevelComplete = (total > 0 && solved >= total);

    if (isLevelComplete) {
      if (SOCHE.Office.engine) SOCHE.Office.engine.setAlert(false);

      if (this.state.level < 5) {
        this.triggerPromotion();
      } else {
        const finalBadge = this.state.currentTrack.levels.find(l => l.level === 5)?.badge || "C-Suite Pioneer";
        this.state.earnedBadges.add(finalBadge);
        this.triggerGameOver(true);
      }
    } else {
      if (total > 0) {
        this.state.currentScenarioIndex = (this.state.currentScenarioIndex + 1) % total;
        let attempts = 0;
        while (attempts < total && this.state.solvedScenarioIds.has(this.state.levelScenarios[this.state.currentScenarioIndex]?.id)) {
          this.state.currentScenarioIndex = (this.state.currentScenarioIndex + 1) % total;
          attempts++;
        }
      }

      if (SOCHE.Office.engine) SOCHE.Office.engine.setAlert(false);
      this.startWanderingCooldown(45);
    }
  },

  triggerPromotion() {
    SOCHE.Audio.play("fanfare");
    const oldLevelInfo = this.state.currentTrack.levels.find(l => l.level === this.state.level);
    if (oldLevelInfo) this.state.earnedBadges.add(oldLevelInfo.badge);

    this.state.level++;
    const newLevelInfo = this.state.currentTrack.levels.find(l => l.level === this.state.level);

    const promoOldTitle = document.getElementById("promo-old-title");
    const promoNewTitle = document.getElementById("promo-new-title");
    const promoBadgeName = document.getElementById("promo-badge-name");
    const promoOfficeName = document.getElementById("promo-office-name");
    const promotionModal = document.getElementById("promotion-modal");
    const btnAcceptPromotion = document.getElementById("btn-accept-promotion");

    if (promoOldTitle && oldLevelInfo) promoOldTitle.textContent = oldLevelInfo.title;
    if (promoNewTitle && newLevelInfo) promoNewTitle.textContent = newLevelInfo.title;
    if (promoBadgeName && oldLevelInfo) promoBadgeName.textContent = oldLevelInfo.badge;

    const officeNames = [
      "Junior Cubicle",
      "Tech Innovation Pod",
      "Private Manager Suite",
      "VP Executive Suite",
      "Penthouse C-Suite HQ"
    ];
    if (promoOfficeName && newLevelInfo) promoOfficeName.textContent = officeNames[newLevelInfo.officeTier - 1] || "Executive Suite";

    this.updateUI();
    if (promotionModal) {
      promotionModal.style.display = "flex";
      promotionModal.classList.add("active");
    }

    if (btnAcceptPromotion) {
      btnAcceptPromotion.onclick = () => {
        SOCHE.Audio.play("click");
        if (promotionModal) {
          promotionModal.style.display = "none";
          promotionModal.classList.remove("active");
        }
        if (SOCHE.Office.engine) SOCHE.Office.engine.loadTier(this.state.level);
        this.loadLevelScenarios();
        SOCHE.SaveManager.save(this.state, SOCHE.Office.engine, true);
      };
    }
  },

  triggerGameOver(isVictory) {
    if (this.state.cooldownIntervalId) {
      clearInterval(this.state.cooldownIntervalId);
    }
    SOCHE.Screens.show(SOCHE.Screens.endScreen);

    const endTitle = document.getElementById("end-title");
    const endDesc = document.getElementById("end-desc");
    const badgesContainer = document.getElementById("badges-earned-container");
    const btnRestart = document.getElementById("btn-restart");

    if (badgesContainer) badgesContainer.innerHTML = "";

    if (isVictory) {
      SOCHE.Audio.play("fanfare");
      if (endTitle) endTitle.textContent = "CHIEF AI OFFICER CERTIFICATION ACHIEVED!";
      if (endDesc) endDesc.textContent = `Outstanding executive leadership! You completed all 5 difficulty levels in the ${this.state.currentTrack ? this.state.currentTrack.name : "Career"} quest, climbing from Intern to C-Suite Executive while enforcing SOCHE AI Resource Guide 2026 compliance.`;

      if (badgesContainer) {
        this.state.earnedBadges.forEach(badge => {
          const item = document.createElement("div");
          item.className = "badge-item";
          item.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>${badge}`;
          badgesContainer.appendChild(item);
        });
      }
    } else {
      SOCHE.Audio.play("wrong");
      if (endTitle) endTitle.textContent = "Quest Terminated";
      if (endDesc) endDesc.textContent = "You incurred multiple compliance violations during your decisions. Review the SOCHE AI Resource Guide citations and try again!";
    }

    if (btnRestart) {
      btnRestart.onclick = () => {
        SOCHE.Audio.play("click");
        SOCHE.Screens.show(SOCHE.Screens.trackSelectionScreen);
      };
    }
  },

  updateUI() {
    const playerXpDisplay = document.getElementById("player-xp");
    const playerJobTitleDisplay = document.getElementById("player-job-title");
    const officeTrackInfo = document.getElementById("office-track-info");
    const playerLevelDisplay = document.getElementById("player-level");
    const healthMeter = document.getElementById("health-meter");

    if (playerXpDisplay) playerXpDisplay.textContent = this.state.xp;

    if (this.state.currentTrack) {
      const currentLevelInfo = this.state.currentTrack.levels.find(l => l.level === this.state.level);
      if (playerJobTitleDisplay) playerJobTitleDisplay.textContent = currentLevelInfo ? currentLevelInfo.title : "Intern";
      if (officeTrackInfo) officeTrackInfo.textContent = `${this.state.currentTrack.name}`;
    } else {
      if (playerJobTitleDisplay) playerJobTitleDisplay.textContent = "Intern";
    }

    if (playerLevelDisplay) playerLevelDisplay.textContent = `${this.state.level} / 5`;

    if (healthMeter) {
      healthMeter.innerHTML = "";
      for (let i = 0; i < this.state.maxHealth; i++) {
        const heart = document.createElement("span");
        heart.className = `health-heart ${i < this.state.health ? "" : "lost"}`;
        heart.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="#dc2626" class="health-heart-svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
        if (typeof healthMeter.appendChild === "function") {
          healthMeter.appendChild(heart);
        }
      }
    }
  },

  bindSaveButtons() {
    const btnReturnHomeHeader = document.getElementById("btn-return-home");
    const btnReturnHomeSidebar = document.getElementById("btn-return-home-sidebar");
    const btnResumeQuest = document.getElementById("btn-resume-quest");
    const btnClearSave = document.getElementById("btn-clear-save");

    const returnHome = () => {
      SOCHE.Audio.play("click");
      SOCHE.SaveManager.save(this.state, SOCHE.Office.engine, false);
      if (this.state.cooldownIntervalId) {
        clearInterval(this.state.cooldownIntervalId);
        this.state.cooldownIntervalId = null;
      }
      if (SOCHE.Office.engine) {
        SOCHE.Office.engine.stop();
        SOCHE.Office.engine = null;
      }
      SOCHE.Screens.show(SOCHE.Screens.trackSelectionScreen);
      SOCHE.SaveManager.checkSavedQuest();
    };

    if (btnReturnHomeHeader) btnReturnHomeHeader.onclick = returnHome;
    if (btnReturnHomeSidebar) btnReturnHomeSidebar.onclick = returnHome;

    if (btnResumeQuest) {
      btnResumeQuest.onclick = () => {
        const raw = localStorage.getItem(SOCHE.SaveManager.storageKey);
        if (!raw) return;
        SOCHE.Audio.play("click");
        try {
          const saveData = JSON.parse(raw);
          const track = this.tracksList.find(t => t.id === saveData.currentTrackId);
          if (!track) return;

          this.state.currentTrack = track;
          this.state.level = saveData.level || 1;
          this.state.xp = saveData.xp || 0;
          this.state.health = saveData.health || this.state.maxHealth;
          this.state.maxHealth = saveData.maxHealth || 4;
          this.state.earnedBadges = new Set(saveData.earnedBadges || []);
          this.state.solvedScenarioIds = new Set(saveData.solvedScenarioIds || []);
          if (saveData.avatarConfig) this.state.avatarConfig = saveData.avatarConfig;

          SOCHE.Screens.show(SOCHE.Screens.officeScreen);
          SOCHE.Office.initEngine(this.state);

          if (SOCHE.Office.engine) {
            SOCHE.Office.engine.loadTier(this.state.level);
            SOCHE.Office.engine.setAvatarConfig(this.state.avatarConfig);
            if (saveData.avatarPos && SOCHE.Office.engine.avatar) {
              const gx = (typeof saveData.avatarPos.gx === "number" && !isNaN(saveData.avatarPos.gx)) ? saveData.avatarPos.gx : (saveData.avatarPos.gridX || 1);
              const gy = (typeof saveData.avatarPos.gy === "number" && !isNaN(saveData.avatarPos.gy)) ? saveData.avatarPos.gy : (saveData.avatarPos.gridY || 3);
              SOCHE.Office.engine.avatar.gridX = gx;
              SOCHE.Office.engine.avatar.gridY = gy;
              SOCHE.Office.engine.avatar.pixelX = gx * SOCHE.Office.engine.tileSize;
              SOCHE.Office.engine.avatar.pixelY = gy * SOCHE.Office.engine.tileSize;
              SOCHE.Office.engine.avatar.targetX = SOCHE.Office.engine.avatar.pixelX;
              SOCHE.Office.engine.avatar.targetY = SOCHE.Office.engine.avatar.pixelY;
            }
            SOCHE.Office.engine.resizeCanvas();
          }

          this.loadLevelScenarios();
          if (saveData.isAlertActive === false && saveData.alertCooldown > 0) {
            this.startWanderingCooldown(saveData.alertCooldown);
          }
          this.updateUI();
        } catch (e) {
          console.error("Resume error:", e);
        }
      };
    }

    if (btnClearSave) btnClearSave.onclick = () => SOCHE.SaveManager.clear();

    window.addEventListener("beforeunload", () => {
      if (this.state.currentTrack) {
        SOCHE.SaveManager.save(this.state, SOCHE.Office.engine, true);
      }
    });
  }
};

// =============================================================================
// MODULE 6: OFFICE SIMULATION ADAPTER
// =============================================================================
SOCHE.Office = {
  engine: null,

  initEngine(gameState) {
    const EngineClass = window.OfficeEngine;
    if (!EngineClass) return;

    if (!this.engine) {
      this.engine = new EngineClass("office-canvas", {
        onStationInteract: (station) => this.handleStationInteract(station, gameState),
        onStatusMessage: (msg) => {
          if (!gameState.isAlertActive) return;
          const objText = document.getElementById("office-objective-text");
          if (objText) objText.textContent = msg;
        }
      });
    } else {
      this.engine.loadTier(gameState.level);
      this.engine.resizeCanvas();
    }

    if (this.engine) {
      this.engine.setAvatarConfig(gameState.avatarConfig);
      this.engine.resizeCanvas();
    }

    this.bindDpad();
  },

  setAvatarConfig(config) {
    if (this.engine) this.engine.setAvatarConfig(config);
  },

  resetInputKeys() {
    if (this.engine) this.engine.resetInputKeys();
  },

  handleStationInteract(station, gameState) {
    if (!station) return;
    if (station.id === "computer") {
      SOCHE.Quest.openTerminalModal();
    } else if (station.id === "closet") {
      SOCHE.Avatar.open(false);
    } else if (station.id === "whiteboard") {
      SOCHE.MiniGames.openWhiteboardModal();
      SOCHE.Quest.accelerateWanderingTime(10);
    } else if (station.id === "water_cooler" || station.id === "fridge") {
      SOCHE.Audio.play("drink");
      if (gameState.health < gameState.maxHealth) {
        gameState.health = Math.min(gameState.maxHealth, gameState.health + 1);
        SOCHE.Quest.updateUI();
      } else {
        const objText = document.getElementById("office-objective-text");
        if (objText) objText.textContent = "You are fully refreshed at maximum health!";
      }
      SOCHE.Quest.accelerateWanderingTime(10);
    } else if (station.id === "filing_shredder") {
      SOCHE.Audio.play("shred");
      SOCHE.Quest.accelerateWanderingTime(10);
    } else if (station.id === "golf_putter") {
      SOCHE.MiniGames.openPuttingModal();
      SOCHE.Quest.accelerateWanderingTime(15);
    }
  },

  bindDpad() {
    const bindBtn = (id, keyName) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const start = (e) => {
        e.preventDefault();
        if (this.engine) this.engine.keys[keyName] = true;
      };
      const stop = (e) => {
        e.preventDefault();
        if (this.engine) this.engine.keys[keyName] = false;
      };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", stop);
      btn.addEventListener("pointerleave", stop);
      btn.addEventListener("touchstart", start, { passive: false });
      btn.addEventListener("touchend", stop, { passive: false });
    };

    bindBtn("dpad-up", "arrowup");
    bindBtn("dpad-down", "arrowdown");
    bindBtn("dpad-left", "arrowleft");
    bindBtn("dpad-right", "arrowright");

    const interactBtn = document.getElementById("dpad-interact");
    if (interactBtn) {
      interactBtn.onclick = () => this.engine?.interactWithNearbyStation();
    }
  }
};

// =============================================================================
// MODULE 7: MINI-GAME CONTROLLERS (PUTTING & WHITEBOARD)
// =============================================================================
SOCHE.MiniGames = {
  // Putting Mini-Game State
  puttingState: "AIMING",
  puttingAngle: 0,
  puttingAngleDir: 1,
  puttingPower: 0,
  puttingPowerDir: 1,
  puttAnimFrame: null,
  ballPos: { x: 80, y: 160 },
  ballVel: { x: 0, y: 0 },
  holePos: { x: 500, y: 160, radius: 16 },
  puttingActive: false,

  init() {
    this.initWhiteboard();
    this.initPutting();
  },

  // Whiteboard Implementation
  initWhiteboard() {
    const canvas = document.getElementById("whiteboard-canvas");
    const btnClear = document.getElementById("btn-wb-clear");
    const btnClose = document.getElementById("btn-close-whiteboard");

    if (btnClose) btnClose.onclick = () => this.closeWhiteboardModal();
    if (!canvas || typeof canvas.getContext !== "function") return;

    const ctx = canvas.getContext("2d");
    let isDrawing = false;
    let wbColor = "#2563eb";
    let wbLineWidth = 4;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    canvas.addEventListener("mousedown", (e) => {
      isDrawing = true;
      const rect = canvas.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    });

    canvas.addEventListener("mousemove", (e) => {
      if (!isDrawing) return;
      const rect = canvas.getBoundingClientRect();
      ctx.strokeStyle = wbColor;
      ctx.lineWidth = wbLineWidth;
      ctx.lineCap = "round";
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.stroke();
    });

    window.addEventListener("mouseup", () => { isDrawing = false; });

    document.querySelectorAll(".wb-color-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".wb-color-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        wbColor = btn.getAttribute("data-color");
      });
    });

    document.getElementById("wb-line-width")?.addEventListener("input", (e) => {
      wbLineWidth = e.target.value;
    });

    if (btnClear) {
      btnClear.onclick = () => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };
    }
  },

  openWhiteboardModal() {
    SOCHE.Audio.play("click");
    SOCHE.Office.resetInputKeys();
    const modal = document.getElementById("whiteboard-modal");
    if (modal) {
      modal.style.display = "flex";
      modal.classList.add("active");
    }
  },

  closeWhiteboardModal() {
    const modal = document.getElementById("whiteboard-modal");
    if (modal) {
      modal.style.display = "none";
      modal.classList.remove("active");
    }
  },

  // Putting Green Implementation
  initPutting() {
    const btnClose = document.getElementById("btn-close-putting");
    const btnPuttAction = document.getElementById("btn-putt-action");

    if (btnClose) btnClose.onclick = () => this.closePuttingModal();
    if (btnPuttAction) {
      btnPuttAction.onclick = () => {
        SOCHE.Audio.play("click");
        if (this.puttingState === "AIMING") {
          this.puttingState = "POWERING";
          btnPuttAction.textContent = "Swing & Putt!";
        } else if (this.puttingState === "POWERING") {
          this.puttingState = "ROLLING";
          btnPuttAction.textContent = "Ball Rolling...";
          const rad = (this.puttingAngle * Math.PI) / 180;
          const force = (this.puttingPower / 100) * 22 + 2;
          this.ballVel.x = Math.cos(rad) * force;
          this.ballVel.y = Math.sin(rad) * force;
        } else if (this.puttingState === "DONE") {
          this.resetPuttingGame();
        }
      };
    }
  },

  openPuttingModal() {
    SOCHE.Audio.play("click");
    SOCHE.Office.resetInputKeys();
    this.puttingActive = true;

    const modal = document.getElementById("putting-modal");
    if (modal) {
      modal.style.display = "flex";
      modal.classList.add("active");
      this.resetPuttingGame();
      this.startPuttingLoop();
    }
  },

  closePuttingModal() {
    this.puttingActive = false;
    if (this.puttAnimFrame) cancelAnimationFrame(this.puttAnimFrame);

    const modal = document.getElementById("putting-modal");
    if (modal) {
      modal.style.display = "none";
      modal.classList.remove("active");
    }
  },

  resetPuttingGame() {
    this.puttingState = "AIMING";
    this.puttingAngle = 0;
    this.puttingAngleDir = 0.6;
    this.puttingPower = 0;
    this.puttingPowerDir = 1.2;
    this.ballPos = { x: 80, y: 160 };
    this.ballVel = { x: 0, y: 0 };

    const powerFill = document.getElementById("putting-power-fill");
    const btnPuttAction = document.getElementById("btn-putt-action");
    const feedback = document.getElementById("putting-feedback");

    if (powerFill) powerFill.style.width = "0%";
    if (btnPuttAction) btnPuttAction.textContent = "Set Aim Angle!";
    if (feedback) {
      feedback.style.display = "none";
      feedback.className = "putting-feedback";
    }
  },

  startPuttingLoop() {
    const canvas = document.getElementById("putting-canvas");
    const powerFill = document.getElementById("putting-power-fill");
    const btnPuttAction = document.getElementById("btn-putt-action");
    const feedback = document.getElementById("putting-feedback");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loop = () => {
      if (!this.puttingActive) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Green Turf & Borders
      ctx.fillStyle = "#059669";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#047857";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

      // Hole & Flag
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(this.holePos.x, this.holePos.y, this.holePos.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.holePos.x, this.holePos.y);
      ctx.lineTo(this.holePos.x, this.holePos.y - 35);
      ctx.stroke();

      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(this.holePos.x, this.holePos.y - 35);
      ctx.lineTo(this.holePos.x + 18, this.holePos.y - 25);
      ctx.lineTo(this.holePos.x, this.holePos.y - 15);
      ctx.fill();

      // State Updates
      if (this.puttingState === "AIMING") {
        this.puttingAngle += this.puttingAngleDir;
        if (this.puttingAngle > 35 || this.puttingAngle < -35) this.puttingAngleDir *= -1;

        const rad = (this.puttingAngle * Math.PI) / 180;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(this.ballPos.x, this.ballPos.y);
        ctx.lineTo(this.ballPos.x + Math.cos(rad) * 160, this.ballPos.y + Math.sin(rad) * 160);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (this.puttingState === "POWERING") {
        this.puttingPower += this.puttingPowerDir;
        if (this.puttingPower >= 100 || this.puttingPower <= 0) this.puttingPowerDir *= -1;
        if (powerFill) powerFill.style.width = `${this.puttingPower}%`;

        const rad = (this.puttingAngle * Math.PI) / 180;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.ballPos.x, this.ballPos.y);
        ctx.lineTo(this.ballPos.x + Math.cos(rad) * 120, this.ballPos.y + Math.sin(rad) * 120);
        ctx.stroke();
      } else if (this.puttingState === "ROLLING") {
        this.ballPos.x += this.ballVel.x;
        this.ballPos.y += this.ballVel.y;
        this.ballVel.x *= 0.968;
        this.ballVel.y *= 0.968;

        const ballRadius = 6;
        if (this.ballPos.x < ballRadius) {
          this.ballPos.x = ballRadius;
          this.ballVel.x = -this.ballVel.x * 0.75;
          SOCHE.Audio.play("click");
        } else if (this.ballPos.x > canvas.width - ballRadius) {
          this.ballPos.x = canvas.width - ballRadius;
          this.ballVel.x = -this.ballVel.x * 0.75;
          SOCHE.Audio.play("click");
        }

        if (this.ballPos.y < ballRadius) {
          this.ballPos.y = ballRadius;
          this.ballVel.y = -this.ballVel.y * 0.75;
          SOCHE.Audio.play("click");
        } else if (this.ballPos.y > canvas.height - ballRadius) {
          this.ballPos.y = canvas.height - ballRadius;
          this.ballVel.y = -this.ballVel.y * 0.75;
          SOCHE.Audio.play("click");
        }

        const currentSpeed = Math.sqrt(this.ballVel.x * this.ballVel.x + this.ballVel.y * this.ballVel.y);
        const distToHole = Math.sqrt(Math.pow(this.ballPos.x - this.holePos.x, 2) + Math.pow(this.ballPos.y - this.holePos.y, 2));

        if (distToHole < this.holePos.radius && currentSpeed < 8) {
          this.puttingState = "DONE";
          SOCHE.Audio.play("fanfare");
          SOCHE.Quest.state.xp += 50;
          if (SOCHE.Quest.state.health < SOCHE.Quest.state.maxHealth) SOCHE.Quest.state.health++;
          SOCHE.Quest.updateUI();

          if (feedback) {
            feedback.textContent = "HOLE IN ONE! Fantastic Putt! (+50 XP & +1 Health)";
            feedback.className = "putting-feedback success";
            feedback.style.display = "block";
          }
          if (btnPuttAction) btnPuttAction.textContent = "Play Again!";
        } else if (currentSpeed < 0.1) {
          this.puttingState = "DONE";
          SOCHE.Audio.play("wrong");

          if (feedback) {
            feedback.textContent = "Missed the putt! Adjust your aim and power!";
            feedback.className = "putting-feedback miss";
            feedback.style.display = "block";
          }
          if (btnPuttAction) btnPuttAction.textContent = "Try Again!";
        }
      }

      // Golf Ball
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(this.ballPos.x, this.ballPos.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.stroke();

      this.puttAnimFrame = requestAnimationFrame(loop);
    };

    this.puttAnimFrame = requestAnimationFrame(loop);
  }
};

// =============================================================================
// MODULE 8: DEV TOOLS BAR
// =============================================================================
SOCHE.DevTools = {
  init() {
    const btnSkip = document.getElementById("btn-dev-level-skip");
    if (btnSkip) {
      btnSkip.onclick = () => {
        const nextLevel = (SOCHE.Quest.state.level % 5) + 1;
        this.jumpToLevel(nextLevel);
      };
    }

    document.querySelectorAll(".btn-dev-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        const lvl = parseInt(btn.getAttribute("data-level"), 10);
        if (lvl) this.jumpToLevel(lvl);
      });
    });
  },

  jumpToLevel(targetLevel) {
    SOCHE.Audio.play("click");
    if (!SOCHE.Quest.state.currentTrack && SOCHE.Quest.tracksList.length > 0) {
      SOCHE.Quest.state.currentTrack = SOCHE.Quest.tracksList[0];
    }

    if (SOCHE.Screens.officeScreen && !SOCHE.Screens.officeScreen.classList.contains("active")) {
      SOCHE.Screens.show(SOCHE.Screens.officeScreen);
    }

    SOCHE.Quest.state.level = Math.max(1, Math.min(5, targetLevel));

    SOCHE.Office.initEngine(SOCHE.Quest.state);

    if (SOCHE.Office.engine) {
      SOCHE.Office.engine.loadTier(SOCHE.Quest.state.level);
      SOCHE.Office.engine.setAvatarConfig(SOCHE.Quest.state.avatarConfig);
      SOCHE.Office.engine.resizeCanvas();
    }

    SOCHE.Quest.loadLevelScenarios();
    SOCHE.Quest.updateUI();
  }
};

// =============================================================================
// MODULE 9: DYNAMIC PIXEL SCREEN RESPONSIVENESS ENGINE
// =============================================================================
SOCHE.Responsive = {
  currentWidthPx: 0,
  currentHeightPx: 0,
  resizeDebounceTimer: null,

  init() {
    this.updateScreenDimensions();

    window.addEventListener("resize", () => {
      clearTimeout(this.resizeDebounceTimer);
      this.resizeDebounceTimer = setTimeout(() => {
        this.updateScreenDimensions();
      }, 40);
    });

    window.addEventListener("orientationchange", () => {
      setTimeout(() => this.updateScreenDimensions(), 100);
    });
  },

  updateScreenDimensions() {
    const width = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
    const height = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;

    this.currentWidthPx = width;
    this.currentHeightPx = height;

    const root = document.documentElement;
    root.style.setProperty("--px-width", `${width}px`);
    root.style.setProperty("--px-height", `${height}px`);
    root.style.setProperty("--vw-num", width);
    root.style.setProperty("--vh-num", height);

    // Dynamic scale factor based on standard 1440x900 viewport
    const scaleFactor = Math.min(Math.max(width / 1440, 0.75), 1.25);
    root.style.setProperty("--dynamic-scale-factor", scaleFactor.toFixed(3));

    const body = document.body;

    // Assign pixel width category classes
    body.classList.toggle("px-width-xl", width >= 1400);
    body.classList.toggle("px-width-lg", width >= 1100 && width < 1400);
    body.classList.toggle("px-width-md", width >= 850 && width < 1100);
    body.classList.toggle("px-width-sm", width >= 600 && width < 850);
    body.classList.toggle("px-width-xs", width < 600);

    // Assign pixel height category classes
    body.classList.toggle("px-height-tall", height >= 850);
    body.classList.toggle("px-height-normal", height >= 650 && height < 850);
    body.classList.toggle("px-height-short", height < 650);

    // Header dynamic compact mode based on measured pixel width
    const headerBar = document.querySelector(".header-bar");
    const brandSubtitle = document.querySelector(".brand-subtitle");

    if (headerBar) {
      headerBar.classList.toggle("compact-header", width < 1050);
      headerBar.classList.toggle("ultra-compact-header", width < 720);
    }

    if (brandSubtitle) {
      brandSubtitle.style.display = (width < 880) ? "none" : "block";
    }

    // Dynamic pixel button label states for header in-game stats bar
    this.adjustInGameHeaderStats(width, height);

    // Re-trigger canvas resize if office screen is active
    if (SOCHE.Office && SOCHE.Office.engine && SOCHE.Screens && SOCHE.Screens.officeScreen && SOCHE.Screens.officeScreen.classList.contains("active")) {
      SOCHE.Office.engine.resizeCanvas();
    }
  },

  adjustInGameHeaderStats(width, height) {
    const playerStatsBar = document.querySelector(".player-stats-bar");
    if (!playerStatsBar) return;

    // Adjust job title badge visibility on small screens
    const jobBadge = playerStatsBar.querySelector(".job-badge");
    if (jobBadge) {
      jobBadge.style.display = (width < 640) ? "none" : "flex";
    }

    // Toggle button label visibility based on exact pixel thresholds
    const useShortLabels = (width < 1180 && width >= 820);
    const useIconOnly = (width < 820);

    playerStatsBar.querySelectorAll(".btn-label").forEach(el => {
      el.style.display = (useIconOnly || useShortLabels) ? "none" : "inline";
    });

    playerStatsBar.querySelectorAll(".btn-label-short").forEach(el => {
      el.style.display = (useShortLabels && !useIconOnly) ? "inline" : "none";
    });
  }
};

// =============================================================================
// APPLICATION INITIALIZATION LOOP (ISOLATED FAULT BOUNDARIES)
// =============================================================================
document.addEventListener("DOMContentLoaded", () => {
  const initSafe = (name, fn) => {
    try {
      fn();
    } catch (e) {
      console.error(`[SOCHE MODULE ERROR] ${name} failed to initialize:`, e);
    }
  };

  initSafe("Screens", () => SOCHE.Screens.init());
  initSafe("Quest", () => SOCHE.Quest.init());
  initSafe("Avatar", () => SOCHE.Avatar.init(SOCHE.Quest.state));
  initSafe("SaveManager", () => SOCHE.SaveManager.checkSavedQuest());
  initSafe("MiniGames", () => SOCHE.MiniGames.init());
  initSafe("DevTools", () => SOCHE.DevTools.init());
  initSafe("Responsive", () => SOCHE.Responsive.init());

  SOCHE.Quest.updateUI();
});

