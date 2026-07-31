# 🗂️ SOCHE AI Navigator 2026: Master Index & Architecture Catalog

> **Strategic Ohio Council for Higher Education (SOCHE) AI Navigator 2026**  
> *Complete Repository Index, Component Registry, Data Dictionary & File Sitemap*

---

## 📌 Executive Sitemap & Navigation Matrix

This document provides an exhaustive index of all source files, documentation, research papers, data schemas, software subsystems, and user interface components comprising the SOCHE AI Navigator 2026 repository.

```
                                  ┌───────────────────────────┐
                                  │   SOCHE REPOSITORY ROOT   │
                                  └─────────────┬─────────────┘
                                                │
       ┌──────────────────┬─────────────────────┼─────────────────────┬──────────────────┐
       │                  │                     │                     │                  │
┌──────┴──────┐    ┌──────┴──────┐       ┌──────┴──────┐       ┌──────┴──────┐    ┌──────┴──────┐
│ APPLICATION │    │ SIMULATION  │       │  DATA BANK  │       │ CORE GUIDES │    │ DEEP RESEARCH│
│   ENTRY     │    │   ENGINE    │       │ & SCENARIOS │       │ & PRINTABLE │    │   PAPERS    │
├─────────────┤    ├─────────────┤       ├─────────────┤       ├─────────────┤    ├─────────────┤
│ index.html  │    │ office.js   │       │ scenarios.js│       │ SOCHE Guide │    │ Research 1  │
│ styles.css  │    │ (Canvas2D)  │       │ (25 Levels, │       │ Student Gde │    │ Research 2  │
│ app.js      │    │             │       │ 50+ Alerts) │       │ Cheat Sheet │    │ Research 3  │
│ README.md   │    │             │       │             │       │ (Print PDF) │    │ Research 4  │
└─────────────┘    └─────────────┘       └─────────────┘       └─────────────┘    └─────────────┘
```

---

## 🗂️ 1. Master File Catalog

