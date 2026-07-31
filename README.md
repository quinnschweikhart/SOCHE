# 🌟 SOCHE AI Navigator 2026
> **Interactive 2D Office Simulator, Career Quest & AI Resource Guide Platform**  
> *Grounded in the Strategic Ohio Council for Higher Education (SOCHE) AI Resource Guide 2026*

[![SOCHE AI Resource Guide](https://img.shields.io/badge/SOCHE-AI%20Resource%20Guide%202026-2563EB?style=for-the-badge)](file:///c:/SOCHE/SOCHE_AI_Resource_Guide_2026.md)
[![Platform](https://img.shields.io/badge/Platform-Web%20%28HTML5%20%2F%20Canvas2D%20%2F%20ES6%2B%29-059669?style=for-the-badge)](file:///c:/SOCHE/index.html)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero%20External%20Libraries-7C3AED?style=for-the-badge)](#technical-architecture)
[![Printable Sheet](https://img.shields.io/badge/Printable%20Guide-8.5%20x%2011%20Inch%20PDF-D97706?style=for-the-badge)](file:///c:/SOCHE/soche_ai_cheat_sheet.html)

---

## 📋 Table of Contents
1. [Overview & Educational Purpose](#-overview--educational-purpose)
2. [Key Features](#-key-features)
3. [Technical Architecture](#-technical-architecture)
4. [File Directory Tree](#-file-directory-tree)
5. [Getting Started & Local Setup](#-getting-started--local-setup)
6. [Gameplay & User Guide](#-gameplay--user-guide)
7. [Career Tracks & Promotion Hierarchy](#-career-tracks--promotion-hierarchy)
8. [Educational & Governance Grounding](#-educational--governance-grounding)
9. [Developer & Extension Manual](#-developer--extension-manual)
10. [Credits & Citation](#-credits--citation)

---

## 🎯 Overview & Educational Purpose

**SOCHE AI Navigator 2026** is a gamified learning platform and interactive 2D office simulator designed to operationalize artificial intelligence literacy, ethics, governance, and prompt engineering for higher-education students, university interns, faculty, and early-career professionals across Ohio.

Developed as part of the **University of Dayton MIS Capstone (Team SOCHE 2026)**, the platform directly translates the empirical findings, ethical requirements, and technical taxonomies of the **SOCHE AI Resource Guide 2026** into an engaging, decision-driven workplace simulation.

### 💡 Core Pedagogical Objectives
* **Responsible Workplace AI Integration:** Learn when and how to leverage generative AI models without exposing confidential data or breaching organizational security.
* **Verification & Hallucination Defense:** Master mandatory fact-checking workflows for AI-generated text, data summaries, and code snippets.
* **Prompt Engineering Architecture:** Apply structured prompt methodologies (Role, Task, Context, Constraints, Format) to achieve deterministic, enterprise-grade AI outputs.
* **Synthetic Media & Copyright Governance:** Navigate modern intellectual property regulations, AI provenance tracking, and disclosure standards.
* **Career Alignment:** Experience real-world workplace scenarios across 5 distinct professional disciplines.

---

## ✨ Key Features

### 🏢 1. 2D Canvas Office Simulator Engine
* **A\* Pathfinding & Tile-Based Engine:** Click anywhere on the office floor to navigate your player avatar smoothly around furniture, walls, and interactive objects.
* **5 Upgradable Office Tiers:** Advance your career to automatically unlock increasingly luxurious work environments—from an *Intern Cubicle Desk* to a *Penthouse C-Suite Command Suite*.
* **Interactive Workplace Stations:**
  * 💻 **Computer Alert Station:** Solve active workplace AI scenarios and sit for promotion mini-exams.
  * ☕ **Coffee Machine:** Restore player health (+25 HP) with animated steam particles and drinking sound effects.
  * 📄 **Paper Shredder:** Destroy unverified or hallucinated AI drafts (+10 XP) with animated confetti particles.
  * 💧 **Water Cooler:** Network with colleagues to receive governance tips and advice (+15 XP).
  * 📋 **Whiteboard:** Diagram complex AI prompt architectures and multi-step agent workflows (+15 XP).

### 💼 2. Enterprise Career Quest & Scenarios
* **5 Specialized Career Tracks:**
  1. *Marketing & Communications*
  2. *Data Analytics & BI*
  3. *Policy & Governance Research*
  4. *Software Engineering & DevOps*
  5. *Voice AI & Systems Ops*
* **Dynamic Scenario Engine:** Tackle real-world workplace alerts presenting ethical dilemmas, data security risks, prompt bugs, and governance questions grounded directly in the SOCHE 2026 Resource Guide.
* **Promotion Mini-Exams:** Test your knowledge at each level to earn career promotions, official badges, and office upgrades.

### 👤 3. Custom Pixel-Art Avatar Engine
* Personalize your avatar in real-time with customizable hair styles, hair colors, clothing options, suit styling, and skin tones.
* Modular 2D canvas sprite renderer generates directional walking animations dynamically without external sprite sheets.

### 📄 4. Resource Hub & Print-Ready Cheat Sheet
* **In-App Resource Hub:** Instant tabbed access to the complete student guide, prompt formulas, tool taxonomies, and policy frameworks.
* **Printable Cheat Sheet (`soche_ai_cheat_sheet.html`):** An 8.5x11 inch formatted, print-optimized reference guide engineered specifically for student desks, binder inserts, and classroom handouts.

### 🔊 5. Web Audio API Synthesizer
* Native Web Audio API sound engine providing crisp sound effects for clicks, correct/incorrect choices, coffee brewing, shredding, water bubbling, and promotion fanfares—**100% dependency-free**.

### 💾 6. State Persistence & Local Save System
* Progress, earned badges, player stats, health, and custom avatar configurations auto-save to browser `localStorage` (`soche_game_save_2026`), allowing seamless session resumption.

---

## 🏗️ Technical Architecture

The platform is engineered as a lightweight, zero-dependency, ultra-fast Single Page Application (SPA) using standard modern web standards:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        INDEX.HTML (SPA CONTAINER)                      │
├────────────────────────────────┬───────────────────────────────────────┤
│ STYLES.CSS                     │ WINDOW.SOCHE (APP.JS CORE ENGINE)    │
│ • CSS Custom Tokens & Themes   │ ┌───────────────────────────────────┐ │
│ • Glassmorphism UI & Modals    │ │ 1. SOCHE.Audio (WebAudio Synth)   │ │
│ • Responsive Grid & Flexbox    │ │ 2. SOCHE.Screens (SPA Navigation) │ │
│ • Printable Sheet CSS          │ │ 3. SOCHE.SaveManager (Storage)    │ │
├────────────────────────────────┤ │ 4. SOCHE.Avatar (Customizer)      │ │
│ CANVAS ENGINE (OFFICE.JS)      │ │ 5. SOCHE.Quest (Game Logic Engine)│ │
│ • 5 Office Tier Layout Maps    │ │ 6. SOCHE.Office (Canvas Bridge)   │ │
│ • A* Grid Pathfinding Logic    │ │ 7. SOCHE.MiniGames (Stations)     │ │
│ • Modular Sprite Renderer      │ │ 8. SOCHE.Responsive (Layout)      │ │
│ • Particle Synthesizer Systems │ └───────────────────────────────────┘ │
└────────────────────────────────┴───────────────────────────────────────┘
                                   │
                                   ▼
                SCENARIOS.JS (SOCHE 2026 DATA ENGINE)
                • 5 Career Tracks / 25 Career Levels
                • 50+ Workplace Decision Scenarios
                • Policy Citations & Promotion Exams
```

---

## 📁 File Directory Tree

| File Path | Type | Description |
| :--- | :--- | :--- |
| [index.html](file:///c:/SOCHE/index.html) | HTML5 SPA | Main application entry point containing all UI screens, canvas container, modals, and navigation header. |
| [styles.css](file:///c:/SOCHE/styles.css) | CSS3 | Unified design system stylesheet featuring glassmorphism elements, CSS variables, dark/light themes, and animation keyframes. |
| [app.js](file:///c:/SOCHE/app.js) | JavaScript | Core application framework defining the global `window.SOCHE` namespace and 8 modular subsystems. |
| [office.js](file:///c:/SOCHE/office.js) | JavaScript | Canvas rendering engine for the 2D Office Simulator, A* pathfinding algorithm, avatar sprites, and particle effects. |
| [scenarios.js](file:///c:/SOCHE/scenarios.js) | JavaScript | Database of career tracks, levels, scenario decision trees, XP awards, health damage penalties, and governance policy citations. |
| [soche_ai_cheat_sheet.html](file:///c:/SOCHE/soche_ai_cheat_sheet.html) | HTML5 | Standalone, 8.5x11-inch print-optimized student cheat sheet and prompt engineering quick reference sheet. |
| [SOCHE_AI_Resource_Guide_2026.md](file:///c:/SOCHE/SOCHE_AI_Resource_Guide_2026.md) | Markdown | Grounding text document: *SOCHE AI Resource Guide 2026* authored by UD MIS Capstone Team SOCHE. |
| [SOCHE_AI_Student_Guide_and_Copilot.md](file:///c:/SOCHE/SOCHE_AI_Student_Guide_and_Copilot.md) | Markdown | Concise student copilot guide covering core AI ethics rules and tool recommendations. |
| [INDEX.md](file:///c:/SOCHE/INDEX.md) | Markdown | Master repository sitemap, architectural component catalog, data dictionary, and file cross-reference index. |
| [Deep Research 1.md](file:///c:/SOCHE/Deep Research 1.md) | Research | Academic deep dive: *AI Adoption & Governance in Enterprise Organizations*. |
| [Deep Research 2.md](file:///c:/SOCHE/Deep Research 2.md) | Research | Academic deep dive: *Prompt Engineering Architectures & Zero-Shot/Few-Shot Methodologies*. |
| [Deep Research 3.md](file:///c:/SOCHE/Deep Research 3.md) | Research | Academic deep dive: *Technical AI Tool Taxonomies & Security Sandboxing*. |
| [Deep Research 4.md](file:///c:/SOCHE/Deep Research 4.md) | Research | Academic deep dive: *Higher Education & Internship AI Competency Frameworks*. |

---

## 🚀 Getting Started & Local Setup

### Prerequisites
* Any modern web browser (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari, Opera).
* No node packages, build steps, compilers, or external servers required!

### Running the App
1. **Option A: Direct File Opening (Simplest)**
   Double-click [index.html](file:///c:/SOCHE/index.html) or open it directly in your preferred web browser.

2. **Option B: Local HTTP Server (Recommended)**
   If using VS Code or terminal, serve the directory to enable fast reloading:
   ```bash
   # Using Python 3
   python -m http.server 8000

   # Or using Node.js npx serve
   npx serve .
   ```
   Then open `http://localhost:8000` in your browser.

---

## 🎮 Gameplay & User Guide

1. **Select Career Track:** Launch the app and select your desired career path (Marketing, Data Analytics, Policy Research, Software Engineering, or Voice AI).
2. **Customize Avatar:** Open the Avatar Customizer from the top-right header or game start modal to configure hair, skin tone, clothing style, and gender.
3. **Explore Office Simulator:** Use left-click or arrow keys to move your player avatar across the canvas grid.
4. **Answer Workplace Alerts:** Walk up to your Computer Desk when an alert sounds or lights up to resolve an active AI scenario.
5. **Maintain Health & Earn XP:**
   * Correct governance decisions award **+50 XP** to **+100 XP**.
   * Policy violations cause **-15 HP to -25 HP** damage.
   * Visit the **Coffee Machine** to restore health (+25 HP) or the **Shredder** to destroy bad AI outputs (+10 XP).
6. **Take Promotion Exams:** Once your XP fills the level bar, return to your desk to take the Level Promotion Exam and unlock higher office tiers and title badges!

---

## 💼 Career Tracks & Promotion Hierarchy

```
LEVEL 1: Intern ➔ LEVEL 2: Specialist ➔ LEVEL 3: Manager ➔ LEVEL 4: Director ➔ LEVEL 5: C-Suite Executive
 (Tier 1 Cubicle)   (Tier 2 Desk)       (Tier 3 Corner Office) (Tier 4 Suite)    (Tier 5 Penthouse)
```

| Career Track | Level 1 Title | Level 3 Title | Level 5 Title | Key Competencies |
| :--- | :--- | :--- | :--- | :--- |
| **Marketing & Comms** | Marketing Intern | Campaign Ops Manager | Chief Brand & Media Officer | Brand integrity, synthetic media, copyright, disclosure |
| **Data Analytics & BI** | Data Analytics Intern | BI Operations Lead | Chief Data & AI Officer | Python sandboxing, semantic metrics, hallucination auditing |
| **Policy & Governance** | Governance Intern | Compliance Lead | Chief Ethics & AI Officer | Policy formulation, risk matrix, regulatory tracking |
| **Software Engineering** | Developer Intern | Lead Systems Architect | Chief Technology Officer | Code review, security sandboxing, refactoring, devops |
| **Voice AI & Operations** | Voice Tech Intern | Voice Systems Manager | Chief AI Operations Officer | Latency tuning, conversational safety, voice synthesis |

---

## 📜 Educational & Governance Grounding

All scenario decision trees, mini-quiz questions, and advice in SOCHE AI Navigator 2026 strictly adhere to the core principles outlined in the [SOCHE AI Resource Guide 2026](file:///c:/SOCHE/SOCHE_AI_Resource_Guide_2026.md):

1. **Human-in-the-Loop Accountability:** AI tools serve as cognitive amplifiers, but final responsibility for accuracy rests entirely with the human professional.
2. **Confidentiality & PII Protection:** Proprietary code, personal identifiable information (PII), or unreleased organizational data must NEVER be uploaded to unvetted public AI models.
3. **Fact & Source Auditing:** Mandatory primary-source verification for all AI-generated citations, statistical figures, and legal assertions.
4. **Attribution & Transparency:** Explicit disclosure of generative AI assistance in academic papers, corporate reports, and marketing media.

---

## 🛠️ Developer & Extension Manual

### Adding New Scenarios
Open [scenarios.js](file:///c:/SOCHE/scenarios.js) and locate the target career track. Append a new scenario object to the `scenarios` array:
```javascript
{
  id: "marketing_sec_01",
  level: 1,
  title: "Confidential Client Brief Alert",
  description: "A client sends an unannounced product brief. Should you feed it to a public LLM for summarizing?",
  choices: [
    {
      text: "Upload to public LLM without redaction",
      isCorrect: false,
      feedback: "Violation of SOCHE Section 2.2: PII and confidential enterprise data must never be shared with public models.",
      damage: 25
    },
    {
      text: "Sanitize PII or use enterprise sandboxed AI instance",
      isCorrect: true,
      feedback: "Correct! Protecting client confidentiality is mandatory under SOCHE 2026 guidelines.",
      xp: 50
    }
  ]
}
```

### Subsystem Architecture (`window.SOCHE`)
The global namespace exposes helper methods for custom extensions:
* `SOCHE.Quest.addXP(amount)` – Dynamically grant player experience.
* `SOCHE.Audio.play("fanfare")` – Trigger Web Audio synthesizer sound effect.
* `SOCHE.Office.engine.loadTier(tierIndex)` – Force switch office tier rendering.

---

## 🤝 Credits & Citation

* **Publisher:** Strategic Ohio Council for Higher Education (SOCHE)
* **Authors:** UD MIS Capstone Team SOCHE 2026 (*IM, AS, MN, CO*)
* **Resource Guide:** *SOCHE AI Resource Guide 2026: Operationalizing Artificial Intelligence for Students, Interns, and Early-Career Professionals*
* **Platform Developer:** Antigravity AI Pair Programmer & UD MIS Capstone Team
