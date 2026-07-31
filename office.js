/**
 * SOCHE AI Navigator 2026: Enterprise Decision Quest
 * 5-Tier Light Aesthetic Office Engine - A* Pathfinding & Custom Animations
 */

class OfficeEngine {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    this.onStationInteract = options.onStationInteract || (() => {});
    this.onStatusMessage = options.onStatusMessage || (() => {});

    this.tileSize = 48;
    this.currentTier = 1;
    this.hasActiveAlert = true;

    // Custom Avatar Configuration
    this.avatarConfig = {
      name: "Player",
      skin: "#fcd34d", // Always yellow skin
      gender: "man",
      hair: "#331800",
      hairStyle: "short",
      suit: "#1e293b",
      clothingStyle: "suit"
    };

    // Avatar State
    this.avatar = {
      gridX: 2,
      gridY: 4,
      pixelX: 2 * 48,
      pixelY: 4 * 48,
      targetX: 2 * 48,
      targetY: 4 * 48,
      speed: 4,
      direction: "down",
      isWalking: false,
      stepFrame: 0,
      path: []
    };

    // Particle Systems & Interaction Timers
    this.shredderParticles = [];
    this.waterParticles = [];
    this.whiteboardParticles = [];
    this.fridgeAnimTimer = 0;
    this.activeFridgePos = null;

    this.coworkers = [];
    this.keys = {};
    this.setupInput();

    this.animFrameId = null;

    // Load Room Layout
    this.loadTier(1);

    window.addEventListener("resize", () => this.resizeCanvas());

