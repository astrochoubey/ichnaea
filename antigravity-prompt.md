# Build Ichnaea

You are building **Ichnaea**, a personal yearly planning and goal-management web app. It is more than a task manager: the user envisions a year, turns that vision into goals, and follows through.

`README.md` in this repository describes the product. My inspiration images are in `design/inspiration/`. Read both before doing anything.

## How to work

Work in stages and **stop for my approval** after stages 1 and 2.

### Stage 1: Art direction (no app code yet)
Study every image and write `design/DESIGN.md` covering:
- What you see in each image and which qualities to borrow: mood, color, type, texture, composition, spacing, motifs
- Color tokens (light and dark), a type scale, spacing, corner radius, shadows, iconography and motion
- How this identity applies to the dashboard, the letter and postcard writer, the brainstorming page and the daily planner
- Any conflicts between images, and how you propose to resolve them

Then build one static style-preview page so I can judge the direction visually.

Treat the images as inspiration. Create original artwork and layouts; do not trace them or reuse logos, characters or artwork from them. Do not fall back on a generic SaaS dashboard look.

### Stage 2: Implementation plan
Propose the tech stack (with reasons), data model, navigation, file structure and build order. I have not chosen a stack. Prefer something simple to run and maintain. Assume a single user, with data that persists reliably and can be exported as a backup. Ask before adding paid services or accounts.

### Stage 3: Build
Build one phase at a time. Each phase must run and be usable before the next.

1. App shell, design system, year switching, Theme of the Year
2. Brainstorming space and yearly goals
3. Quarterly, monthly, weekly and daily planning
4. Progress dashboard
5. Future letters, postcards and vision board

## Features

- **Theme of the Year:** one personal theme per year, e.g. "2027: The Year of the Great Lock-in".
- **Future Letters & Postcards:** write either or both as your future self, to yourself or relatives, about what you achieved by year's end. Make this immersive, with original graphics and a distraction-free writing view.
- **Vision Board:** upload, view and replace an image of the year's vision board.
- **Brainstorming:** free-form writing with highlight and strikethrough.
- **Yearly Goals:** a side panel shows brainstorm highlights and notes while defining goals. Each goal has five parts: Goal, Actions Required, Desired Outcome, Potential Obstacles, Contingency Plan. Support custom tags.
- **Quarterly:** Q1 (Jan–Mar) to Q4 (Oct–Dec). Assign yearly goals to quarters and break them into trackable steps.
- **Monthly:** priority-ordered goals linked to yearly and quarterly goals.
- **Weekly:** weekly goals linked to monthly priorities.
- **Daily:** tasks and actions with completion tracking.
- **Dashboard:** overall and per-goal progress; completed, ongoing and pending goals; upcoming milestones and deadlines; next actions; quarterly and monthly overviews.

## Rules

- The hierarchy is Vision → Yearly → Quarterly → Monthly → Weekly → Daily. Store real links between levels so completing work updates progress above it.
- Propose the progress calculation in your plan, including how goals without steps are handled.
- Let users add standalone daily tasks that belong to no goal.
- Autosave all writing. Confirm before deleting anything.
- Make it responsive, keyboard accessible and readable (WCAG AA contrast).
- Include useful empty states. Sample data must be clearly labelled and removable.

## Verification

After each phase, run the app, test the main flows in the browser, check desktop and mobile widths, and show me screenshots. Confirm data survives a reload. Fix failures before moving on, and tell me plainly about anything unfinished or untested.

## When finished

Update `README.md` with the real tech stack, setup commands, project structure and implementation status. Include only commands you have run successfully. Keep the MIT `LICENSE`.