| File Name | Location | Primary Purpose | Tech Stack / Format |
| :--- | :--- | :--- | :--- |
| **[index.html](file:///c:/SOCHE/index.html)** | Root | Single Page Application (SPA) container hosting screens, canvas element, modals, header, and player HUD. | HTML5, Semantic Elements, SVG |
| **[styles.css](file:///c:/SOCHE/styles.css)** | Root | Master stylesheet defining CSS tokens, themes, glassmorphism modals, badges, canvas controls, and print styles. | Vanilla CSS3, Custom Variables |
| **[app.js](file:///c:/SOCHE/app.js)** | Root | Global application coordinator defining `window.SOCHE` and 8 fault-tolerant subsystems. | JavaScript (ES6+), Web Audio API |
| **[office.js](file:///c:/SOCHE/office.js)** | Root | 2D Canvas rendering engine, A* grid pathfinding, avatar sprite renderer, 5 office tier maps, and particle effects. | HTML5 2D Canvas, Pathfinding |
| **[scenarios.js](file:///c:/SOCHE/scenarios.js)** | Root | Data bank containing 5 Career Tracks, 25 Level definitions, 50+ decision scenarios, and promotion mini-exams. | JavaScript Data Structure |
| **[soche_ai_cheat_sheet.html](file:///c:/SOCHE/soche_ai_cheat_sheet.html)** | Root | Standalone 8.5x11 inch print-optimized student cheat sheet and prompt engineering reference guide. | HTML5, Print CSS Media Query |
| **[SOCHE_AI_Resource_Guide_2026.md](file:///c:/SOCHE/SOCHE_AI_Resource_Guide_2026.md)** | Root | Primary pedagogical text: *SOCHE AI Resource Guide 2026* authored by UD MIS Capstone Team SOCHE. | Markdown |
| **[SOCHE_AI_Student_Guide_and_Copilot.md](file:///c:/SOCHE/SOCHE_AI_Student_Guide_and_Copilot.md)** | Root | Concise student reference and copilot quick-start guide. | Markdown |
| **[README.md](file:///c:/SOCHE/README.md)** | Root | Complete project README covering features, architecture, setup instructions, career tracks, and gameplay guide. | Markdown |
| **[INDEX.md](file:///c:/SOCHE/INDEX.md)** | Root | Master repository sitemap, architectural component catalog, data dictionary, and file cross-reference index (this document). | Markdown |
| **[Deep Research 1.md](file:///c:/SOCHE/Deep Research 1.md)** | Root | Research paper: *AI Adoption & Governance in Enterprise Organizations*. | Markdown |
| **[Deep Research 2.md](file:///c:/SOCHE/Deep Research 2.md)** | Root | Research paper: *Prompt Engineering Architectures & Zero-Shot/Few-Shot Methodologies*. | Markdown |
| **[Deep Research 3.md](file:///c:/SOCHE/Deep Research 3.md)** | Root | Research paper: *Technical AI Tool Taxonomies & Security Sandboxing*. | Markdown |
| **[Deep Research 4.md](file:///c:/SOCHE/Deep Research 4.md)** | Root | Research paper: *Higher Education & Internship AI Competency Frameworks*. | Markdown |
| **[Reference Document.pdf](file:///c:/SOCHE/Reference Document.pdf)** | Root | Original PDF reference material for the SOCHE AI initiative. | PDF Document |

---

## ⚙️ 2. Subsystem Architecture Index (`window.SOCHE`)

The core application logic in [app.js](file:///c:/SOCHE/app.js) is partitioned into isolated, fault-tolerant subsystems under the global `window.SOCHE` namespace:

```
window.SOCHE
├── Audio         ──► Native Web Audio API sound synthesizer (effects & fanfare)
├── Screens       ──► SPA screen switcher, tab navigator, and modal triggers
├── SaveManager   ──► Browser LocalStorage state manager (soche_game_save_2026)
├── Avatar        ──► Custom avatar state & real-time canvas preview controller
├── Quest         ──► Career track engine, XP/health manager, and exam evaluator
├── Office        ──► Bridge interface connecting app state to office.js canvas engine
├── MiniGames     ──► Interactive station logic (Coffee, Shredder, Water Cooler, Whiteboard)
├── DevTools      ──► Developer debug helper utilities (level jump, scenario simulator)
└── Responsive    ──► Screen resizing observer & responsive canvas adapter
```

### Module Specifications

#### 1. `SOCHE.Audio`
* **File:** [app.js:L11](file:///c:/SOCHE/app.js#L11)
* **Methods:** `getContext()`, `play(type)`
* **Audio Types:** `"click"`, `"correct"`, `"wrong"`, `"drink"`, `"shred"`, `"alert_ready"`, `"fanfare"`
* **Dependencies:** None (Uses standard browser `AudioContext` / `webkitAudioContext`)

#### 2. `SOCHE.Screens`
* **File:** [app.js:L97](file:///c:/SOCHE/app.js#L97)
* **Methods:** `init()`, `show(screenElement)`, `switchCheatSheetTab(tabId)`, `openCheatSheetView(tabId)`
* **Managed Screens:** `#screen-cheat-sheet`, `#screen-track-selection`, `#screen-office`, `#screen-end`

#### 3. `SOCHE.SaveManager`
* **File:** [app.js:L394](file:///c:/SOCHE/app.js#L394)
* **Storage Key:** `soche_game_save_2026`
* **Methods:** `save(gameState, officeEngine, silent)`, `checkSavedQuest()`, `loadSavedQuest()`, `clearSave()`

#### 4. `SOCHE.Avatar`
* **File:** [app.js:L471](file:///c:/SOCHE/app.js#L471)
* **Config Keys:** `skin`, `hair`, `hairStyle`, `suit`, `clothingStyle`, `gender`, `accessory`
* **Methods:** `init()`, `bindEvents()`, `updatePreview()`, `getAvatarConfig()`

#### 5. `SOCHE.Quest`
* **File:** [app.js:L570](file:///c:/SOCHE/app.js#L570)
* **State Keys:** `currentTrack`, `level`, `xp`, `health`, `maxHealth`, `earnedBadges`, `solvedScenarioIds`
* **Methods:** `startTrack(trackId)`, `addXP(amount)`, `applyDamage(amount)`, `triggerAlert()`, `evaluateScenarioChoice(choiceIndex)`

#### 6. `SOCHE.Office`
* **File:** [app.js:L1138](file:///c:/SOCHE/app.js#L1138)
* **Methods:** `initEngine(canvasId)`, `updateTier(level)`, `triggerStationInteraction(stationId)`

#### 7. `SOCHE.MiniGames`
* **File:** [app.js:L1237](file:///c:/SOCHE/app.js#L1237)
* **Stations Handled:** `coffee_machine`, `shredder`, `water_cooler`, `whiteboard`, `computer`

---

## 🎨 3. Office Simulator Canvas Registry (`office.js`)

The 2D Office Simulator Engine in [office.js](file:///c:/SOCHE/office.js) manages rendering, pathfinding, player avatars, and interactive environment stations.

### 🏢 5 Upgradable Office Tiers Layout Map

| Tier Index | Career Rank | Office Name | Layout Size | Features |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | Level 1 (Intern) | Open Cubicle Space | 12 x 10 Tiles | Entry cubicle desk, small coffee maker, simple whiteboard. |
| **Tier 2** | Level 2 (Specialist) | Specialist Workstation | 14 x 11 Tiles | Expanded workstation, water cooler, dual monitors. |
| **Tier 3** | Level 3 (Manager) | Manager Corner Office | 16 x 12 Tiles | Corner glass office, high-end coffee bar, shredder, bookcase. |
| **Tier 4** | Level 4 (Director) | Executive Director Suite | 18 x 13 Tiles | Private suite, lounge area, executive desk, strategic whiteboard. |
| **Tier 5** | Level 5 (Chief Officer)| Penthouse C-Suite Command | 20 x 14 Tiles | Full penthouse, marble floor aesthetics, dual workstation command center. |

### 🛠️ Interactive Stations Grid Map

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CANVAS WORKPLACE STATIONS                       │
├─────────────────┬───────────────────┬──────────────────────────────────┤
│ Station Name    │ Station ID        │ Interaction Behavior             │
├─────────────────┼───────────────────┼──────────────────────────────────┤
│ Computer Desk   │ computer / pc     │ Triggers workplace scenario modal│
│ Coffee Bar      │ coffee_machine    │ Restores +25 HP (Steam particles)│
│ Paper Shredder  │ shredder          │ Destroys bad AI drafts (+10 XP)  │
│ Water Cooler    │ water_cooler      │ Networking governance tip (+15 XP)│
│ Strategy Board  │ whiteboard        │ Prompt architecture tool (+15 XP)│
│ Policy Bookcase │ bookcase          │ Opens SOCHE Resource Guide link  │
└─────────────────┴───────────────────┴──────────────────────────────────┘
```

---

## 📊 4. Data Schemas & Dictionary (`scenarios.js`)

### Career Track Schema
```json
{
  "id": "string",
  "name": "string",
  "icon": "SVG string",
  "description": "string",
  "levels": [
    {
      "level": "number (1-5)",
      "title": "string",
      "officeTier": "number (1-5)",
      "badge": "string"
    }
  ]
}
```

### Scenario Schema
```json
{
  "id": "string",
  "level": "number (1-5)",
  "title": "string",
  "description": "string",
  "citation": "SOCHE 2026 Section Reference",
  "choices": [
    {
      "text": "string",
      "isCorrect": "boolean",
      "feedback": "string",
      "xp": "number (optional)",
      "damage": "number (optional)"
    }
  ]
}
```

---

## 📚 5. Educational Content & Document Cross-Index

The pedagogical content in SOCHE AI Navigator 2026 is linked across documents as follows:

```
                          ┌──────────────────────────────────────┐
                          │   SOCHE AI Resource Guide 2026.md    │
                          └──────────────────┬───────────────────┘
                                             │
               ┌─────────────────────────────┼─────────────────────────────┐
               ▼                             ▼                             ▼
┌─────────────────────────────┐┌───────────────────────────┐┌────────────────────────────┐
│      SECTION 2: ETHICS      ││  SECTION 3: TAXONOMIES    ││  SECTION 4: PROMPT ENGRG   │
│ • Hallucination Verification││ • Writing & Copilot Tools ││ • Structured Frameworks    │
│ • PII & Data Confidentiality││ • Sandboxed Python Engines││ • Zero-Shot / Few-Shot     │
│ • Synthetic Media & IP      ││ • Voice AI & Agents       ││ • Role-Task-Constraint     │
└──────────────┬──────────────┘└─────────────┬─────────────┘└─────────────┬──────────────┘
               │                             │                            │
               └─────────────────────────────┼────────────────────────────┘
                                             │
                                             ▼
                                ┌──────────────────────────┐
                                │   SCENARIOS.JS DATABASE  │
                                │ • 50+ Workplace Scenarios│
                                │ • Policy Citations       │
                                └──────────────────────────┘
```

---

## 🖥️ 6. UI Component Screen Directory (`index.html`)

| Screen ID / Modal ID | Element Type | Description |
| :--- | :--- | :--- |
| `#screen-cheat-sheet` | `<section>` | Default Resource Hub screen hosting tabbed cheat sheet content. |
| `#screen-track-selection` | `<section>` | Career selection menu presenting all 5 career tracks and badges. |
| `#screen-office` | `<section>` | 2D Canvas office simulator screen displaying canvas and stats HUD. |
| `#screen-end` | `<section>` | Victory/completion screen celebrating career track mastery. |
| `#modal-scenario` | `<div>` | Dynamic modal pop-up displaying workplace AI alert choices. |
| `#modal-quiz` | `<div>` | Promotion mini-exam modal testing player knowledge. |
| `#modal-avatar` | `<div>` | Customizer modal for adjusting player hair, skin, and clothing. |
| `#modal-intro` | `<div>` | Game instructions and "How to Play" tutorial modal. |

---

## 🎨 7. Styling & Token Catalog (`styles.css`)

### Core CSS Custom Properties (Design System Tokens)
* `--color-primary-600`: `#2563eb` (SOCHE Blue)
* `--color-primary-700`: `#1d4ed8` (Deep Blue)
* `--color-accent`: `#0284c7` (Sky Blue)
* `--color-success`: `#059669` (Emerald Green)
* `--color-danger`: `#dc2626` (Alert Red)
* `--color-warning`: `#d97706` (Amber Yellow)
* `--color-bg-dark`: `#0f172a` (Slate Dark Header)
* `--color-surface`: `#ffffff` (Card Surface)

---

## 🔗 8. Document Reference Quick Links

* 📄 [SOCHE AI Resource Guide 2026](file:///c:/SOCHE/SOCHE_AI_Resource_Guide_2026.md)
* 📋 [SOCHE Student Guide & Copilot](file:///c:/SOCHE/SOCHE_AI_Student_Guide_and_Copilot.md)
* 🖨️ [Printable Student Cheat Sheet (8.5x11 PDF)](file:///c:/SOCHE/soche_ai_cheat_sheet.html)
* 📖 [Project README](file:///c:/SOCHE/README.md)
* 🔬 [Deep Research 1: Enterprise AI Adoption & Governance](file:///c:/SOCHE/Deep%20Research%201.md)
* 🔬 [Deep Research 2: Prompt Engineering Architectures](file:///c:/SOCHE/Deep%20Research%202.md)
* 🔬 [Deep Research 3: AI Tool Taxonomies & Sandboxing](file:///c:/SOCHE/Deep%20Research%3.md)
* 🔬 [Deep Research 4: Internship Competency Frameworks](file:///c:/SOCHE/Deep%20Research%4.md)