    this.start();
  }

  setAvatarConfig(config = {}) {
    this.avatarConfig = {
      name: config.name || "Player",
      skin: "#fcd34d", // All skin tones are yellow!
      hair: config.hair || "#331800",
      hairStyle: config.hairStyle || "short",
      suit: config.suit || "#1e293b",
      clothingStyle: config.clothingStyle || "suit"
    };
  }

  static renderAvatarOnCanvas(canvasId, config = {}) {
    const cvs = document.getElementById(canvasId);
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const w = cvs.width;
    const h = cvs.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);

    // Canvas background disc
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(cx, cy, w / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2;
    ctx.stroke();

    const skinColor = "#fcd34d"; // Yellow skin tone
    const hairColor = config.hair || "#331800";
    const hairStyle = config.hairStyle || "short";
    const suitColor = config.suit || "#1e293b";
    const clothingStyle = config.clothingStyle || "suit";

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back hair for long hair style (Smooth rounded cape behind shoulders)
    if (hairStyle === "long") {
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 22, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body / Outfit
    ctx.fillStyle = suitColor;
    if (clothingStyle === "dress") {
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 38);
      ctx.lineTo(cx - 14, cy + 8);
      ctx.lineTo(cx + 14, cy + 8);
      ctx.lineTo(cx + 22, cy + 38);
      ctx.closePath();
      ctx.fill();

      // Neckline Accent
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 9, 0, Math.PI);
      ctx.fill();
    } else if (clothingStyle === "casual") {
      // Sweater
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 26, 0, Math.PI * 2);
      ctx.fill();
      // Ribbed Collar
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 10, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (clothingStyle === "vest") {
      // White Shirt Underneath
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 26, 0, Math.PI * 2);
      ctx.fill();
      // Vest overlay
      ctx.fillStyle = suitColor;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 38);
      ctx.lineTo(cx - 12, cy + 8);
      ctx.lineTo(cx - 4, cy + 26);
      ctx.lineTo(cx + 4, cy + 26);
      ctx.lineTo(cx + 12, cy + 8);
      ctx.lineTo(cx + 24, cy + 38);
      ctx.closePath();
      ctx.fill();
      // Tie
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(cx - 3, cy + 6, 6, 16);
    } else if (clothingStyle === "hoodie") {
      // Hoodie Body & Hood Rim
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 12, 0.3, Math.PI - 0.3);
      ctx.stroke();

      // White Hoodie Drawstrings
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + 14); ctx.lineTo(cx - 5, cy + 26);
      ctx.moveTo(cx + 5, cy + 14); ctx.lineTo(cx + 5, cy + 26);
      ctx.stroke();

      // Drawstring Metal Tips / Aglets
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(cx - 6, cy + 25, 2, 3);
      ctx.fillRect(cx + 4, cy + 25, 2, 3);
    } else {
      // Executive Suit (default)
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 26, 0, Math.PI * 2);
      ctx.fill();
      // Shirt & Tie
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 2, 16, 12);
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(cx - 4, cy + 6, 8, 18);
    }

    // Head (Skin Yellow)
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Clear, Sharp Eyes (Eye Center Y = cy - 8, Eye Top = cy - 11.5)
    // Eye White Outer
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 8, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy - 8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Dark Iris / Pupil
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 8, 2, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy - 8, 2, 0, Math.PI * 2);
    ctx.fill();

    // Friendly Smile
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Front Hair Layer (Stylish, curved styles sitting well above eyes)
    ctx.fillStyle = hairColor;
    if (hairStyle === "bob") {
      // High Chic Top Bun / Updo
      ctx.beginPath();
      ctx.arc(cx, cy - 31, 9, 0, Math.PI * 2);
      ctx.fill();

      // Smooth Updo Hairline with curved forehead center
      ctx.beginPath();
      ctx.moveTo(cx - 19, cy - 13);
      ctx.arc(cx, cy - 12, 20.5, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(cx, cy - 19, cx - 19, cy - 13);
      ctx.closePath();
      ctx.fill();

      // Soft side tucks
      ctx.beginPath();
      ctx.arc(cx - 19, cy - 11, 4, 0, Math.PI * 2);
      ctx.arc(cx + 19, cy - 11, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairStyle === "curly") {
      // Volume curls on top of head above cy - 15
      ctx.beginPath();
      ctx.arc(cx - 14, cy - 21, 10, 0, Math.PI * 2);
      ctx.arc(cx, cy - 25, 12, 0, Math.PI * 2);
      ctx.arc(cx + 14, cy - 21, 10, 0, Math.PI * 2);
      ctx.arc(cx - 20, cy - 15, 8, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy - 15, 8, 0, Math.PI * 2);
      ctx.arc(cx - 8, cy - 24, 9, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy - 24, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairStyle === "long") {
      // Elegant Center-Parted Long Hair
      // Top Cap with V-Part
      ctx.beginPath();
      ctx.moveTo(cx - 19, cy - 12);
      ctx.arc(cx, cy - 12, 20.5, Math.PI * 0.96, Math.PI * 2.04);
      ctx.lineTo(cx, cy - 18);
      ctx.closePath();
      ctx.fill();

      // Left Front Strand (Framing cheek smoothly)
      ctx.beginPath();
      ctx.moveTo(cx - 19, cy - 12);
      ctx.quadraticCurveTo(cx - 22, cy + 4, cx - 14, cy + 24);
      ctx.lineTo(cx - 19, cy + 24);
      ctx.quadraticCurveTo(cx - 24, cy + 4, cx - 21, cy - 12);
      ctx.closePath();
      ctx.fill();

      // Right Front Strand (Framing cheek smoothly)
      ctx.beginPath();
      ctx.moveTo(cx + 19, cy - 12);
      ctx.quadraticCurveTo(cx + 22, cy + 4, cx + 14, cy + 24);
      ctx.lineTo(cx + 19, cy + 24);
      ctx.quadraticCurveTo(cx + 24, cy + 4, cx + 21, cy - 12);
      ctx.closePath();
      ctx.fill();
    } else {
      // Short Hair - Sleek side-swept crop
      ctx.beginPath();
      ctx.moveTo(cx - 19, cy - 13);
      ctx.arc(cx, cy - 12, 20.5, Math.PI * 0.90, Math.PI * 2.10);
      ctx.quadraticCurveTo(cx, cy - 17, cx - 19, cy - 13);
      ctx.closePath();
      ctx.fill();

      // Soft tapered sideburns
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 14);
      ctx.lineTo(cx - 18, cy - 8);
      ctx.lineTo(cx - 22, cy - 8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx + 20, cy - 14);
      ctx.lineTo(cx + 18, cy - 8);
      ctx.lineTo(cx + 22, cy - 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  // A* (A-Star) Pathfinding Algorithm
  findPath(startGx, startGy, targetGx, targetGy) {
    const cols = this.mapCols || 14;
    const rows = this.mapRows || 9;
    if (startGx === targetGx && startGy === targetGy) return [];
    
    let finalTargetX = targetGx;
    let finalTargetY = targetGy;

    if (!this.isWalkable(finalTargetX, finalTargetY)) {
      const candidateNeighbors = [
        { gx: targetGx, gy: targetGy + 1 },
        { gx: targetGx, gy: targetGy - 1 },
        { gx: targetGx - 1, gy: targetGy },
        { gx: targetGx + 1, gy: targetGy },
        { gx: targetGx + 1, gy: targetGy + 1 },
        { gx: targetGx - 1, gy: targetGy + 1 }
      ];
      const valid = candidateNeighbors.filter(n => this.isWalkable(n.gx, n.gy));
      if (valid.length > 0) {
        valid.sort((a, b) => {
          const distA = Math.abs(a.gx - startGx) + Math.abs(a.gy - startGy);
          const distB = Math.abs(b.gx - startGx) + Math.abs(b.gy - startGy);
          return distA - distB;
        });
        finalTargetX = valid[0].gx;
        finalTargetY = valid[0].gy;
      } else {
        return [];
      }
    }

    if (startGx === finalTargetX && startGy === finalTargetY) {
      return [];
    }

    const openSet = [];
    const closedSet = new Set();

    const startNode = { gx: startGx, gy: startGy, g: 0, h: 0, f: 0, parent: null };
    const getH = (gx, gy) => Math.abs(gx - finalTargetX) + Math.abs(gy - finalTargetY);

    startNode.h = getH(startGx, startGy);
    startNode.f = startNode.h;
    openSet.push(startNode);

    while (openSet.length > 0) {
      openSet.sort((a, b) => a.f - b.f);
      const current = openSet.shift();

      if (current.gx === finalTargetX && current.gy === finalTargetY) {
        const path = [];
        let curr = current;
        while (curr.parent) {
          path.unshift({ gx: curr.gx, gy: curr.gy });
          curr = curr.parent;
        }
        return path;
      }

      closedSet.add(`${current.gx},${current.gy}`);

      const neighbors = [
        { gx: current.gx, gy: current.gy - 1 },
        { gx: current.gx, gy: current.gy + 1 },
        { gx: current.gx - 1, gy: current.gy },
        { gx: current.gx + 1, gy: current.gy }
      ];

      for (let n of neighbors) {
        if (n.gx < 0 || n.gx >= cols || n.gy < 0 || n.gy >= rows) continue;
        if (!this.isWalkable(n.gx, n.gy)) continue;
        if (closedSet.has(`${n.gx},${n.gy}`)) continue;

        const gScore = current.g + 1;
        let node = openSet.find(o => o.gx === n.gx && o.gy === n.gy);

        if (!node) {
          node = {
            gx: n.gx,
            gy: n.gy,
            g: gScore,
            h: getH(n.gx, n.gy),
            f: 0,
            parent: current
          };
          node.f = node.g + node.h;
          openSet.push(node);
        } else if (gScore < node.g) {
          node.g = gScore;
          node.f = node.g + node.h;
          node.parent = current;
        }
      }
    }
    return [];
  }

  resetInputKeys() {
    this.keys = {};
    if (this.avatar) {
      this.avatar.isWalking = false;
    }
  }

  orientTowardsStation(station) {
    if (!station || !this.avatar) return;
    const ax = Math.round(this.avatar.pixelX / this.tileSize);
    const ay = Math.round(this.avatar.pixelY / this.tileSize);
    const dx = station.gridX - ax;
    const dy = station.gridY - ay;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.avatar.direction = dx > 0 ? "right" : "left";
    } else if (dy !== 0) {
      this.avatar.direction = dy > 0 ? "down" : "up";
    }
  }

  setupInput() {
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "e", "E", " "].includes(e.key)) {
        if (e.target && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
          e.preventDefault();
        }
      }
      if (e.key) this.keys[e.key.toLowerCase()] = true;

      if ((e.key && (e.key.toLowerCase() === "e" || e.key === " ")) && e.target && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
        this.interactWithNearbyStation();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.key) this.keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener("blur", () => {
      this.resetInputKeys();
    });

    window.addEventListener("focus", () => {
      this.resetInputKeys();
    });

    if (this.canvas) {
      this.canvas.addEventListener("click", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = rect.width > 0 ? (this.canvas.width / rect.width) : 1;
        const scaleY = rect.height > 0 ? (this.canvas.height / rect.height) : 1;
        const clickX = (e.clientX - rect.left) * scaleX;
        const clickY = (e.clientY - rect.top) * scaleY;

        const gridX = Math.floor(clickX / this.tileSize);
        const gridY = Math.floor(clickY / this.tileSize);

        const currentGx = Math.round(this.avatar.pixelX / this.tileSize);
        const currentGy = Math.round(this.avatar.pixelY / this.tileSize);

        const station = this.getStationAt(gridX, gridY);
        this.avatar.path = [];
        this.onArrivalCallback = null;

        if (station) {
          const path = this.findPath(currentGx, currentGy, gridX, gridY);
          if (path.length > 0) {
            this.avatar.path = path;
            this.onArrivalCallback = () => {
              this.orientTowardsStation(station);
              this.triggerStation(station);
            };
          } else {
            this.orientTowardsStation(station);
            this.triggerStation(station);
          }
        } else {
          const path = this.findPath(currentGx, currentGy, gridX, gridY);
          if (path.length > 0) {
            this.avatar.path = path;
          }
        }
      });
    }
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const container = this.canvas.parentElement;
    const cols = this.mapCols || 14;
    const rows = this.mapRows || 9;
    const oldTileSize = this.tileSize || 48;

    if (container && container.clientWidth > 0 && container.clientHeight > 0) {
      const containerWidth = Math.max(320, container.clientWidth - 20);
      const containerHeight = Math.max(320, container.clientHeight - 20);

      const tileW = Math.floor(containerWidth / cols);
      const tileH = Math.floor(containerHeight / rows);
      // Remove artificial 60px cap so game fills ~60-90% of the viewport container properly
      this.tileSize = Math.max(36, Math.min(tileW, tileH));

      if (this.avatar) {
        this.avatar.speed = Math.max(3.5, Math.round((this.tileSize / 12) * 10) / 10);
      }
    } else {
      this.tileSize = 48;
    }

    this.canvas.width = cols * this.tileSize;
    this.canvas.height = rows * this.tileSize;

    if (this.avatar) {
      const scale = oldTileSize > 0 ? (this.tileSize / oldTileSize) : 1;
      this.avatar.pixelX = this.avatar.pixelX * scale;
      this.avatar.pixelY = this.avatar.pixelY * scale;
      this.avatar.targetX = this.avatar.pixelX;
      this.avatar.targetY = this.avatar.pixelY;
      this.avatar.gridX = Math.round(this.avatar.pixelX / this.tileSize);
      this.avatar.gridY = Math.round(this.avatar.pixelY / this.tileSize);
    }
  }

  loadTier(tier) {
    this.currentTier = tier;

    if (tier === 1) {
      this.mapCols = 14;
      this.mapRows = 9;
      this.theme = {
        name: "Tier 1: Shared Intern Bullpen",
        floorColor: "#ffffff",
        altFloorColor: "#ffffff",
        breakroomFloor: "#fbe4c2",
        wallColor: "#595959",
        accentColor: "#2563eb",
        deskWood: "#b46522",
        monitors: 1
      };

      this.stations = [
        { id: "computer", name: "Your Workstation Desk", gridX: 1, gridY: 1, zone: "cubicle" },
        { id: "whiteboard", name: "Shared Strategy Whiteboard", gridX: 13, gridY: 4, zone: "strategy" },
        { id: "water_cooler", name: "Shared Water Cooler", gridX: 12, gridY: 1, zone: "breakroom" },
        { id: "filing_shredder", name: "Shared Paper Shredder", gridX: 13, gridY: 7, zone: "archive" }
      ];

      this.cubicleWalls = [
        { gx: 0, gy: 0 }, { gx: 1, gy: 0 }, { gx: 2, gy: 0 },
        { gx: 0, gy: 1 },                   { gx: 2, gy: 1 },
        { gx: 0, gy: 2 },                   { gx: 2, gy: 2 },

        { gx: 4, gy: 0 }, { gx: 5, gy: 0 }, { gx: 6, gy: 0 },
        { gx: 4, gy: 1 },                   { gx: 6, gy: 1 },
        { gx: 4, gy: 2 },                   { gx: 6, gy: 2 },

        { gx: 8, gy: 0 }, { gx: 9, gy: 0 }, { gx: 10, gy: 0 },
        { gx: 8, gy: 1 },                   { gx: 10, gy: 1 },
        { gx: 8, gy: 2 },                   { gx: 10, gy: 2 },

        { gx: 0, gy: 6 },                   { gx: 2, gy: 6 },
        { gx: 0, gy: 7 },                   { gx: 2, gy: 7 },
        { gx: 0, gy: 8 }, { gx: 1, gy: 8 }, { gx: 2, gy: 8 },

        { gx: 4, gy: 6 },                   { gx: 6, gy: 6 },
        { gx: 4, gy: 7 },                   { gx: 6, gy: 7 },
        { gx: 4, gy: 8 }, { gx: 5, gy: 8 }, { gx: 6, gy: 8 },

        { gx: 8, gy: 6 },                   { gx: 10, gy: 6 },
        { gx: 8, gy: 7 },                   { gx: 10, gy: 7 },
        { gx: 8, gy: 8 }, { gx: 9, gy: 8 }, { gx: 10, gy: 8 }
      ];

      this.breakroomDividers = [
        { gx: 13, gy: 2 }
      ];

      this.coworkers = [
        { id: "cw1", name: "Alex", gridX: 5, gridY: 2, facingDirection: "up", shirtColor: "#db2777", quote: "Working on the AI brand guidelines! Check your reference materials if you get stuck." },
        { id: "cw2", name: "Morgan (Research)", gridX: 9, gridY: 2, facingDirection: "up", shirtColor: "#7c3aed", quote: "Double-check LLM prompt sources before publishing!" },
        { id: "cw3", name: "Jordan (Engineer)", gridX: 1, gridY: 6, facingDirection: "down", shirtColor: "#d97706", quote: "Always run SAST checks on AI synthetic code!" },
        { id: "cw4", name: "Sam (Data Analyst)", gridX: 5, gridY: 6, facingDirection: "down", shirtColor: "#059669", quote: "Make sure no FERPA data gets leaked to Tier 3 tools!" },
        { id: "cw5", name: "Casey (QA Lead)", gridX: 9, gridY: 6, facingDirection: "down", shirtColor: "#0284c7", quote: "Automated regression testing is crucial before release." }
      ];

      this.avatar.gridX = 1;
      this.avatar.gridY = 3;

    } else if (tier === 2) {
      this.mapCols = 14;
      this.mapRows = 9;
      this.theme = {
        name: "Tier 2: Specialist Innovation Pod",
        floorColor: "#ffffff",
        altFloorColor: "#ffffff",
        breakroomFloor: "#fbe4c2",
        wallColor: "#595959",
        accentColor: "#0284c7",
        deskWood: "#b46522",
        monitors: 2
      };

      this.stations = [
        { id: "computer", name: "Dual-Monitor Workstation", gridX: 1, gridY: 1, zone: "cubicle" },
        { id: "whiteboard", name: "Digital Kanban Board", gridX: 11, gridY: 0, zone: "strategy" },
        { id: "water_cooler", name: "Espresso Coffee Lounge", gridX: 0, gridY: 7, zone: "breakroom" },
        { id: "filing_shredder", name: "2-Drawer Steel Safe", gridX: 13, gridY: 3, zone: "archive" }
      ];

      // Exact Cubicle Wall Grid matching user diagram for Level 2 (9 Rows: 0..8)
      this.cubicleWalls = [
        // Pod #1 (Top-Left: User Desk at Row 1, Cols 1..2)
        { gx: 0, gy: 0 }, { gx: 1, gy: 0 }, { gx: 2, gy: 0 }, { gx: 3, gy: 0 },
        { gx: 0, gy: 1 },                                     { gx: 3, gy: 1 },
        { gx: 0, gy: 2 },                                     { gx: 3, gy: 2 },

        // Pod #2 (Top-Middle: Taylor Desk at Row 1, Cols 6..7)
        { gx: 5, gy: 0 }, { gx: 6, gy: 0 }, { gx: 7, gy: 0 }, { gx: 8, gy: 0 },
        { gx: 5, gy: 1 },                                     { gx: 8, gy: 1 },
        { gx: 5, gy: 2 },                                     { gx: 8, gy: 2 },

        // Pod #3 (Bottom-Middle: Morgan Desk at Row 7, Cols 6..7, Bottom Wall at Row 8)
        { gx: 5, gy: 6 },                                     { gx: 8, gy: 6 },
        { gx: 5, gy: 7 },                                     { gx: 8, gy: 7 },
        { gx: 5, gy: 8 }, { gx: 6, gy: 8 }, { gx: 7, gy: 8 }, { gx: 8, gy: 8 },

        // Pod #4 (Bottom-Right: Riley Desk at Row 7, Cols 11..12, Bottom Wall at Row 8)
        { gx: 10, gy: 6 },                                     { gx: 13, gy: 6 },
        { gx: 10, gy: 7 },                                     { gx: 13, gy: 7 },
        { gx: 10, gy: 8 }, { gx: 11, gy: 8 }, { gx: 12, gy: 8 }, { gx: 13, gy: 8 }
      ];

      // Breakroom Dividers matching diagram (Row 6, Cols 0..2 and Col 2, Rows 7..8)
      this.breakroomDividers = [
        { gx: 0, gy: 6 }, { gx: 1, gy: 6 },
        { gx: 2, gy: 7 }, { gx: 2, gy: 8 }
      ];

      this.coworkers = [
        { id: "cw1", name: "Taylor (Lead Specialist)", gridX: 6.5, gridY: 2, facingDirection: "up", shirtColor: "#7c3aed", quote: "Great job on the promotion! Keep enforcing compliance." },
        { id: "cw2", name: "Morgan (Code Reviewer)", gridX: 6.5, gridY: 6, facingDirection: "down", shirtColor: "#0284c7", quote: "Log injection attacks have an 88% risk rate without SAST!" },
        { id: "cw3", name: "Riley (Security Auditor)", gridX: 11.5, gridY: 6, facingDirection: "down", shirtColor: "#059669", quote: "Always sanitize input before feeding LLM context windows!" }
      ];

      this.avatar.gridX = 1;
      this.avatar.gridY = 3;

    } else if (tier === 3) {
      this.mapCols = 14;
      this.mapRows = 9;
      this.theme = {
        name: "Tier 3: Private Manager Suite",
        floorColor: "#ffffff",
        altFloorColor: "#ffffff",
        breakroomFloor: "#fbe4c2",
        wallColor: "#b4c6e7",
        accentColor: "#2563eb",
        deskWood: "#b46522",
        monitors: 2
      };

      this.stations = [
        { id: "computer", name: "Private Manager Workstation", gridX: 1, gridY: 1, zone: "cubicle" },
        { id: "closet", name: "Executive Wardrobe Closet", gridX: 4, gridY: 1, zone: "cubicle" },
        { id: "whiteboard", name: "Smart Glass Wall Board", gridX: 0, gridY: 6, zone: "strategy" },
        { id: "water_cooler", name: "Gourmet Coffee Bar", gridX: 11, gridY: 8, zone: "breakroom" },
        { id: "fridge", name: "Stainless Steel Refrigerator", gridX: 12, gridY: 6, zone: "breakroom" },
        { id: "filing_shredder", name: "3-Drawer Locked Vault", gridX: 2, gridY: 8, zone: "archive" }
      ];

      this.cubicleWalls = [
        // Manager Suite Enclosure (Cols 0..5, Rows 0..4)
        { gx: 0, gy: 0 }, { gx: 1, gy: 0 }, { gx: 2, gy: 0 }, { gx: 3, gy: 0 }, { gx: 4, gy: 0 }, { gx: 5, gy: 0 },
        { gx: 0, gy: 1 },                                                                       { gx: 5, gy: 1 },
        { gx: 0, gy: 2 },                                                                       { gx: 5, gy: 2 },
        { gx: 0, gy: 3 },                                                                       { gx: 5, gy: 3 },
        { gx: 0, gy: 4 }, { gx: 1, gy: 4 }, { gx: 2, gy: 4 },                                   { gx: 5, gy: 4 },

        // Senior Analyst Suite Enclosure (Cols 8..13, Rows 0..4)
        { gx: 8, gy: 0 }, { gx: 9, gy: 0 }, { gx: 10, gy: 0 }, { gx: 11, gy: 0 }, { gx: 12, gy: 0 }, { gx: 13, gy: 0 },
        { gx: 8, gy: 1 },                                                                             { gx: 13, gy: 1 },
        { gx: 8, gy: 2 },                                                                             { gx: 13, gy: 2 },
        { gx: 8, gy: 3 },                                                                             { gx: 13, gy: 3 },
        { gx: 8, gy: 4 },                   { gx: 11, gy: 4 }, { gx: 12, gy: 4 }, { gx: 13, gy: 4 }
      ];

      this.breakroomDividers = [
        { gx: 11, gy: 6 }, { gx: 12, gy: 6 }, { gx: 13, gy: 6 }
      ];

      // Single Receptionist at Row 7 (Cols 6-7), sitting in chair
      this.coworkers = [
        { id: "cw1", name: "Receptionist Assistant", gridX: 6, gridY: 8, facingDirection: "up", shirtColor: "#2563eb", quote: "Welcome to your Private Manager Suite!" },
        { id: "cw2", name: "Senior Analyst", gridX: 11, gridY: 2, facingDirection: "up", shirtColor: "#059669", quote: "The Smart Glass Board is initialized for executive strategy!" }
      ];

      this.avatar.gridX = 2;
      this.avatar.gridY = 2;

    } else if (tier === 4) {
      this.mapCols = 14;
      this.mapRows = 9;
      this.theme = {
        name: "Tier 4: Private VP Executive Suite",
        floorColor: "#ffffff",
        altFloorColor: "#ffffff",
        breakroomFloor: "#fbe4c2",
        wallColor: "#b4c6e7",
        accentColor: "#d97706",
        deskWood: "#b46522",
        monitors: 3
      };

      this.stations = [
        { id: "computer", name: "VP Grand C-Shaped Command Desk", gridX: 10, gridY: 4, zone: "cubicle" },
        { id: "closet", name: "Executive Wardrobe Closet", gridX: 5, gridY: 1, zone: "cubicle" },
        { id: "water_cooler", name: "Executive Water Station", gridX: 6, gridY: 1, zone: "breakroom" },
        { id: "fridge", name: "Executive Refrigerator", gridX: 7, gridY: 1, zone: "breakroom" },
        { id: "whiteboard", name: "Interactive Presentation Board", gridX: 6, gridY: 7, zone: "strategy" },
        { id: "filing_shredder", name: "Paper Shredder", gridX: 2, gridY: 0, zone: "archive" }
      ];

      this.cubicleWalls = [
        { gx: 4, gy: 0 }, { gx: 5, gy: 0 }, { gx: 6, gy: 0 }, { gx: 7, gy: 0 }, { gx: 8, gy: 0 }, { gx: 9, gy: 0 }, { gx: 10, gy: 0 }, { gx: 11, gy: 0 }, { gx: 12, gy: 0 }, { gx: 13, gy: 0 },
        { gx: 4, gy: 1 },                                                                                                                               { gx: 13, gy: 1 },
        { gx: 4, gy: 2 },                                                                                                                               { gx: 13, gy: 2 },
        { gx: 4, gy: 3 },                                                                                                                               { gx: 13, gy: 3 },
        { gx: 4, gy: 4 },                                                                                                                               { gx: 13, gy: 4 },
                                                                                                                                                        { gx: 13, gy: 5 },
                                                                                                                                                        { gx: 13, gy: 6 },
                                                                                                                                                        { gx: 13, gy: 7 },
        { gx: 4, gy: 8 }, { gx: 5, gy: 8 }, { gx: 6, gy: 8 }, { gx: 7, gy: 8 }, { gx: 8, gy: 8 }, { gx: 9, gy: 8 }, { gx: 10, gy: 8 }, { gx: 11, gy: 8 }, { gx: 12, gy: 8 }, { gx: 13, gy: 8 }
      ];

      this.breakroomDividers = [];

      this.coworkers = [
        { id: "cw1", name: "Receptionist Assistant", gridX: 2, gridY: 3, facingDirection: "left", shirtColor: "#d97706", quote: "Welcome to the VP Executive Suite!" }
      ];

      this.avatar.gridX = 11;
      this.avatar.gridY = 4;

    } else {
      this.mapCols = 14;
      this.mapRows = 9;
      this.theme = {
        name: "Tier 5: Penthouse CAIO Suite HQ",
        floorColor: "#ffffff",
        altFloorColor: "#ffffff",
        breakroomFloor: "#fbe4c2",
        wallColor: "#1e293b",
        accentColor: "#059669",
        deskWood: "#b46522",
        monitors: 4
      };

      this.stations = [
        { id: "computer", name: "CAIO Quad-4K C-Shaped Desk", gridX: 2, gridY: 4, zone: "cubicle" },
        { id: "closet", name: "Executive Wardrobe Closet", gridX: 5, gridY: 8, zone: "cubicle" },
        { id: "whiteboard", name: "3D Holographic Strategy Board", gridX: 5, gridY: 0, zone: "strategy" },
        { id: "water_cooler", name: "VIP Lounge Drinks Bar", gridX: 8, gridY: 8, zone: "breakroom" },
        { id: "fridge", name: "Penthouse VIP Refrigerator", gridX: 12, gridY: 8, zone: "breakroom" },
        { id: "golf_putter", name: "Executive 3-Square Golf Putter", gridX: 13, gridY: 4, zone: "lounge" }
      ];

      this.cubicleWalls = [];
      this.breakroomDividers = [];

      // NO OTHER PEOPLE IN LEVEL 5
      this.coworkers = [];

      this.avatar.gridX = 1;
      this.avatar.gridY = 4;
    }

    // Extra Furniture Tiles per Tier for Collision Detection
    this.extraObstacles = [];

    if (tier === 1) {
      // Intern bullpen desks: (5,1), (9,1) top, and (1,7), (5,7), (9,7) bottom
      this.extraObstacles.push(
        { gridX: 5, gridY: 1 },
        { gridX: 9, gridY: 1 },
        { gridX: 1, gridY: 7 },
        { gridX: 5, gridY: 7 },
        { gridX: 9, gridY: 7 }
      );
    } else if (tier === 2) {
      // Pod desks: Pod 1 (2,1), Pod 2 (6,1 & 7,1), Pod 3 (6,7 & 7,7), Pod 4 (11,7 & 12,7)
      this.extraObstacles.push(
        { gridX: 2, gridY: 1 },
        { gridX: 6, gridY: 1 },
        { gridX: 7, gridY: 1 },
        { gridX: 6, gridY: 7 },
        { gridX: 7, gridY: 7 },
        { gridX: 11, gridY: 7 },
        { gridX: 12, gridY: 7 }
      );
      // Kitchen counters
      this.extraObstacles.push({ gridX: 1, gridY: 8 }, { gridX: 2, gridY: 8 });
    } else if (tier === 3) {
      // Manager desk L-shape, Wardrobe 2, Senior Analyst desk, Receptionist desk
      this.extraObstacles.push({ gridX: 2, gridY: 1 }, { gridX: 1, gridY: 2 }, { gridX: 1, gridY: 3 });
      this.extraObstacles.push({ gridX: 11, gridY: 1 }, { gridX: 12, gridY: 1 }, { gridX: 12, gridY: 2 }, { gridX: 12, gridY: 3 });
      this.extraObstacles.push({ gridX: 9, gridY: 1 });
      this.extraObstacles.push({ gridX: 6, gridY: 7 }, { gridX: 7, gridY: 7 });
      // Kitchen counters
      this.extraObstacles.push({ gridX: 13, gridY: 7 }, { gridX: 13, gridY: 8 });
    } else if (tier === 4) {
      // Receptionist desk, VP Wardrobe closet, VP C-shaped Command desk
      this.extraObstacles.push({ gridX: 1, gridY: 2 }, { gridX: 1, gridY: 3 }, { gridX: 1, gridY: 4 });
      this.extraObstacles.push({ gridX: 5, gridY: 1 });
      this.extraObstacles.push({ gridX: 10, gridY: 2 }, { gridX: 11, gridY: 2 }, { gridX: 10, gridY: 3 }, { gridX: 10, gridY: 5 }, { gridX: 10, gridY: 6 }, { gridX: 11, gridY: 6 });
    } else if (tier === 5) {
      // CAIO C-shaped desk
      this.extraObstacles.push({ gridX: 1, gridY: 1 }, { gridX: 2, gridY: 1 });
      this.extraObstacles.push({ gridX: 2, gridY: 2 }, { gridX: 2, gridY: 3 }, { gridX: 2, gridY: 5 }, { gridX: 2, gridY: 6 });
      this.extraObstacles.push({ gridX: 1, gridY: 7 }, { gridX: 2, gridY: 7 });
      // Executive Lounge: Sofa (6,2..8,2), Glass side table (9,2), Center glass table (7,3), Armchairs (6,4 & 8,4)
      this.extraObstacles.push({ gridX: 6, gridY: 2 }, { gridX: 7, gridY: 2 }, { gridX: 8, gridY: 2 });
      this.extraObstacles.push({ gridX: 9, gridY: 2 }, { gridX: 7, gridY: 3 }, { gridX: 6, gridY: 4 }, { gridX: 8, gridY: 4 });
      // Putting green ends
      this.extraObstacles.push({ gridX: 13, gridY: 3 }, { gridX: 13, gridY: 5 });
      // Closets & Kitchen counters
      this.extraObstacles.push({ gridX: 6, gridY: 8 }, { gridX: 9, gridY: 8 }, { gridX: 10, gridY: 8 }, { gridX: 11, gridY: 8 });
    }

    // Build Strict Obstacle Map with Kitchen Furniture & Physical Obstacles Enforced
    this.obstacles = [
      ...this.stations.map(s => ({ gridX: s.gridX, gridY: s.gridY })),
      ...this.coworkers.flatMap(c => [{ gridX: Math.floor(c.gridX), gridY: c.gridY }, { gridX: Math.ceil(c.gridX), gridY: c.gridY }]),
      ...this.cubicleWalls.filter(w => !this.isCubicleDoor(w.gx, w.gy)).map(w => ({ gridX: w.gx, gridY: w.gy })),
      ...this.extraObstacles
    ];

    this.avatar.pixelX = this.avatar.gridX * this.tileSize;
    this.avatar.pixelY = this.avatar.gridY * this.tileSize;
    this.avatar.targetX = this.avatar.pixelX;
    this.avatar.targetY = this.avatar.pixelY;
    this.avatar.path = [];

    this.resizeCanvas();
  }

  isCubicleDoor(gx, gy) {
    if (this.currentTier === 1) {
      if (gx === 1 && gy === 2) return true;
      if (gx === 5 && gy === 2) return true;
      if (gx === 9 && gy === 2) return true;
      if (gx === 1 && gy === 6) return true;
      if (gx === 5 && gy === 6) return true;
      if (gx === 9 && gy === 6) return true;
    }
    if (this.currentTier === 2) {
      if ((gx === 1 || gx === 2) && gy === 2) return true;
      if ((gx === 6 || gx === 7) && gy === 2) return true;
      if ((gx === 6 || gx === 7) && gy === 6) return true;
      if ((gx === 11 || gx === 12) && gy === 6) return true;
    }
    if (this.currentTier === 3) {
      if ((gx === 3 || gx === 4) && gy === 4) return true;
      if ((gx === 9 || gx === 10) && gy === 4) return true;
    }
    if (this.currentTier === 4) {
      if (gx === 4 && (gy === 5 || gy === 6 || gy === 7)) return true;
    }
    return false;
  }

  setAlert(active) {
    this.hasActiveAlert = active;
  }

  isWalkable(gx, gy) {
    if (gx < 0 || gx >= this.mapCols || gy < 0 || gy >= this.mapRows) {
      return false;
    }
    return !this.obstacles.some(o => o.gridX === gx && o.gridY === gy);
  }

  isWalkablePixel(px, py) {
    const ts = this.tileSize;
    const margin = 12;

    const corners = [
      { gx: Math.floor((px + margin) / ts), gy: Math.floor((py + margin) / ts) },
      { gx: Math.floor((px + ts - margin) / ts), gy: Math.floor((py + margin) / ts) },
      { gx: Math.floor((px + margin) / ts), gy: Math.floor((py + ts - margin) / ts) },
      { gx: Math.floor((px + ts - margin) / ts), gy: Math.floor((py + ts - margin) / ts) }
    ];

    return corners.every(c => this.isWalkable(c.gx, c.gy));
  }

  getStationAt(gx, gy) {
    const direct = this.stations.find(s => s.gridX === gx && s.gridY === gy);
    if (direct) return direct;

    // Multi-tile workstation fallback mapping
    if (this.currentTier === 4) {
      if ((gx === 10 || gx === 11) && (gy >= 2 && gy <= 6)) {
        return this.stations.find(s => s.id === "computer");
      }
    } else if (this.currentTier === 5) {
      if ((gx >= 0 && gx <= 2) && ((gy === 1) || (gy === 7) || (gx === 2 && gy >= 2 && gy <= 6))) {
        return this.stations.find(s => s.id === "computer");
      }
      if (gx === 13 && (gy >= 3 && gy <= 5)) {
        return this.stations.find(s => s.id === "golf_putter");
      }
    } else if (this.currentTier === 3) {
      if ((gx === 1 || gx === 2) && (gy >= 1 && gy <= 3)) {
        return this.stations.find(s => s.id === "computer");
      }
      if (gx === 9 && gy === 1) {
        return this.stations.find(s => s.id === "closet");
      }
    }
    return null;
  }

  getNearbyStation() {
    const ax = Math.round(this.avatar.pixelX / this.tileSize);
    const ay = Math.round(this.avatar.pixelY / this.tileSize);

    const neighbors = [
      { gx: ax, gy: ay },
      { gx: ax + 1, gy: ay },
      { gx: ax - 1, gy: ay },
      { gx: ax, gy: ay + 1 },
      { gx: ax, gy: ay - 1 }
    ];

    for (let n of neighbors) {
      const station = this.getStationAt(n.gx, n.gy);
      if (station) return station;
    }
    return null;
  }

  interactWithNearbyStation() {
    const station = this.getNearbyStation();
    if (station) {
      this.triggerStation(station);
    } else {
      this.onStatusMessage("No station nearby. Walk up to a desk, board, or fridge!");
    }
  }

  triggerStation(station) {
    if (station.id === "filing_shredder") {
      this.spawnShredderParticles(station.gridX, station.gridY);
    } else if (station.id === "water_cooler") {
      this.spawnWaterParticles(station.gridX, station.gridY);
    } else if (station.id === "whiteboard") {
      this.spawnWhiteboardParticles(station.gridX, station.gridY);
    } else if (station.id === "fridge") {
      this.fridgeAnimTimer = 60;
      this.activeFridgePos = { gx: station.gridX, gy: station.gridY };
    }

    this.onStationInteract(station);
  }

  spawnShredderParticles(gx, gy) {
    const ts = this.tileSize;
    const sx = gx * ts + ts / 2;
    const sy = gy * ts + ts / 2;

    for (let i = 0; i < 25; i++) {
      this.shredderParticles.push({
        x: sx + (Math.random() - 0.5) * 12,
        y: sy - 4,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 4 - 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        w: 3 + Math.random() * 3,
        h: 8 + Math.random() * 10,
        color: Math.random() > 0.3 ? "#ffffff" : "#e2e8f0",
        life: 50 + Math.random() * 30
      });
    }
  }

  spawnWaterParticles(gx, gy) {
    const ts = this.tileSize;
    const sx = gx * ts + ts / 2;
    const sy = gy * ts + ts / 2;

    for (let i = 0; i < 20; i++) {
      this.waterParticles.push({
        x: sx + (Math.random() - 0.5) * 10,
        y: sy + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.5) * 2.5,
        radius: 2 + Math.random() * 3,
        color: Math.random() > 0.4 ? "#3b82f6" : "#60a5fa",
        alpha: 1,
        life: 40 + Math.random() * 20
      });
    }
  }

  spawnWhiteboardParticles(gx, gy) {
    const ts = this.tileSize;
    const sx = gx * ts + ts / 2;
    const sy = gy * ts + ts / 2;

    for (let i = 0; i < 18; i++) {
      this.whiteboardParticles.push({
        x: sx + (Math.random() - 0.5) * 24,
        y: sy + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        size: 3 + Math.random() * 3,
        color: ["#2563eb", "#dc2626", "#059669", "#d97706"][Math.floor(Math.random() * 4)],
        life: 45
      });
    }
  }

  drawPathRect(x, y, w, h, radius = 6) {
    if (!this.ctx) return;
    this.ctx.beginPath();
    try {
      if (typeof this.ctx.roundRect === "function") {
        this.ctx.roundRect(x, y, w, h, [radius]);
        return;
      }
    } catch (e) {}
    this.ctx.rect(x, y, w, h);
  }

  drawReadableBadge(text, x, y, options = {}) {
    if (!this.ctx || !text) return;
    const ts = this.tileSize || 48;
    const fontSize = options.fontSize || Math.max(9, Math.min(11, Math.floor(ts * 0.14)));
    this.ctx.font = options.font || `bold ${fontSize}px Inter, sans-serif`;
    const metrics = this.ctx.measureText(text);
    const textWidth = metrics.width;
    const paddingX = 5;
    const h = 15;

    const bgX = x - textWidth / 2 - paddingX;
    const bgY = y - h / 2 - 1;
    const bgW = textWidth + paddingX * 2;

    this.ctx.fillStyle = options.bg || "rgba(255, 255, 255, 0.92)";
    this.ctx.strokeStyle = options.border || "#cbd5e1";
    this.ctx.lineWidth = 1;

    this.drawPathRect(bgX, bgY, bgW, h, 3);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.fillStyle = options.color || "#0f172a";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(text, x, y - 0.5);
    this.ctx.textBaseline = "alphabetic";
  }

  drawInternComputerDesk(sx, sy, isPlayerAlert = false, facingDirection = "up") {
    const ts = this.tileSize;

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    this.ctx.beginPath();
    this.ctx.ellipse(sx + ts / 2, sy + ts / 2 + ts * 0.2, ts / 2 - 2, ts / 4, 0, 0, Math.PI * 2);
    this.ctx.fill();

    const monitorCount = (this.theme && this.theme.monitors) ? this.theme.monitors : 1;
    const isExecutiveDesk = monitorCount >= 3;

    const deskW = isExecutiveDesk ? ts * 2 - 4 : ts - 4;
    const deskX = isExecutiveDesk ? sx - ts / 2 + 2 : sx + 2;

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    this.ctx.beginPath();
    this.ctx.ellipse(sx + ts / 2, sy + ts / 2 + ts * 0.2, deskW / 2 - 2, ts / 4, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = this.theme.deskWood;
    this.drawPathRect(deskX, sy + ts * 0.08, deskW, ts - ts * 0.16, Math.floor(ts * 0.08));
    this.ctx.fill();
    this.ctx.strokeStyle = this.theme.accentColor;
    this.ctx.lineWidth = isExecutiveDesk ? Math.max(2, ts * 0.05) : Math.max(1.5, ts * 0.03);
    this.ctx.stroke();

    const monitorY = sy + ts / 2 - ts * 0.12;
    const mHeight = Math.max(10, Math.floor(ts * 0.24));
    const sHeight = Math.max(6, Math.floor(ts * 0.16));

    if (facingDirection === "down") {
      if (isExecutiveDesk) {
        const mw = Math.floor((deskW - ts * 0.4) / 3);
        for (let m = 0; m < 3; m++) {
          const mx = deskX + ts * 0.1 + m * (mw + ts * 0.08);
          this.ctx.fillStyle = "#0f172a";
          this.ctx.fillRect(mx, monitorY, mw, mHeight);
          this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
          this.ctx.fillRect(mx + 1, monitorY + 2, mw - 2, sHeight);
        }
      } else if (monitorCount >= 2) {
        const mw = Math.floor((ts - ts * 0.36) / 2);
        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(sx + ts * 0.12, monitorY, mw, mHeight);
        this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
        this.ctx.fillRect(sx + ts * 0.14, monitorY + 2, mw - 2, sHeight);

        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(sx + ts * 0.12 + mw + ts * 0.06, monitorY, mw, mHeight);
        this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
        this.ctx.fillRect(sx + ts * 0.14 + mw + ts * 0.06, monitorY + 2, mw - 2, sHeight);
      } else {
        const mw = ts - ts * 0.32;
        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(sx + ts * 0.16, monitorY, mw, mHeight);
        this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
        this.ctx.fillRect(sx + ts * 0.2, monitorY + 2, mw - ts * 0.08, sHeight);
      }

      this.ctx.fillStyle = "#0f172a";
      this.ctx.beginPath();
      this.ctx.arc(sx + ts / 2, sy + ts * 0.08, isExecutiveDesk ? ts * 0.2 : ts * 0.16, 0, Math.PI * 2);
      this.ctx.fill();
    } else {
      if (isExecutiveDesk) {
        const mw = Math.floor((deskW - ts * 0.4) / 3);
        for (let m = 0; m < 3; m++) {
          const mx = deskX + ts * 0.1 + m * (mw + ts * 0.08);
          this.ctx.fillStyle = "#0f172a";
          this.ctx.fillRect(mx, monitorY, mw, mHeight);
          this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
          this.ctx.fillRect(mx + 1, monitorY + 2, mw - 2, sHeight);
        }
      } else if (monitorCount >= 2) {
        const mw = Math.floor((ts - ts * 0.36) / 2);
        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(sx + ts * 0.12, monitorY, mw, mHeight);
        this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
        this.ctx.fillRect(sx + ts * 0.14, monitorY + 2, mw - 2, sHeight);

        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(sx + ts * 0.12 + mw + ts * 0.06, monitorY, mw, mHeight);
        this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
        this.ctx.fillRect(sx + ts * 0.14 + mw + ts * 0.06, monitorY + 2, mw - 2, sHeight);
      } else {
        const mw = ts - ts * 0.32;
        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(sx + ts * 0.16, monitorY, mw, mHeight);
        this.ctx.fillStyle = isPlayerAlert ? "#dc2626" : this.theme.accentColor;
        this.ctx.fillRect(sx + ts * 0.2, monitorY + 2, mw - ts * 0.08, sHeight);
      }

      this.ctx.fillStyle = "#0f172a";
      this.ctx.beginPath();
      this.ctx.arc(sx + ts / 2, sy + ts - ts * 0.08, isExecutiveDesk ? ts * 0.2 : ts * 0.16, 0, Math.PI * 2);
      this.ctx.fill();
    }

    if (isPlayerAlert) {
      const pulse = Math.sin(Date.now() / 200) * 4;
      this.ctx.fillStyle = "#dc2626";
      this.ctx.beginPath();
      this.ctx.arc(sx + ts - ts * 0.12, sy + ts * 0.12, Math.max(3, ts * 0.12 + pulse / 2), 0, Math.PI * 2);
      this.ctx.fill();

      this.drawReadableBadge("ALERT!", sx + ts / 2, sy - ts * 0.2, {
        color: "#dc2626",
        bg: "#fef2f2",
        border: "#fca5a5"
      });
    }
  }

  update() {
    let dx = 0;
    let dy = 0;

    if (this.keys["w"] || this.keys["arrowup"]) { dy -= 1; this.avatar.direction = "up"; }
    if (this.keys["s"] || this.keys["arrowdown"]) { dy += 1; this.avatar.direction = "down"; }
    if (this.keys["a"] || this.keys["arrowleft"]) { dx -= 1; this.avatar.direction = "left"; }
    if (this.keys["d"] || this.keys["arrowright"]) { dx += 1; this.avatar.direction = "right"; }

    if (dx !== 0 || dy !== 0) {
      this.avatar.path = [];
      const len = Math.sqrt(dx * dx + dy * dy);
      const nx = (dx / len) * this.avatar.speed;
      const ny = (dy / len) * this.avatar.speed;

      const nextX = this.avatar.pixelX + nx;
      if (this.isWalkablePixel(nextX, this.avatar.pixelY)) {
        this.avatar.pixelX = nextX;
      } else if (dy !== 0) {
        const targetGridX = Math.round(this.avatar.pixelX / this.tileSize);
        const targetPixelX = targetGridX * this.tileSize;
        const diffX = targetPixelX - this.avatar.pixelX;
        if (Math.abs(diffX) > 0.5) {
          const slideX = Math.sign(diffX) * Math.min(Math.abs(diffX), this.avatar.speed);
          if (this.isWalkablePixel(this.avatar.pixelX + slideX, this.avatar.pixelY)) {
            this.avatar.pixelX += slideX;
          }
        }
      }

      const nextY = this.avatar.pixelY + ny;
      if (this.isWalkablePixel(this.avatar.pixelX, nextY)) {
        this.avatar.pixelY = nextY;
      } else if (dx !== 0) {
        const targetGridY = Math.round(this.avatar.pixelY / this.tileSize);
        const targetPixelY = targetGridY * this.tileSize;
        const diffY = targetPixelY - this.avatar.pixelY;
        if (Math.abs(diffY) > 0.5) {
          const slideY = Math.sign(diffY) * Math.min(Math.abs(diffY), this.avatar.speed);
          if (this.isWalkablePixel(this.avatar.pixelX, this.avatar.pixelY + slideY)) {
            this.avatar.pixelY += slideY;
          }
        }
      }

      this.avatar.targetX = this.avatar.pixelX;
      this.avatar.targetY = this.avatar.pixelY;
      this.avatar.isWalking = true;

      this.avatar.gridX = Math.round(this.avatar.pixelX / this.tileSize);
      this.avatar.gridY = Math.round(this.avatar.pixelY / this.tileSize);
    } else if (this.avatar.path && this.avatar.path.length > 0) {
      const nextNode = this.avatar.path[0];
      const targetPixelX = nextNode.gx * this.tileSize;
      const targetPixelY = nextNode.gy * this.tileSize;

      const distX = targetPixelX - this.avatar.pixelX;
      const distY = targetPixelY - this.avatar.pixelY;
      const dist = Math.sqrt(distX * distX + distY * distY);

      if (dist > this.avatar.speed) {
        let moveX = 0;
        let moveY = 0;

        if (Math.abs(distX) >= 1) {
          moveX = Math.sign(distX) * Math.min(Math.abs(distX), this.avatar.speed);
        }
        if (moveX !== 0 && this.isWalkablePixel(this.avatar.pixelX + moveX, this.avatar.pixelY)) {
          this.avatar.pixelX += moveX;
          this.avatar.direction = moveX > 0 ? "right" : "left";
        } else if (Math.abs(distY) >= 1) {
          moveY = Math.sign(distY) * Math.min(Math.abs(distY), this.avatar.speed);
          if (this.isWalkablePixel(this.avatar.pixelX, this.avatar.pixelY + moveY)) {
            this.avatar.pixelY += moveY;
            this.avatar.direction = moveY > 0 ? "down" : "up";
          }
        } else {
          // If direct orthogonal move is blocked, fallback to direct vector step
          const stepX = (distX / dist) * this.avatar.speed;
          const stepY = (distY / dist) * this.avatar.speed;
          if (this.isWalkablePixel(this.avatar.pixelX + stepX, this.avatar.pixelY + stepY)) {
            this.avatar.pixelX += stepX;
            this.avatar.pixelY += stepY;
          } else {
            // Path obstructed, clear remaining path
            this.avatar.path = [];
          }
        }
        this.avatar.isWalking = true;
      } else {
        this.avatar.pixelX = targetPixelX;
        this.avatar.pixelY = targetPixelY;
        this.avatar.gridX = nextNode.gx;
        this.avatar.gridY = nextNode.gy;
        this.avatar.path.shift();

        if (this.avatar.path.length === 0) {
          this.avatar.isWalking = false;
          if (this.onArrivalCallback) {
            const cb = this.onArrivalCallback;
            this.onArrivalCallback = null;
            cb();
          }
        }
      }
    } else {
      this.avatar.isWalking = false;
    }

    if (this.avatar.isWalking) {
      this.avatar.stepFrame += 0.2;
    }

    // Update Particles
    for (let i = this.shredderParticles.length - 1; i >= 0; i--) {
      const p = this.shredderParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.rot += p.vRot;
      p.life--;
      if (p.life <= 0) this.shredderParticles.splice(i, 1);
    }

    for (let i = this.waterParticles.length - 1; i >= 0; i--) {
      const p = this.waterParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      p.alpha = p.life / 60;
      if (p.life <= 0) this.waterParticles.splice(i, 1);
    }

    for (let i = this.whiteboardParticles.length - 1; i >= 0; i--) {
      const p = this.whiteboardParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) this.whiteboardParticles.splice(i, 1);
    }

    if (this.fridgeAnimTimer > 0) {
      this.fridgeAnimTimer--;
    }

    const nearby = this.getNearbyStation();
    if (nearby) {
      this.onStatusMessage(`Press E or Click to interact with ${nearby.name}`);
    } else {
      this.onStatusMessage(`Use WASD / Arrow Keys or Click to move avatar around ${this.theme ? this.theme.name : "Office"}`);
    }
  }

  draw() {
    if (!this.ctx || !this.canvas) return;

    try {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      const ts = this.tileSize;

      // 1. Draw Architectural Floor & Zones
      for (let r = 0; r < this.mapRows; r++) {
        for (let c = 0; c < this.mapCols; c++) {
          const x = c * ts;
          const y = r * ts;

          let isBreakroomZone = false;

          if (this.currentTier === 1) {
            isBreakroomZone = (c >= 12 && c <= 13) && (r >= 0 && r <= 2);
          } else if (this.currentTier === 2) {
            isBreakroomZone = (c >= 0 && c <= 2) && (r >= 6 && r <= 8);
          } else if (this.currentTier === 3) {
            isBreakroomZone = (c >= 11 && c <= 13) && (r >= 6 && r <= 8);
          }

          if (isBreakroomZone) {
            this.ctx.fillStyle = "#fbe4c2";
            this.ctx.fillRect(x, y, ts, ts);
            this.ctx.strokeStyle = "#e5e7eb";
            this.ctx.strokeRect(x, y, ts, ts);
          } else {
            this.ctx.fillStyle = "#ffffff";
            this.ctx.fillRect(x, y, ts, ts);
            this.ctx.strokeStyle = "#e5e7eb";
            this.ctx.strokeRect(x, y, ts, ts);
          }
        }
      }

      // 1b. Draw Darkened Edge Borders for Kitchen / Breakroom Perimeter (Not whole squares)
      this.ctx.fillStyle = "#334155";
      if (this.currentTier === 1) {
        // Darkened left edge border separating kitchen from main office
        this.ctx.fillRect(12 * ts, 0, 4, 2 * ts);
        // Darkened bottom edge border (col 13) with clear doorway at col 12
        this.ctx.fillRect(13 * ts, 3 * ts - 4, ts, 4);
      } else if (this.currentTier === 2) {
        // Darkened top edge border (cols 0..1) with clear doorway at col 2
        this.ctx.fillRect(0, 6 * ts, ts * 2, 4);
        // Darkened right edge border (rows 7..8)
        this.ctx.fillRect(3 * ts - 4, 7 * ts, 4, ts * 2);
      } else if (this.currentTier === 3) {
        // Darkened top edge border (cols 11..13)
        this.ctx.fillRect(11 * ts, 6 * ts, ts * 3, 4);
        // Darkened left edge border
        this.ctx.fillRect(11 * ts, 7.5 * ts, 4, ts * 1.5);
      }

      // 2. Draw Cubicle Partition Walls & Glass Room Borders
      if (this.cubicleWalls) {
        this.cubicleWalls.forEach(w => {
          if (this.isCubicleDoor(w.gx, w.gy)) return;

          const wx = w.gx * ts;
          const wy = w.gy * ts;

          let wallFill = "#595959";
          if (this.currentTier === 3 || this.currentTier === 4) {
            wallFill = "#b4c6e7";
          }

          this.ctx.fillStyle = wallFill;
          this.ctx.fillRect(wx + 1, wy + 1, ts - 2, ts - 2);
        });
      }

      // Realistic Drawing Helpers
      const isPlayerStation = (c, r) => {
        if (this.currentTier === 1 && c === 1 && r === 1) return true;
        if (this.currentTier === 2 && (c === 1 || c === 2) && r === 1) return true;
        if (this.currentTier === 3 && (c === 1 || c === 2) && r === 1) return true;
        if (this.currentTier === 4 && (c === 10 || c === 11) && r === 4) return true;
        if (this.currentTier === 5 && (c === 2 && r === 4)) return true;
        return false;
      };

      const drawDeskTile = (c, r, hasMonitor = true, monitorOrientation = "down") => {
        const dx = c * ts;
        const dy = r * ts;
        // Wooden desk table with bevel
        this.ctx.fillStyle = "#b46522";
        this.ctx.fillRect(dx + 2, dy + 2, ts - 4, ts - 4);
        this.ctx.strokeStyle = "#78350f";
        this.ctx.lineWidth = Math.max(1.5, ts * 0.03);
        this.ctx.strokeRect(dx + 2, dy + 2, ts - 4, ts - 4);

        if (hasMonitor) {
          const showAlert = this.hasActiveAlert && isPlayerStation(c, r);
          const screenColor = showAlert ? "#dc2626" : "#0284c7";

          this.ctx.fillStyle = "#0f172a"; // Stand

          const mOffW = ts * 0.28;
          const mOffH = ts * 0.16;
          const sOffW = ts * 0.24;
          const sOffH = ts * 0.12;

          if (monitorOrientation === "down") {
            // Screen faces DOWN - Centered on desk table
            this.ctx.fillRect(dx + ts/2 - ts * 0.2, dy + ts/2 - ts * 0.14, ts * 0.4, ts * 0.06);
            this.ctx.fillRect(dx + ts/2 - mOffW, dy + ts/2 - ts * 0.08, mOffW * 2, mOffH);
            this.ctx.fillStyle = screenColor;
            this.ctx.fillRect(dx + ts/2 - sOffW, dy + ts/2 - ts * 0.06, sOffW * 2, sOffH);
          } else if (monitorOrientation === "up") {
            // Screen faces UP - Centered on desk table
            this.ctx.fillRect(dx + ts/2 - ts * 0.2, dy + ts/2 + ts * 0.08, ts * 0.4, ts * 0.06);
            this.ctx.fillRect(dx + ts/2 - mOffW, dy + ts/2 - ts * 0.08, mOffW * 2, mOffH);
            this.ctx.fillStyle = screenColor;
            this.ctx.fillRect(dx + ts/2 - sOffW, dy + ts/2 - ts * 0.06, sOffW * 2, sOffH);
          } else if (monitorOrientation === "left") {
            // Screen faces LEFT - Centered on desk table
            this.ctx.fillRect(dx + ts/2 + ts * 0.08, dy + ts/2 - ts * 0.2, ts * 0.06, ts * 0.4);
            this.ctx.fillRect(dx + ts/2 - ts * 0.08, dy + ts/2 - mOffW, mOffH, mOffW * 2);
            this.ctx.fillStyle = screenColor;
            this.ctx.fillRect(dx + ts/2 - ts * 0.06, dy + ts/2 - sOffW, sOffH, sOffW * 2);
          } else if (monitorOrientation === "right") {
            // Screen faces RIGHT - Centered on desk table
            this.ctx.fillRect(dx + ts/2 - ts * 0.14, dy + ts/2 - ts * 0.2, ts * 0.06, ts * 0.4);
            this.ctx.fillRect(dx + ts/2 - ts * 0.08, dy + ts/2 - mOffW, mOffH, mOffW * 2);
            this.ctx.fillStyle = screenColor;
            this.ctx.fillRect(dx + ts/2 - ts * 0.06, dy + ts/2 - sOffW, sOffH, sOffW * 2);
          }

          if (showAlert) {
            const pulse = Math.sin(Date.now() / 200) * 4;
            this.ctx.fillStyle = "#dc2626";
            this.ctx.beginPath();
            this.ctx.arc(dx + ts/2, dy - ts * 0.12, Math.max(4, ts * 0.14 + pulse / 2), 0, Math.PI * 2);
            this.ctx.fill();

            this.drawReadableBadge("ALERT!", dx + ts/2, dy - ts * 0.35, {
              color: "#dc2626",
              bg: "#fef2f2",
              border: "#fca5a5"
            });
          }
        }
      };

      const drawChair = (cx, cy) => {
        const px = cx * ts + ts / 2;
        const py = cy * ts + ts / 2;

        // 5-Star Swivel Base Wheels
        this.ctx.strokeStyle = "#475569";
        this.ctx.lineWidth = Math.max(2, ts * 0.04);
        const wheelDist = ts * 0.38;
        for (let a = 0; a < 5; a++) {
          const angle = (a * Math.PI * 2) / 5 - Math.PI / 2;
          this.ctx.beginPath();
          this.ctx.moveTo(px, py);
          this.ctx.lineTo(px + Math.cos(angle) * wheelDist, py + Math.sin(angle) * wheelDist);
          this.ctx.stroke();

          // Caster wheel dot
          this.ctx.fillStyle = "#0f172a";
          this.ctx.beginPath();
          this.ctx.arc(px + Math.cos(angle) * wheelDist, py + Math.sin(angle) * wheelDist, Math.max(2.5, ts * 0.05), 0, Math.PI * 2);
          this.ctx.fill();
        }

        // Chair Seat Base
        this.ctx.fillStyle = "#1e293b";
        this.ctx.beginPath();
        this.ctx.arc(px, py, ts * 0.30, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = "#334155";
        this.ctx.lineWidth = Math.max(1.5, ts * 0.03);
        this.ctx.stroke();

        // Inner Plush Seat Contour
        this.ctx.fillStyle = "#334155";
        this.ctx.beginPath();
        this.ctx.arc(px, py, ts * 0.20, 0, Math.PI * 2);
        this.ctx.fill();

        // Padded Armrests
        this.ctx.fillStyle = "#0f172a";
        const armW = ts * 0.09;
        const armH = ts * 0.24;
        this.drawPathRect(px - ts * 0.38, py - armH / 2, armW, armH, 2);
        this.ctx.fill();
        this.drawPathRect(px + ts * 0.29, py - armH / 2, armW, armH, 2);
        this.ctx.fill();
      };

      const drawSeatedPerson = (cx, cy, shirtColor, hairColor = "#331800", hairStyle = "short", nameLabel = "", skinColor = "#fcd34d", facingDirection = "down") => {
        drawChair(cx, cy);
        const px = cx * ts + ts / 2;
        const py = cy * ts + ts / 2;

        const bodyR = ts * 0.27;
        const headR = ts * 0.19;
        const eyeR = Math.max(1.8, ts * 0.035);

        // Shadow
        this.ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        this.ctx.beginPath();
        this.ctx.ellipse(px, py + ts * 0.22, ts * 0.26, ts * 0.10, 0, 0, Math.PI * 2);
        this.ctx.fill();

        if (facingDirection === "up") {
          // Suit / Shirt Shoulders (Back view)
          this.ctx.fillStyle = shirtColor;
          this.ctx.beginPath();
          this.ctx.arc(px, py + ts * 0.04, bodyR, 0, Math.PI * 2);
          this.ctx.fill();

          // White shirt collar (back)
          this.ctx.fillStyle = "#ffffff";
          this.ctx.fillRect(px - ts * 0.1, py - ts * 0.06, ts * 0.2, ts * 0.08);

          // Head (back of head)
          this.ctx.fillStyle = skinColor;
          this.ctx.beginPath();
          this.ctx.arc(px, py - ts * 0.08, headR, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.strokeStyle = skinColor === "#fcd34d" ? "#d97706" : "#451a03";
          this.ctx.lineWidth = 1;
          this.ctx.stroke();

          // Hair (Back of head full coverage)
          this.ctx.fillStyle = hairColor;
          if (hairStyle === "curly") {
            this.ctx.beginPath();
            this.ctx.arc(px, py - ts * 0.1, headR + 2, 0, Math.PI * 2);
            this.ctx.arc(px - ts * 0.12, py - ts * 0.06, ts * 0.09, 0, Math.PI * 2);
            this.ctx.arc(px + ts * 0.12, py - ts * 0.06, ts * 0.09, 0, Math.PI * 2);
            this.ctx.fill();
          } else if (hairStyle === "long") {
            this.ctx.beginPath();
            this.ctx.arc(px, py - ts * 0.1, headR + 1, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillRect(px - headR - 1, py - ts * 0.08, (headR + 1) * 2, ts * 0.28);
          } else {
            // Short hair back
            this.ctx.beginPath();
            this.ctx.arc(px, py - ts * 0.1, headR + 1, 0, Math.PI * 2);
            this.ctx.fill();
          }
        } else if (facingDirection === "left") {
          // Suit / Shirt Shoulders (Left view)
          this.ctx.fillStyle = shirtColor;
          this.ctx.beginPath();
          this.ctx.arc(px, py + ts * 0.06, bodyR, 0, Math.PI * 2);
          this.ctx.fill();

          // Collar & Tie facing Left
          this.ctx.fillStyle = "#ffffff";
          this.ctx.fillRect(px - ts * 0.12, py + ts * 0.02, ts * 0.1, ts * 0.12);
          this.ctx.fillStyle = "#dc2626";
          this.ctx.fillRect(px - ts * 0.14, py + ts * 0.06, ts * 0.09, ts * 0.1);

          // Head (shifted left)
          this.ctx.fillStyle = skinColor;
          this.ctx.beginPath();
          this.ctx.arc(px - ts * 0.05, py - ts * 0.06, headR, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.strokeStyle = skinColor === "#fcd34d" ? "#d97706" : "#451a03";
          this.ctx.lineWidth = 1;
          this.ctx.stroke();

          // Eyes looking Left
          this.ctx.fillStyle = "#0f172a";
          this.ctx.beginPath();
          this.ctx.arc(px - ts * 0.14, py - ts * 0.06, eyeR, 0, Math.PI * 2);
          this.ctx.arc(px - ts * 0.04, py - ts * 0.06, eyeR, 0, Math.PI * 2);
          this.ctx.fill();

          // Hair (Back of head on right)
          this.ctx.fillStyle = hairColor;
          this.ctx.beginPath();
          this.ctx.arc(px + ts * 0.02, py - ts * 0.1, headR, 0, Math.PI * 2);
          this.ctx.fill();
        } else if (facingDirection === "right") {
          // Suit / Shirt Shoulders (Right view)
          this.ctx.fillStyle = shirtColor;
          this.ctx.beginPath();
          this.ctx.arc(px, py + ts * 0.06, bodyR, 0, Math.PI * 2);
          this.ctx.fill();

          // Collar & Tie facing Right
          this.ctx.fillStyle = "#ffffff";
          this.ctx.fillRect(px + ts * 0.02, py + ts * 0.02, ts * 0.1, ts * 0.12);
          this.ctx.fillStyle = "#dc2626";
          this.ctx.fillRect(px + ts * 0.05, py + ts * 0.06, ts * 0.09, ts * 0.1);

          // Head (shifted right)
          this.ctx.fillStyle = skinColor;
          this.ctx.beginPath();
          this.ctx.arc(px + ts * 0.05, py - ts * 0.06, headR, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.strokeStyle = skinColor === "#fcd34d" ? "#d97706" : "#451a03";
          this.ctx.lineWidth = 1;
          this.ctx.stroke();

          // Eyes looking Right
          this.ctx.fillStyle = "#0f172a";
          this.ctx.beginPath();
          this.ctx.arc(px + ts * 0.04, py - ts * 0.06, eyeR, 0, Math.PI * 2);
          this.ctx.arc(px + ts * 0.14, py - ts * 0.06, eyeR, 0, Math.PI * 2);
          this.ctx.fill();

          // Hair (Back of head on left)
          this.ctx.fillStyle = hairColor;
          this.ctx.beginPath();
          this.ctx.arc(px - ts * 0.02, py - ts * 0.1, headR, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          // Suit / Shirt Shoulders (Front view)
          this.ctx.fillStyle = shirtColor;
          this.ctx.beginPath();
          this.ctx.arc(px, py + ts * 0.08, bodyR, 0, Math.PI * 2);
          this.ctx.fill();

          // White Collar & Tie
          this.ctx.fillStyle = "#ffffff";
          this.ctx.fillRect(px - ts * 0.08, py + ts * 0.02, ts * 0.16, ts * 0.12);
          this.ctx.fillStyle = "#dc2626";
          this.ctx.fillRect(px - ts * 0.04, py + ts * 0.06, ts * 0.08, ts * 0.16);

          // Head
          this.ctx.fillStyle = skinColor;
          this.ctx.beginPath();
          this.ctx.arc(px, py - ts * 0.06, headR, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.strokeStyle = skinColor === "#fcd34d" ? "#d97706" : "#451a03";
          this.ctx.lineWidth = 1;
          this.ctx.stroke();

          // Eyes
          this.ctx.fillStyle = "#0f172a";
          this.ctx.beginPath();
          this.ctx.arc(px - ts * 0.07, py - ts * 0.06, eyeR, 0, Math.PI * 2);
          this.ctx.arc(px + ts * 0.07, py - ts * 0.06, eyeR, 0, Math.PI * 2);
          this.ctx.fill();

          // Detailed Hairstyle (Front view)
          this.ctx.fillStyle = hairColor;
          if (hairStyle === "curly") {
            this.ctx.beginPath();
            this.ctx.arc(px, py - ts * 0.14, headR + 2, Math.PI, Math.PI * 2);
            this.ctx.arc(px - ts * 0.14, py - ts * 0.1, ts * 0.09, 0, Math.PI * 2);
            this.ctx.arc(px + ts * 0.14, py - ts * 0.1, ts * 0.09, 0, Math.PI * 2);
            this.ctx.fill();
          } else if (hairStyle === "long") {
            this.ctx.beginPath();
            this.ctx.arc(px, py - ts * 0.12, headR + 1, Math.PI, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillRect(px - headR - 1, py - ts * 0.1, ts * 0.09, ts * 0.28);
            this.ctx.fillRect(px + headR + 1 - ts * 0.09, py - ts * 0.1, ts * 0.09, ts * 0.28);
          } else {
            // Short Part / Executive Cut
            this.ctx.beginPath();
            this.ctx.arc(px, py - ts * 0.1, headR + 1, Math.PI * 0.8, Math.PI * 2.2);
            this.ctx.fill();
            this.ctx.fillRect(px - ts * 0.18, py - ts * 0.16, ts * 0.22, ts * 0.09);
          }
        }

        if (nameLabel) {
          this.drawReadableBadge(nameLabel, px, py - ts * 0.46, {
            color: "#0f172a",
            bg: "rgba(255, 255, 255, 0.92)",
            border: "#cbd5e1"
          });
        }
      };

      const drawKitchenCounter = (c, r, align) => {
        const dx = c * ts;
        const dy = r * ts;
        const h = Math.floor(ts / 2);

        if (!align) {
          if (c === this.mapCols - 1) align = "right";
          else if (c === 0) align = "left";
          else if (r === this.mapRows - 1) align = "bottom";
          else align = "top";
        }

        if (align === "right") {
          // Full length side (ts) runs vertically along right wall
          this.ctx.fillStyle = "#f1f5f9";
          this.drawPathRect(dx + h + 2, dy + 2, h - 4, ts - 4, 4);
          this.ctx.fill();
          this.ctx.strokeStyle = "#cbd5e1";
          this.ctx.lineWidth = 1.5;
          this.drawPathRect(dx + h + 2, dy + 2, h - 4, ts - 4, 4);
          this.ctx.stroke();

          // Marble surface
          this.ctx.fillStyle = "#ffffff";
          this.drawPathRect(dx + h + 4, dy + 4, h - 8, ts - 8, 3);
          this.ctx.fill();

          // Marble veining
          this.ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + h + 6, dy + 8);
          this.ctx.lineTo(dx + h + 12, dy + 16);
          this.ctx.lineTo(dx + h + 9, dy + 24);
          this.ctx.moveTo(dx + h + 7, dy + ts - 18);
          this.ctx.lineTo(dx + h + 13, dy + ts - 10);
          this.ctx.stroke();

          // Nickel Handle facing room (left side)
          this.ctx.fillStyle = "#64748b";
          this.ctx.fillRect(dx + h + 1, dy + ts / 2 - 5, 2, 10);

        } else if (align === "left") {
          // Full length side (ts) runs vertically along left wall
          this.ctx.fillStyle = "#f1f5f9";
          this.drawPathRect(dx + 2, dy + 2, h - 4, ts - 4, 4);
          this.ctx.fill();
          this.ctx.strokeStyle = "#cbd5e1";
          this.ctx.lineWidth = 1.5;
          this.drawPathRect(dx + 2, dy + 2, h - 4, ts - 4, 4);
          this.ctx.stroke();

          // Marble surface
          this.ctx.fillStyle = "#ffffff";
          this.drawPathRect(dx + 4, dy + 4, h - 8, ts - 8, 3);
          this.ctx.fill();

          // Marble veining
          this.ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + 6, dy + 8);
          this.ctx.lineTo(dx + 12, dy + 16);
          this.ctx.lineTo(dx + 9, dy + 24);
          this.ctx.moveTo(dx + 7, dy + ts - 18);
          this.ctx.lineTo(dx + 13, dy + ts - 10);
          this.ctx.stroke();

          // Nickel Handle facing room (right side)
          this.ctx.fillStyle = "#64748b";
          this.ctx.fillRect(dx + h - 3, dy + ts / 2 - 5, 2, 10);

        } else if (align === "bottom") {
          // Full length side (ts) runs horizontally along bottom wall
          this.ctx.fillStyle = "#f1f5f9";
          this.drawPathRect(dx + 2, dy + h + 2, ts - 4, h - 4, 4);
          this.ctx.fill();
          this.ctx.strokeStyle = "#cbd5e1";
          this.ctx.lineWidth = 1.5;
          this.drawPathRect(dx + 2, dy + h + 2, ts - 4, h - 4, 4);
          this.ctx.stroke();

          // Marble surface
          this.ctx.fillStyle = "#ffffff";
          this.drawPathRect(dx + 4, dy + h + 4, ts - 8, h - 8, 3);
          this.ctx.fill();

          // Marble veining
          this.ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + 8, dy + h + 6);
          this.ctx.lineTo(dx + 16, dy + h + 10);
          this.ctx.lineTo(dx + 24, dy + h + 8);
          this.ctx.moveTo(dx + ts - 18, dy + h + 7);
          this.ctx.lineTo(dx + ts - 10, dy + h + 11);
          this.ctx.stroke();

          // Nickel Handle facing room (top side)
          this.ctx.fillStyle = "#64748b";
          this.ctx.fillRect(dx + ts / 2 - 5, dy + h + 1, 10, 2);

        } else {
          // Full length side (ts) runs horizontally along top wall
          this.ctx.fillStyle = "#f1f5f9";
          this.drawPathRect(dx + 2, dy + 2, ts - 4, h - 4, 4);
          this.ctx.fill();
          this.ctx.strokeStyle = "#cbd5e1";
          this.ctx.lineWidth = 1.5;
          this.drawPathRect(dx + 2, dy + 2, ts - 4, h - 4, 4);
          this.ctx.stroke();

          // Marble surface
          this.ctx.fillStyle = "#ffffff";
          this.drawPathRect(dx + 4, dy + 4, ts - 8, h - 8, 3);
          this.ctx.fill();

          // Marble veining
          this.ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + 8, dy + 6);
          this.ctx.lineTo(dx + 16, dy + 10);
          this.ctx.lineTo(dx + 24, dy + 8);
          this.ctx.moveTo(dx + ts - 18, dy + 7);
          this.ctx.lineTo(dx + ts - 10, dy + 11);
          this.ctx.stroke();

          // Nickel Handle facing room (bottom side)
          this.ctx.fillStyle = "#64748b";
          this.ctx.fillRect(dx + ts / 2 - 5, dy + h - 3, 10, 2);
        }
      };

      const drawCloset = (c, r) => {
        const dx = c * ts;
        const dy = r * ts;
        this.ctx.fillStyle = "#78350f";
        this.ctx.fillRect(dx + 2, dy + 2, ts - 4, ts - 4);
        this.ctx.fillStyle = "#92400e";
        this.ctx.fillRect(dx + 4, dy + 4, ts/2 - 5, ts - 8);
        this.ctx.fillRect(dx + ts/2 + 1, dy + 4, ts/2 - 5, ts - 8);
        // Gold handles
        this.ctx.fillStyle = "#fbbf24";
        this.ctx.fillRect(dx + ts/2 - 3, dy + ts/2 - 3, 2, 6);
        this.ctx.fillRect(dx + ts/2 + 1, dy + ts/2 - 3, 2, 6);
      };

      const drawWaterCooler = (c, r) => {
        const dx = c * ts;
        const dy = r * ts;
        // White Base
        this.ctx.fillStyle = "#f8fafc";
        this.ctx.fillRect(dx + 10, dy + 14, ts - 20, ts - 18);
        this.ctx.strokeStyle = "#cbd5e1";
        this.ctx.strokeRect(dx + 10, dy + 14, ts - 20, ts - 18);
        // Translucent Blue Water Jug resting securely on dispenser
        this.ctx.fillStyle = "rgba(2, 132, 199, 0.85)";
        this.ctx.beginPath();
        this.ctx.arc(dx + ts/2, dy + 15, 9, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = "#ffffff";
        this.ctx.fillRect(dx + ts/2 - 4, dy + 11, 8, 2); // Highlight
        // Taps
        this.ctx.fillStyle = "#dc2626"; // Hot tap
        this.ctx.fillRect(dx + ts/2 - 5, dy + 22, 3, 4);
        this.ctx.fillStyle = "#0284c7"; // Cold tap
        this.ctx.fillRect(dx + ts/2 + 2, dy + 22, 3, 4);
      };

      const drawShredder = (c, r) => {
        const dx = c * ts;
        const dy = r * ts;
        // Metallic shredder body
        this.ctx.fillStyle = "#334155";
        this.ctx.fillRect(dx + 4, dy + 4, ts - 8, ts - 8);
        this.ctx.strokeStyle = "#64748b";
        this.ctx.strokeRect(dx + 4, dy + 4, ts - 8, ts - 8);
        // Shred bin window
        this.ctx.fillStyle = "rgba(203, 213, 225, 0.4)";
        this.ctx.fillRect(dx + 8, dy + 16, ts - 16, ts - 22);
        // Paper slot
        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(dx + 8, dy + 8, ts - 16, 3);
        // Green LED
        this.ctx.fillStyle = "#10b981";
        this.ctx.beginPath();
        this.ctx.arc(dx + ts - 8, dy + 7, 2, 0, Math.PI * 2);
        this.ctx.fill();
      };

      const drawFridge = (c, r) => {
        const dx = c * ts;
        const dy = r * ts;
        this.ctx.fillStyle = "#94a3b8";
        this.ctx.fillRect(dx + 4, dy + 4, ts - 8, ts - 8);
        this.ctx.strokeStyle = "#475569";
        this.ctx.strokeRect(dx + 4, dy + 4, ts - 8, ts - 8);

        if (this.fridgeAnimTimer > 0 && this.activeFridgePos && this.activeFridgePos.gx === c && this.activeFridgePos.gy === r) {
          // Open door showing illuminated interior
          this.ctx.fillStyle = "#fef08a";
          this.ctx.fillRect(dx + 6, dy + 6, ts - 12, ts - 12);
          this.ctx.fillStyle = "#ef4444";
          this.ctx.fillRect(dx + 8, dy + 10, 6, 8);
          this.ctx.fillStyle = "#10b981";
          this.ctx.fillRect(dx + 18, dy + 10, 6, 8);
        } else {
          // Closed doors
          this.ctx.fillStyle = "#e2e8f0";
          this.ctx.fillRect(dx + 6, dy + 6, ts - 12, ts/2 - 8);
          this.ctx.fillRect(dx + 6, dy + ts/2 + 2, ts - 12, ts/2 - 8);
          this.ctx.fillStyle = "#cbd5e1";
          this.ctx.fillRect(dx + ts - 10, dy + 10, 2, 8);
          this.ctx.fillRect(dx + ts - 10, dy + 24, 2, 8);
        }
      };

      const drawWhiteboard = (c, r, facingUp = false) => {
        const dx = c * ts;
        const dy = r * ts;

        if (facingUp) {
          // Board surface facing UP (at bottom of tile, facing upper room)
          this.ctx.fillStyle = "#ffffff";
          this.ctx.fillRect(dx + 4, dy + 14, ts - 8, ts - 16);
          this.ctx.strokeStyle = "#0284c7";
          this.ctx.lineWidth = 1.5;
          this.ctx.strokeRect(dx + 4, dy + 14, ts - 8, ts - 16);

          // Chart & Marker lines
          this.ctx.strokeStyle = "#dc2626";
          this.ctx.lineWidth = 1.5;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + 8, dy + 26);
          this.ctx.lineTo(dx + 14, dy + 20);
          this.ctx.lineTo(dx + 20, dy + 24);
          this.ctx.lineTo(dx + 26, dy + 18);
          this.ctx.stroke();

          // Tripod legs extending UP towards top of tile
          this.ctx.strokeStyle = "#78350f";
          this.ctx.lineWidth = 2.5;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + ts/2, dy + 14);
          this.ctx.lineTo(dx + 4, dy + 4);
          this.ctx.moveTo(dx + ts/2, dy + 14);
          this.ctx.lineTo(dx + ts - 4, dy + 4);
          this.ctx.stroke();
        } else {
          // Board surface facing DOWN (at top of tile, facing lower room)
          this.ctx.fillStyle = "#ffffff";
          this.ctx.fillRect(dx + 4, dy + 4, ts - 8, ts - 16);
          this.ctx.strokeStyle = "#0284c7";
          this.ctx.lineWidth = 1.5;
          this.ctx.strokeRect(dx + 4, dy + 4, ts - 8, ts - 16);

          // Chart & Marker lines
          this.ctx.strokeStyle = "#2563eb";
          this.ctx.lineWidth = 1.5;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + 8, dy + 16);
          this.ctx.lineTo(dx + 14, dy + 10);
          this.ctx.lineTo(dx + 20, dy + 14);
          this.ctx.lineTo(dx + 26, dy + 8);
          this.ctx.stroke();

          // Tripod legs extending DOWN towards bottom of tile
          this.ctx.strokeStyle = "#78350f";
          this.ctx.lineWidth = 2.5;
          this.ctx.beginPath();
          this.ctx.moveTo(dx + ts/2, dy + ts - 12);
          this.ctx.lineTo(dx + 4, dy + ts - 2);
          this.ctx.moveTo(dx + ts/2, dy + ts - 12);
          this.ctx.lineTo(dx + ts - 4, dy + ts - 2);
          this.ctx.stroke();
        }
      };

      // 3. Render Tier-Specific Graphics
      if (this.currentTier === 1) {
        // Desks
        [{c:1,r:1}, {c:5,r:1}, {c:9,r:1}].forEach(d => drawDeskTile(d.c, d.r, true, "up"));
        [{c:1,r:7}, {c:5,r:7}, {c:9,r:7}].forEach(d => drawDeskTile(d.c, d.r, true, "down"));

        // Seated Coworkers & User with diverse skin tones & hairstyles
        drawChair(1, 2);
        drawSeatedPerson(5, 2, "#db2777", "#78350f", "long", "Alex", "#e0ac69", "up");
        drawSeatedPerson(9, 2, "#7c3aed", "#1e293b", "curly", "Morgan", "#8d5524", "up");
        drawSeatedPerson(1, 6, "#d97706", "#78350f", "short", "Jordan", "#c68642", "down");
        drawSeatedPerson(5, 6, "#059669", "#1e293b", "short", "Sam", "#5c3818", "down");
        drawSeatedPerson(9, 6, "#0284c7", "#f59e0b", "long", "Casey", "#fcd34d", "down");

        drawWaterCooler(12, 1);
        drawWhiteboard(13, 4);
        drawShredder(13, 7);

      } else if (this.currentTier === 2) {
        [{c:1,r:1},{c:2,r:1}, {c:6,r:1},{c:7,r:1}].forEach(d => drawDeskTile(d.c, d.r, true, "up"));
        [{c:6,r:7},{c:7,r:7}, {c:11,r:7},{c:12,r:7}].forEach(d => drawDeskTile(d.c, d.r, true, "down"));

        drawChair(1.5, 2);
        drawSeatedPerson(6.5, 2, "#7c3aed", "#78350f", "curly", "Taylor", "#e0ac69", "up");
        drawSeatedPerson(6.5, 6, "#0284c7", "#1e293b", "short", "Morgan", "#8d5524", "down");
        drawSeatedPerson(11.5, 6, "#059669", "#f59e0b", "long", "Riley", "#c68642", "down");

        drawWaterCooler(0, 7);
        drawKitchenCounter(1, 8, "bottom");
        drawKitchenCounter(2, 8, "bottom");

        drawWhiteboard(11, 0);
        drawShredder(13, 3);

      } else if (this.currentTier === 3) {
        drawDeskTile(1, 1, false);
        drawDeskTile(2, 1, true, "up");
        drawDeskTile(1, 2, true, "left");
        drawDeskTile(1, 3, false);

        drawDeskTile(11, 1, true, "up");
        drawDeskTile(12, 1, false);
        drawDeskTile(12, 2, true, "right");
        drawDeskTile(12, 3, false);

        drawCloset(4, 1);
        drawCloset(9, 1);

        drawChair(2, 2);
        drawSeatedPerson(11, 2, "#059669", "#78350f", "short", "Sr. Analyst", "#8d5524", "up");

        drawDeskTile(6, 7, true, "up");
        drawDeskTile(7, 7, true, "up");
        drawSeatedPerson(6.5, 8, "#2563eb", "#1e293b", "short", "Receptionist", "#e0ac69", "up");

        drawWhiteboard(0, 6);
        drawShredder(2, 8);

        drawFridge(12, 6);
        drawKitchenCounter(13, 7, "right");
        drawWaterCooler(11, 8);
        drawKitchenCounter(13, 8, "right");

      } else if (this.currentTier === 4) {
        drawShredder(2, 0);

        [{c:1,r:2},{c:1,r:3},{c:1,r:4}].forEach(d => drawDeskTile(d.c, d.r, d.r === 3, "left"));
        drawSeatedPerson(2, 3, "#d97706", "#78350f", "short", "Receptionist", "#c68642", "left");

        drawCloset(5, 1);
        drawWaterCooler(6, 1);
        drawFridge(7, 1);

        const vpC = [{c:10,r:2},{c:11,r:2}, {c:10,r:3}, {c:10,r:4}, {c:10,r:5}, {c:10,r:6},{c:11,r:6}];
        vpC.forEach(d => {
          const isMiddleVertical = (d.c === 10 && d.r >= 3 && d.r <= 5);
          drawDeskTile(d.c, d.r, isMiddleVertical, "left");
        });
        drawChair(11, 4);

        drawWhiteboard(6, 7, true);

      } else if (this.currentTier === 5) {
        const caioC = [{c:1,r:1},{c:2,r:1}, {c:2,r:2},{c:2,r:3},{c:2,r:4},{c:2,r:5},{c:2,r:6}, {c:1,r:7},{c:2,r:7}];
        caioC.forEach(d => {
          const isMiddleVertical = (d.c === 2 && d.r >= 3 && d.r <= 5);
          drawDeskTile(d.c, d.r, isMiddleVertical, "left");
        });
        drawChair(1, 4);

        drawWhiteboard(5, 0, false);

        // 1. Executive 3-Box Leather Sofa (Row 2: Cols 6, 7, 8)
        const sX = 6 * ts + 2;
        const sY = 2 * ts + 2;
        const sW = 3 * ts - 4;
        const sH = ts - 4;

        // Soft Drop Shadow
        this.ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        this.drawPathRect(sX + 2, sY + 4, sW, sH, 10);
        this.ctx.fill();

        // Outer Saddle Leather Sofa Frame
        this.ctx.fillStyle = "#78350f";
        this.drawPathRect(sX, sY, sW, sH, 10);
        this.ctx.fill();
        this.ctx.strokeStyle = "#451a03";
        this.ctx.lineWidth = 2;
        this.drawPathRect(sX, sY, sW, sH, 10);
        this.ctx.stroke();

        // Back Cushion along top edge of sofa frame
        this.ctx.fillStyle = "#92400e";
        this.drawPathRect(sX + 3, sY + 3, sW - 6, 11, 4);
        this.ctx.fill();
        this.ctx.fillStyle = "#d97706";
        this.drawPathRect(sX + 5, sY + 4, sW - 10, 4, 2);
        this.ctx.fill();

        // Left & Right Padded Armrests
        // Left Armrest
        this.ctx.fillStyle = "#92400e";
        this.drawPathRect(sX + 3, sY + 3, 8, sH - 6, 3);
        this.ctx.fill();
        this.ctx.fillStyle = "#b45309";
        this.drawPathRect(sX + 5, sY + 5, 4, sH - 10, 2);
        this.ctx.fill();

        // Right Armrest
        this.ctx.fillStyle = "#92400e";
        this.drawPathRect(sX + sW - 11, sY + 3, 8, sH - 6, 3);
        this.ctx.fill();
        this.ctx.fillStyle = "#b45309";
        this.drawPathRect(sX + sW - 9, sY + 5, 4, sH - 10, 2);
        this.ctx.fill();

        // 3 Individual Seat Cushions across Cols 6, 7, 8
        const seatAreaW = sW - 24;
        const cushionW = (seatAreaW - 4) / 3;

        for (let i = 0; i < 3; i++) {
          const cx = sX + 12 + i * (cushionW + 2);
          const cy = sY + 15;
          const ch = sH - 18;

          this.ctx.fillStyle = "#d97706";
          this.drawPathRect(cx, cy, cushionW, ch, 4);
          this.ctx.fill();

          this.ctx.fillStyle = "#f59e0b";
          this.drawPathRect(cx + 2, cy + 2, cushionW - 4, ch - 4, 3);
          this.ctx.fill();

          this.ctx.strokeStyle = "#b45309";
          this.ctx.lineWidth = 1;
          this.drawPathRect(cx + 1, cy + 1, cushionW - 2, ch - 2, 3);
          this.ctx.stroke();
        }

        // Helper to draw Modern Tempered Glass & Chrome Table
        const drawGlassCoffeeTable = (c, r, hasMug = true) => {
          const tblX = c * ts + 4;
          const tblY = r * ts + 6;
          const tblW = ts - 8;
          const tblH = ts - 12;

          // Shadow & Chrome Base
          this.ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
          this.drawPathRect(tblX + 2, tblY + 4, tblW, tblH, 8);
          this.ctx.fill();
          this.ctx.fillStyle = "#64748b";
          this.drawPathRect(tblX, tblY, tblW, tblH, 8);
          this.ctx.fill();

          // Tempered Blue Glass Top
          this.ctx.fillStyle = "rgba(186, 230, 253, 0.75)";
          this.drawPathRect(tblX + 3, tblY + 3, tblW - 6, tblH - 6, 6);
          this.ctx.fill();
          this.ctx.strokeStyle = "#38bdf8";
          this.ctx.lineWidth = 1.5;
          this.drawPathRect(tblX + 3, tblY + 3, tblW - 6, tblH - 6, 6);
          this.ctx.stroke();

          // Glass Sheen Reflection Highlights
          this.ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          this.ctx.lineWidth = 1.5;
          this.ctx.beginPath();
          this.ctx.moveTo(tblX + 8, tblY + 6);
          this.ctx.lineTo(tblX + 18, tblY + 16);
          this.ctx.moveTo(tblX + 14, tblY + 6);
          this.ctx.lineTo(tblX + 22, tblY + 14);
          this.ctx.stroke();

          if (hasMug) {
            // Coffee Mug
            this.ctx.fillStyle = "#ffffff";
            this.ctx.beginPath();
            this.ctx.arc(tblX + tblW - 10, tblY + tblH - 10, 3.5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillStyle = "#78350f";
            this.ctx.beginPath();
            this.ctx.arc(tblX + tblW - 10, tblY + tblH - 10, 2.3, 0, Math.PI * 2);
            this.ctx.fill();
          }
        };

        // 2. Modern Glass & Chrome Side Table (Col 9, Row 2)
        drawGlassCoffeeTable(9, 2, true);

        // 3. Modern Glass & Chrome Center Table (Col 7, Row 3)
        drawGlassCoffeeTable(7, 3, false);

        // 4. Executive Padded Leather Armchairs (Cols 6 & 8, Row 4) - Facing UP toward sofa & center table
        [6, 8].forEach(c => {
          const acX = c * ts + 4;
          const acY = 4 * ts + 4;
          const acW = ts - 8;
          const acH = ts - 8;

          // Drop Shadow
          this.ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
          this.drawPathRect(acX + 2, acY + 3, acW, acH, 10);
          this.ctx.fill();

          // Outer Leather Shell
          this.ctx.fillStyle = "#78350f";
          this.drawPathRect(acX, acY, acW, acH, 10);
          this.ctx.fill();
          this.ctx.strokeStyle = "#451a03";
          this.ctx.lineWidth = 1.5;
          this.drawPathRect(acX, acY, acW, acH, 10);
          this.ctx.stroke();

          // Back Cushion (along BOTTOM edge of chair, facing UP)
          this.ctx.fillStyle = "#92400e";
          this.drawPathRect(acX + 3, acY + acH - 13, acW - 6, 10, 4);
          this.ctx.fill();
          this.ctx.fillStyle = "#d97706";
          this.drawPathRect(acX + 5, acY + acH - 11, acW - 10, 3, 2);
          this.ctx.fill();

          // Left & Right Padded Armrests
          this.ctx.fillStyle = "#92400e";
          this.drawPathRect(acX + 2, acY + 3, 7, acH - 8, 3);
          this.ctx.fill();
          this.drawPathRect(acX + acW - 9, acY + 3, 7, acH - 8, 3);
          this.ctx.fill();

          this.ctx.fillStyle = "#b45309";
          this.drawPathRect(acX + 4, acY + 5, 3, acH - 12, 2);
          this.ctx.fill();
          this.drawPathRect(acX + acW - 7, acY + 5, 3, acH - 12, 2);
          this.ctx.fill();

          // Plush Center Seat Cushion (positioned towards the TOP, facing UP)
          const scX = acX + 10;
          const scY = acY + 4;
          const scW = acW - 20;
          const scH = acH - 18;

          this.ctx.fillStyle = "#d97706";
          this.drawPathRect(scX, scY, scW, scH, 4);
          this.ctx.fill();

          this.ctx.fillStyle = "#f59e0b";
          this.drawPathRect(scX + 2, scY + 2, scW - 4, scH - 4, 3);
          this.ctx.fill();

          this.ctx.strokeStyle = "#b45309";
          this.ctx.lineWidth = 1;
          this.drawPathRect(scX + 1, scY + 1, scW - 2, scH - 2, 3);
          this.ctx.stroke();
        });

        // Swung-Open Executive Door Frame & Panel with Gold Doorknob (Col 13, Row 1)
        const doorX = 13 * ts;
        const doorY = 1 * ts;

        // Door Jamb / Hinge Frame at right wall
        this.ctx.fillStyle = "#451a03";
        this.ctx.fillRect(doorX + ts - 6, doorY + 2, 4, ts - 4);

        // Open Doorway Threshold Interior Shadow
        this.ctx.fillStyle = "#0f172a";
        this.ctx.fillRect(doorX + ts - 10, doorY + 4, 4, ts - 8);

        // Swung-Open Door Panel (Angled into room from right wall hinge)
        this.ctx.beginPath();
        this.ctx.moveTo(doorX + ts - 6, doorY + 4);         // Top Hinge
        this.ctx.lineTo(doorX + ts - 22, doorY + 12);        // Top-Left corner of swung door
        this.ctx.lineTo(doorX + ts - 22, doorY + ts - 6);    // Bottom-Left corner of swung door
        this.ctx.lineTo(doorX + ts - 6, doorY + ts - 2);     // Bottom Hinge
        this.ctx.closePath();

        this.ctx.fillStyle = "#78350f";
        this.ctx.fill();
        this.ctx.strokeStyle = "#451a03";
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Wood Panel Inset Molding on Swung Door
        this.ctx.fillStyle = "#92400e";
        this.ctx.beginPath();
        this.ctx.moveTo(doorX + ts - 8, doorY + 8);
        this.ctx.lineTo(doorX + ts - 19, doorY + 14);
        this.ctx.lineTo(doorX + ts - 19, doorY + ts - 10);
        this.ctx.lineTo(doorX + ts - 8, doorY + ts - 6);
        this.ctx.closePath();
        this.ctx.fill();

        // Polished Brass Doorknob (Located on swung-open door edge facing room)
        const knobX = doorX + ts - 20;
        const knobY = doorY + ts / 2;

        // Doorknob Base Plate / Rose
        this.ctx.fillStyle = "#d97706";
        this.ctx.beginPath();
        this.ctx.arc(knobX + 2, knobY, 3, 0, Math.PI * 2);
        this.ctx.fill();

        // Metallic Gold Doorknob Sphere
        this.ctx.fillStyle = "#fbbf24";
        this.ctx.beginPath();
        this.ctx.arc(knobX, knobY, 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = "#78350f";
        this.ctx.lineWidth = 1;
        this.ctx.stroke();

        // Doorknob Highlight Sheen
        this.ctx.fillStyle = "#ffffff";
        this.ctx.beginPath();
        this.ctx.arc(knobX - 1.2, knobY - 1.2, 1.3, 0, Math.PI * 2);
        this.ctx.fill();

        // In-world Putting green - ONE SINGLE CONNECTED STRIP
        const pgX = 13 * ts + 4;
        const pgY = 3 * ts + 2;
        const pgW = ts - 8;
        const pgH = ts * 3 - 4;

        this.ctx.fillStyle = "#15803d";
        this.drawPathRect(pgX, pgY, pgW, pgH, 10);
        this.ctx.fill();

        this.ctx.strokeStyle = "#86efac";
        this.ctx.lineWidth = 2;
        this.drawPathRect(pgX, pgY, pgW, pgH, 10);
        this.ctx.stroke();

        // Dashed putting lane center guide line
        this.ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        this.ctx.lineWidth = 1.5;
        this.ctx.setLineDash([4, 4]);
        this.ctx.beginPath();
        this.ctx.moveTo(pgX + pgW / 2, pgY + 14);
        this.ctx.lineTo(pgX + pgW / 2, pgY + pgH - 14);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Hole & Flag at top of putting green
        const holeX = 13 * ts + ts / 2;
        const holeY = 3 * ts + 14;

        this.ctx.fillStyle = "#0f172a";
        this.ctx.beginPath();
        this.ctx.arc(holeX, holeY, 4.5, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.strokeStyle = "#ffffff";
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(holeX, holeY);
        this.ctx.lineTo(holeX, holeY - 10);
        this.ctx.stroke();

        this.ctx.fillStyle = "#dc2626";
        this.ctx.beginPath();
        this.ctx.moveTo(holeX, holeY - 10);
        this.ctx.lineTo(holeX + 9, holeY - 6);
        this.ctx.lineTo(holeX, holeY - 2);
        this.ctx.fill();

        drawCloset(5, 8);
        drawCloset(6, 8);
        drawWaterCooler(8, 8);
        drawKitchenCounter(9, 8, "bottom");
        drawKitchenCounter(10, 8, "bottom");
        drawKitchenCounter(11, 8, "bottom");
        drawFridge(12, 8);
      }

      // 4. Draw Active Moving Player Avatar
      this.drawPlayerAvatar();

      // 5. Particle Effects (Shredder, Water, Whiteboard)
      this.shredderParticles.forEach(p => {
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rot);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        this.ctx.restore();
      });

      this.waterParticles.forEach(p => {
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.alpha;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1.0;
      });

      this.whiteboardParticles.forEach(p => {
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      });

    } catch (e) {
      console.error("Render loop error:", e);
    }
  }

  drawPlayerAvatar() {
    if (!this.ctx) return;
    const ts = this.tileSize || 48;

    if (!this.avatar) {
      this.avatar = { gridX: 1, gridY: 3, pixelX: 1 * ts, pixelY: 3 * ts, targetX: 1 * ts, targetY: 3 * ts, speed: 4, direction: "down", isWalking: false, stepFrame: 0, path: [] };
    }

    if (typeof this.avatar.gridX !== "number" || isNaN(this.avatar.gridX)) this.avatar.gridX = 1;
    if (typeof this.avatar.gridY !== "number" || isNaN(this.avatar.gridY)) this.avatar.gridY = 3;
    if (typeof this.avatar.pixelX !== "number" || isNaN(this.avatar.pixelX)) this.avatar.pixelX = this.avatar.gridX * ts;
    if (typeof this.avatar.pixelY !== "number" || isNaN(this.avatar.pixelY)) this.avatar.pixelY = this.avatar.gridY * ts;
    if (typeof this.avatar.targetX !== "number" || isNaN(this.avatar.targetX)) this.avatar.targetX = this.avatar.pixelX;
    if (typeof this.avatar.targetY !== "number" || isNaN(this.avatar.targetY)) this.avatar.targetY = this.avatar.pixelY;

    const px = this.avatar.pixelX + ts / 2;
    const py = this.avatar.pixelY + ts / 2;

    const skinColor = "#fcd34d"; // Yellow skin tone
    const hairColor = (this.avatarConfig && this.avatarConfig.hair) ? this.avatarConfig.hair : "#331800";
    const hairStyle = (this.avatarConfig && this.avatarConfig.hairStyle) ? this.avatarConfig.hairStyle : "short";
    const suitColor = (this.avatarConfig && this.avatarConfig.suit) ? this.avatarConfig.suit : "#1e293b";
    const clothingStyle = (this.avatarConfig && this.avatarConfig.clothingStyle) ? this.avatarConfig.clothingStyle : "suit";
    const name = (this.avatarConfig && this.avatarConfig.name) ? this.avatarConfig.name : "Player";

    const bounce = this.avatar.isWalking ? Math.sin(this.avatar.stepFrame * 2) * 2 : 0;
    const legOffset = this.avatar.isWalking ? Math.sin(this.avatar.stepFrame * 2) * 4 : 0;

    const bodyR = ts * 0.27;
    const headR = ts * 0.19;
    const eyeR = Math.max(2.0, ts * 0.04);

    // Shadow
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + ts * 0.30, ts * 0.28, ts * 0.10, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Back Hair (for long hair style - smooth rounded cape behind shoulders)
    if (hairStyle === "long") {
      this.ctx.fillStyle = hairColor;
      this.ctx.beginPath();
      this.ctx.ellipse(px, py + ts * 0.12 + bounce, ts * 0.22, ts * 0.26, 0, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Legs / Pants / Skirt
    const legW = ts * 0.10;
    const legH = ts * 0.18;

    if (clothingStyle === "dress") {
      // Skirt shape
      this.ctx.fillStyle = suitColor;
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.22, py + ts * 0.26);
      this.ctx.lineTo(px - ts * 0.14, py + ts * 0.06 + bounce);
      this.ctx.lineTo(px + ts * 0.14, py + ts * 0.06 + bounce);
      this.ctx.lineTo(px + ts * 0.22, py + ts * 0.26);
      this.ctx.closePath();
      this.ctx.fill();

      // Legs under skirt
      this.ctx.fillStyle = skinColor;
      this.ctx.fillRect(px - ts * 0.10 + legOffset, py + ts * 0.20, legW * 0.8, legH * 0.6);
      this.ctx.fillRect(px + ts * 0.03 - legOffset, py + ts * 0.20, legW * 0.8, legH * 0.6);

      // Shoes
      this.ctx.fillStyle = "#0f172a";
      this.ctx.fillRect(px - ts * 0.11 + legOffset, py + ts * 0.28, legW, ts * 0.06);
      this.ctx.fillRect(px + ts * 0.02 - legOffset, py + ts * 0.28, legW, ts * 0.06);
    } else {
      // Pants
      this.ctx.fillStyle = "#0f172a";
      this.ctx.fillRect(px - ts * 0.14 + legOffset, py + ts * 0.16, legW, legH);
      this.ctx.fillRect(px + ts * 0.04 - legOffset, py + ts * 0.16, legW, legH);
    }

    // Main Body / Outfit Torso
    this.ctx.fillStyle = suitColor;
    this.ctx.beginPath();
    this.ctx.arc(px, py + ts * 0.04 + bounce, bodyR, 0, Math.PI * 2);
    this.ctx.fill();

    // Outfit Details
    if (clothingStyle === "casual") {
      // Sweater collar
      this.ctx.strokeStyle = "#ffffff";
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(px, py - ts * 0.04 + bounce, ts * 0.10, 0.2, Math.PI - 0.2);
      this.ctx.stroke();
    } else if (clothingStyle === "vest") {
      // White shirt V
      this.ctx.fillStyle = "#ffffff";
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.08, py - ts * 0.04 + bounce);
      this.ctx.lineTo(px, py + ts * 0.12 + bounce);
      this.ctx.lineTo(px + ts * 0.08, py - ts * 0.04 + bounce);
      this.ctx.closePath();
      this.ctx.fill();
      // Tie
      this.ctx.fillStyle = "#0284c7";
      this.ctx.fillRect(px - ts * 0.03, py + bounce, ts * 0.06, ts * 0.12);
    } else if (clothingStyle === "hoodie") {
      // Hood rim
      this.ctx.strokeStyle = "rgba(255,255,255,0.5)";
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(px, py - ts * 0.04 + bounce, ts * 0.12, 0.2, Math.PI - 0.2);
      this.ctx.stroke();

      // White Hoodie Drawstrings
      this.ctx.strokeStyle = "#ffffff";
      this.ctx.lineWidth = 1.8;
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.04, py + ts * 0.02 + bounce);
      this.ctx.lineTo(px - ts * 0.04, py + ts * 0.14 + bounce);
      this.ctx.moveTo(px + ts * 0.04, py + ts * 0.02 + bounce);
      this.ctx.lineTo(px + ts * 0.04, py + ts * 0.14 + bounce);
      this.ctx.stroke();

      // Drawstring Metal Tips
      this.ctx.fillStyle = "#cbd5e1";
      this.ctx.fillRect(px - ts * 0.05, py + ts * 0.13 + bounce, ts * 0.02, ts * 0.03);
      this.ctx.fillRect(px + ts * 0.03, py + ts * 0.13 + bounce, ts * 0.02, ts * 0.03);
    } else if (clothingStyle === "dress") {
      // Dress Neckline accent
      this.ctx.fillStyle = "#f8fafc";
      this.ctx.beginPath();
      this.ctx.arc(px, py - ts * 0.02 + bounce, ts * 0.08, 0, Math.PI);
      this.ctx.fill();
    } else {
      // Classic Suit Collar & Tie
      this.ctx.fillStyle = "#ffffff";
      this.ctx.fillRect(px - ts * 0.08, py - ts * 0.02 + bounce, ts * 0.16, ts * 0.12);
      this.ctx.fillStyle = "#2563eb";
      this.ctx.fillRect(px - ts * 0.04, py + ts * 0.02 + bounce, ts * 0.08, ts * 0.14);
    }

    // Head (Yellow Skin)
    this.ctx.fillStyle = skinColor;
    this.ctx.beginPath();
    this.ctx.arc(px, py - ts * 0.12 + bounce, headR, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = "#d97706";
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // Clear, Visible Eyes (direction sensitive)
    let eyeLeftX = px - ts * 0.07, eyeRightX = px + ts * 0.07, eyeY = py - ts * 0.12 + bounce;
    if (this.avatar.direction === "left") { eyeLeftX = px - ts * 0.12; eyeRightX = px - ts * 0.03; }
    else if (this.avatar.direction === "right") { eyeLeftX = px + ts * 0.03; eyeRightX = px + ts * 0.12; }
    else if (this.avatar.direction === "up") { eyeY = py - ts * 0.16 + bounce; }

    if (this.avatar.direction !== "up") {
      // Eye whites
      this.ctx.fillStyle = "#ffffff";
      this.ctx.beginPath();
      this.ctx.arc(eyeLeftX, eyeY, eyeR + 1, 0, Math.PI * 2);
      this.ctx.arc(eyeRightX, eyeY, eyeR + 1, 0, Math.PI * 2);
      this.ctx.fill();
      // Pupils
      this.ctx.fillStyle = "#0f172a";
      this.ctx.beginPath();
      this.ctx.arc(eyeLeftX, eyeY, eyeR, 0, Math.PI * 2);
      this.ctx.arc(eyeRightX, eyeY, eyeR, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Front Hair Layer (Stylish, curved styles sitting well above eyes)
    this.ctx.fillStyle = hairColor;
    if (hairStyle === "bob") {
      // High Chic Top Bun / Updo
      this.ctx.beginPath();
      this.ctx.arc(px, py - ts * 0.31 + bounce, ts * 0.08, 0, Math.PI * 2);
      this.ctx.fill();

      // Smooth Updo Hairline
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.arc(px, py - ts * 0.12 + bounce, headR + 0.5, Math.PI * 0.95, Math.PI * 2.05);
      this.ctx.quadraticCurveTo(px, py - ts * 0.20 + bounce, px - ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.closePath();
      this.ctx.fill();

      // Soft side tucks
      this.ctx.beginPath();
      this.ctx.arc(px - ts * 0.18, py - ts * 0.12 + bounce, ts * 0.04, 0, Math.PI * 2);
      this.ctx.arc(px + ts * 0.18, py - ts * 0.12 + bounce, ts * 0.04, 0, Math.PI * 2);
      this.ctx.fill();
    } else if (hairStyle === "curly") {
      this.ctx.beginPath();
      this.ctx.arc(px - ts * 0.12, py - ts * 0.23 + bounce, ts * 0.09, 0, Math.PI * 2);
      this.ctx.arc(px, py - ts * 0.26 + bounce, ts * 0.10, 0, Math.PI * 2);
      this.ctx.arc(px + ts * 0.12, py - ts * 0.23 + bounce, ts * 0.09, 0, Math.PI * 2);
      this.ctx.arc(px - ts * 0.17, py - ts * 0.16 + bounce, ts * 0.07, 0, Math.PI * 2);
      this.ctx.arc(px + ts * 0.17, py - ts * 0.16 + bounce, ts * 0.07, 0, Math.PI * 2);
      this.ctx.fill();
    } else if (hairStyle === "long") {
      // Elegant Center-Parted Long Hair
      // Top Cap with V-Part
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.arc(px, py - ts * 0.12 + bounce, headR + 0.5, Math.PI * 0.96, Math.PI * 2.04);
      this.ctx.lineTo(px, py - ts * 0.18 + bounce);
      this.ctx.closePath();
      this.ctx.fill();

      // Left Front Strand (Framing cheek smoothly)
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.quadraticCurveTo(px - ts * 0.21, py + bounce, px - ts * 0.13, py + ts * 0.24);
      this.ctx.lineTo(px - ts * 0.18, py + ts * 0.24);
      this.ctx.quadraticCurveTo(px - ts * 0.24, py + bounce, px - ts * 0.20, py - ts * 0.14 + bounce);
      this.ctx.closePath();
      this.ctx.fill();

      // Right Front Strand (Framing cheek smoothly)
      this.ctx.beginPath();
      this.ctx.moveTo(px + ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.quadraticCurveTo(px + ts * 0.21, py + bounce, px + ts * 0.13, py + ts * 0.24);
      this.ctx.lineTo(px + ts * 0.18, py + ts * 0.24);
      this.ctx.quadraticCurveTo(px + ts * 0.24, py + bounce, px + ts * 0.20, py - ts * 0.14 + bounce);
      this.ctx.closePath();
      this.ctx.fill();
    } else {
      // Short Hair - Sleek side-swept crop
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.arc(px, py - ts * 0.12 + bounce, headR + 0.5, Math.PI * 0.90, Math.PI * 2.10);
      this.ctx.quadraticCurveTo(px, py - ts * 0.18 + bounce, px - ts * 0.18, py - ts * 0.14 + bounce);
      this.ctx.closePath();
      this.ctx.fill();

      // Soft tapered sideburns
      this.ctx.beginPath();
      this.ctx.moveTo(px - ts * 0.19, py - ts * 0.15 + bounce);
      this.ctx.lineTo(px - ts * 0.17, py - ts * 0.09 + bounce);
      this.ctx.lineTo(px - ts * 0.21, py - ts * 0.09 + bounce);
      this.ctx.closePath();
      this.ctx.fill();

      this.ctx.beginPath();
      this.ctx.moveTo(px + ts * 0.19, py - ts * 0.15 + bounce);
      this.ctx.lineTo(px + ts * 0.17, py - ts * 0.09 + bounce);
      this.ctx.lineTo(px + ts * 0.21, py - ts * 0.09 + bounce);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // Name badge above avatar
    this.drawReadableBadge(`${name}`, px, py - ts * 0.48 + bounce, {
      color: "#1e293b",
      bg: "rgba(255, 255, 255, 0.92)",
      border: "#2563eb"
    });
  }

  start() {
    const loop = () => {
      this.update();
      this.draw();
      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
  }
}

if (typeof window !== "undefined") {
  window.OfficeEngine = OfficeEngine;
}
if (typeof global !== "undefined") {
  global.OfficeEngine = OfficeEngine;
}
