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
| Theme of the Year | `TBD` |
| Future Letters & Postcards | `TBD` |
| Vision Board | `TBD` |
| Yearly Brainstorming Space | `TBD` |
| Goals of the Year | `TBD` |
| Quarterly Planning | `TBD` |
| Monthly Planning | `TBD` |
| Weekly Planning | `TBD` |
| Daily Planning | `TBD` |
| Progress Dashboard | `TBD` |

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
| Frontend | `[To be added]` |
| Backend | `[To be added]` |
| Database | `[To be added]` |
| Authentication | `[To be added]` |
| Hosting / Deployment | `[To be added]` |

---

## 🚀 Installation & Setup

> [!IMPORTANT]
> Setup instructions are still to be written. Replace the placeholders below with verified steps.

**Prerequisites**

- `[Required runtimes, tools and versions]`

**Steps**

1. Clone the repository: `[repository URL and command]`
2. Install dependencies: `[command]`
3. Configure the environment: `[required variables]`
4. Start the application: `[command]`

---

## 📁 Project Structure

```text
[Project structure to be added]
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
