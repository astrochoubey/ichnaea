<div align="center">

# 🧭 Ichnaea

**Envision your year. Shape it into goals. Follow through, one day at a time.**

*A personal yearly planning and goal-management application*

[Overview](#-project-overview) · [Features](#-features) · [Hierarchy](#-the-planning-hierarchy) · [Goal Framework](#-the-five-part-goal-framework) · [Setup](#-installation--setup) · [Roadmap](#-future-roadmap)

</div>

---

## 🌱 Project Overview

Ichnaea helps you turn aspirations into actionable plans and track your progress throughout the year.

A resolution often names a destination without a route. A to-do list often records tasks without saying why they matter. Ichnaea is designed to connect the two. You begin by envisioning your year, define what you want to achieve, break those ambitions into manageable goals, and work towards them through quarterly, monthly, weekly and daily planning.

The approach is **top-down**: your vision informs your goals, and your goals inform how you spend your days.

---

## ✨ Features

> [!NOTE]
> This section describes Ichnaea's core design. See [Implementation Status](#implementation-status) for what is currently built.

### Envision

#### 🎇 Theme of the Year
Give each year a personal theme or identity: an overarching intention that guides your decisions and goals.

> **2026**: *The Year of Rediscovery*<br>
> **2027**: *The Year of the Great Lock-in*

#### 💌 Future Letters & Postcards
Write a letter, a postcard, or both from the perspective of your future self. Address it to yourself or to your relatives, and describe everything you envision having achieved by the end of the year. The design calls for thoughtful graphics and an immersive writing experience.

#### 🖼️ Vision Board
Upload an image of your yearly vision board to keep your aspirations and intentions in view.

### Explore

#### 💭 Yearly Brainstorming Space
An open space to brain-dump everything you want to accomplish, experience, learn or change.

- Write freely, without worrying about organization.
- **Highlight** important ideas.
- ~~Strike through~~ ideas that are no longer relevant.
- Organize and refine your thoughts before turning them into structured goals.

### Define

#### 🎯 Goals of the Year
Brainstorming feeds directly into goal-setting. A side panel keeps your highlights and relevant notes beside you while you define each goal.

Every goal follows the [Five-Part Goal Framework](#-the-five-part-goal-framework) and can be organized with customizable tags and labels.

### Plan

| Level | What you do |
|---|---|
| 🗓️ **Quarterly** | Assign yearly goals to a quarter, break them into actionable to-do lists, and track the steps to see how far you are from each goal. |
| 📅 **Monthly** | Create priority-based goal lists aligned with your yearly and quarterly objectives. |
| 📝 **Weekly** | Identify what needs to happen this week and connect it to your monthly priorities. |
| ☀️ **Daily** | Organize tasks and actions, mark them complete, and maintain consistency. |

The four quarters are:

| Q1 | Q2 | Q3 | Q4 |
|:---:|:---:|:---:|:---:|
| January – March | April – June | July – September | October – December |

### Reflect

#### 📊 Progress Dashboard
A central view of your year and what to focus on next. See [Dashboard & Progress Tracking](#-dashboard--progress-tracking).

### Implementation Status

<!-- Update each row: ✅ Implemented · 🚧 In progress · 📋 Planned -->

| Feature | Status |
|---|---|
| Theme of the Year | ✅ Implemented |
| Future Letters & Postcards | ✅ Implemented |
| Vision Board | ✅ Implemented |
| Yearly Brainstorming Space | ✅ Implemented |
| Goals of the Year | ✅ Implemented |
| Quarterly Planning | ✅ Implemented |
| Monthly Planning | ✅ Implemented |
| Weekly Planning | ✅ Implemented |
| Daily Planning | ✅ Implemented |
| Progress Dashboard | ✅ Implemented |

---

## 🪜 The Planning Hierarchy

```mermaid
flowchart TD
    V["🌌 Yearly Vision"] --> Y["🎯 Yearly Goals"]
    Y --> Q["🗓️ Quarterly Goals"]
    Q --> M["📅 Monthly Goals"]
    M --> W["📝 Weekly Goals"]
    W --> D["☀️ Daily Actions"]
```

Each level answers a narrower question than the one above it:

| Level | Guiding question |
|---|---|
| Yearly Vision | Who do I want to be, and what should this year stand for? |
| Yearly Goals | What do I want to achieve? |
| Quarterly Goals | Which goals get my attention this quarter? |
| Monthly Goals | What are my priorities this month? |
| Weekly Goals | What must I accomplish this week? |
| Daily Actions | What will I do today? |

---

## 🧩 The Five-Part Goal Framework

A goal is more useful when it includes a way to act on it, a way to recognize success, and a plan for when things get difficult.

| # | Part | Question | Why it matters |
|:---:|---|---|---|
| 1 | **Goal** | What do I want to achieve? | Sets the direction. |
| 2 | **Actions Required** | What specific actions will help me achieve it? | Turns intention into steps. |
| 3 | **Desired Outcome** | How will I measure or recognize successful completion? | Defines the finish line. |
| 4 | **Potential Obstacles** | What challenges could create an execution gap? | Surfaces risks early. |
| 5 | **Contingency Plan** | How will I address or overcome those obstacles? | Prepares a response in advance. |

<details>
<summary><b>📖 An illustrative example</b></summary>

<br>

| Part | Example |
|---|---|
| **Goal** | Read more widely. |
| **Actions Required** | Keep a reading list and read for 20 minutes each evening. |
| **Desired Outcome** | Twelve books finished by 31 December, across at least four genres. |
| **Potential Obstacles** | Busy weeks and late-night screen time. |
| **Contingency Plan** | Carry a book for short breaks, and read 5 pages on busy days. |

</details>

---

## 📊 Dashboard & Progress Tracking

The dashboard is designed to answer two questions: **How far have I come?** and **What should I focus on next?**

| View | What it shows |
|---|---|
| **Overall progress** | A progress bar for yearly goal completion |
| **Goal progress** | An indicator for each individual goal |
| **Goal status** | Completed, ongoing and pending goals |
| **Horizon** | Upcoming milestones and deadlines |
| **Next steps** | The next actions to take |
| **Period overview** | Quarterly and monthly progress |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 6 |
| Styling | Plain CSS with custom properties (`src/styles/tokens.css`, `src/styles/app.css`) implementing the *Sunlit Desk* / *Candlelit Study* design system |
| Icons & Artwork | `lucide-react` monoline icons + original inline SVG stationery motifs & postcard scenes (`src/components/Motifs.tsx`) |
| Persistence | Local-first IndexedDB (`ichnaea-db`) with `localStorage` fallback for text state and dedicated IndexedDB media storage for Vision Board images |
| Backup | Single-file JSON export & restore (including embedded Vision Board image data) |
| Authentication / Backend | None (single-user local-first app; no paid services or accounts required) |

### Progress Calculation

Ichnaea stores real links across `Yearly → Quarterly Step → Monthly Priority → Weekly Goal → Daily Task` and rolls progress upward without double-counting:

- **Daily Task:** `100%` when checked, `0%` otherwise. Standalone tasks belong to no goal and do not alter goal progress.
- **Weekly Goal:** Average of its linked daily tasks (or its own checkbox if it has none).
- **Monthly Goal:** Average of its linked weekly goals, or direct daily tasks if none exist (otherwise its own checkbox).
- **Quarterly Step:** Average of its linked monthly goals (otherwise its own checkbox).
- **Yearly Goal:** Average of its root linked units (quarterly steps plus any unparented monthly, weekly, or daily items). Goals with **no linked items** fall back cleanly to their explicit manual status (`pending = 0%`, `ongoing = 50%`, `completed = 100%`).
- **Overall Yearly Progress:** Arithmetic mean of all yearly goals.

---

## 🚀 Installation & Setup

**Prerequisites**

- Node.js `v24+` (tested on `v24.15.0`)
- npm `11+` (tested on `11.12.1`)

**Steps**

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run type-checking and create a production build:
   ```bash
   npm run typecheck
   npm run build
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Or preview the production build locally:
   ```bash
   npm run preview
   ```

---

## 📁 Project Structure

```text
ichnaea/
├── design/
│   ├── DESIGN.md              # Stage 1 art direction, tokens & contrast matrix
│   └── style-preview.html     # Self-contained visual style preview
├── index.html                 # Vite HTML entry point
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx               # React entry point
    ├── App.tsx                # App shell, year switcher, theme toggle, backup/restore
    ├── vite-env.d.ts
    ├── types/
    │   └── ichnaea.ts         # Complete domain data model
    ├── state/
    │   └── IchnaeaContext.tsx # App state, autosave, backup & sample-data actions
    ├── lib/
    │   ├── dates.ts           # Date, ISO week, quarter & formatting helpers
    │   ├── progress.ts        # Bottom-up progress rollup engine
    │   ├── sampleData.ts      # Clearly labelled, removable 2027 sample notebook
    │   └── storage.ts         # IndexedDB + localStorage persistence & media store
    ├── styles/
    │   ├── tokens.css         # Light (Sunlit Desk) & dark (Candlelit Study) tokens
    │   └── app.css            # Stationery layout, textures & responsive rules
    ├── components/
    │   ├── ConfirmDialog.tsx  # Accessible confirmation modal for destructive actions
    │   └── Motifs.tsx         # Original SVG compass, wax seal, postmark & postcards
    └── views/
        ├── DashboardView.tsx
        ├── EnvisionView.tsx
        ├── BrainstormView.tsx
        ├── YearlyGoalsView.tsx
        ├── QuarterlyView.tsx
        ├── MonthlyView.tsx
        ├── WeeklyView.tsx
        └── DailyView.tsx
```

---

## 🔭 Future Roadmap

These are **potential ideas**, not implemented features or firm commitments.

- [ ] Reminders for deadlines and planning sessions
- [ ] Guided weekly, monthly and quarterly reviews
- [ ] A year-end reflection that revisits your Future Letter
- [ ] An archive for comparing themes and goals across years
- [ ] Habit tracking linked to yearly goals
- [ ] Export of plans, letters and reflections
- [ ] Calendar integration
- [ ] Offline support

---

## 🤝 Contributing

Ideas, bug reports and improvements are welcome.

1. Open an issue to describe the bug or proposal.
2. Fork the repository and create a branch for your change.
3. Make focused changes and test them.
4. Open a pull request explaining what changed and why.

`[Add coding standards, testing instructions or a link to CONTRIBUTING.md]`

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Ichnaea**<br>
*A year is easier to follow through on when you can see the path.*

</div>
