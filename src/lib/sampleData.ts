import type { IchnaeaState, YearData } from '../types/ichnaea';
import { defaultDateForYear, weekKeyFromDateKey } from './dates';

export function buildSampleYear2027(): YearData {
  const dateKey = defaultDateForYear(2027);
  const weekKey = weekKeyFromDateKey(dateKey);

  return {
    year: 2027,
    themeTitle: 'The Year of the Great Lock-in',
    themeSubtitle: 'Quiet consistency over frantic sprints — build things that last, read deeply, and protect the mornings.',
    visionBoardCaption: 'Add an image of your 2027 vision board here to keep your direction close.',
    brainstormScratch: 'What do I want December 2027 to feel like? Steadier mornings, fewer half-started projects, more finished notebooks.',
    brainstormNotes: [
      {
        id: 's_bn1',
        text: 'Protect the first 90 minutes of every weekday morning for focused deep work.',
        highlight: 'yellow',
        strikethrough: false,
        promotedGoalId: 's_yg2',
        createdAt: '2026-12-20T09:00:00Z',
        isSample: true,
      },
      {
        id: 's_bn2',
        text: 'Read twelve books across at least four genres instead of scrolling late at night.',
        highlight: 'lilac',
        strikethrough: false,
        promotedGoalId: 's_yg1',
        createdAt: '2026-12-20T09:05:00Z',
        isSample: true,
      },
      {
        id: 's_bn3',
        text: 'Try five different productivity apps in January.',
        highlight: 'none',
        strikethrough: true,
        createdAt: '2026-12-20T09:08:00Z',
        isSample: true,
      },
      {
        id: 's_bn4',
        text: 'Train patiently for an autumn half-marathon with zero skipped recovery days.',
        highlight: 'mint',
        strikethrough: false,
        promotedGoalId: 's_yg3',
        createdAt: '2026-12-20T09:12:00Z',
        isSample: true,
      },
      {
        id: 's_bn5',
        text: 'Write small postcards to relatives whenever a milestone is reached.',
        highlight: 'coral',
        strikethrough: false,
        createdAt: '2026-12-20T09:15:00Z',
        isSample: true,
      },
    ],
    tags: [
      { id: 's_tag_learning', label: 'Learning', color: 'lilac', isSample: true },
      { id: 's_tag_craft', label: 'Craft', color: 'yellow', isSample: true },
      { id: 's_tag_health', label: 'Health', color: 'mint', isSample: true },
      { id: 's_tag_priority', label: 'High Priority', color: 'coral', isSample: true },
      { id: 's_tag_foundations', label: 'Foundations', color: 'sky', isSample: true },
    ],
    yearlyGoals: [
      {
        id: 's_yg1',
        title: 'Read twelve books across four genres',
        actionsRequired: 'Keep a reading list, place a book on the pillow, and read 20 minutes each evening before sleep.',
        desiredOutcome: '12 finished books by December 31 spanning fiction, biography, history, and essays.',
        potentialObstacles: 'Late-night screen fatigue and busy travel weeks.',
        contingencyPlan: 'Carry a paperback for transit and drop to 5 pages on exhausting days to keep the streak alive.',
        tagIds: ['s_tag_learning'],
        quarters: [1, 2, 3, 4],
        deadline: '2027-12-31',
        manualStatus: 'ongoing',
        createdAt: '2026-12-20T10:00:00Z',
        updatedAt: '2026-12-20T10:00:00Z',
        isSample: true,
      },
      {
        id: 's_yg2',
        title: 'Ship three independent creative projects',
        actionsRequired: 'Reserve two morning blocks per week for maker work, scope projects to 6-week cycles, and share demos publicly.',
        desiredOutcome: 'Three completed, publicly launched projects with short write-ups of what I learned.',
        potentialObstacles: 'Scope creep and perfectionism delaying release.',
        contingencyPlan: 'Cut nice-to-have polish after week 4 and ship version 1.0 even if imperfect.',
        tagIds: ['s_tag_priority', 's_tag_craft'],
        quarters: [1, 2, 3],
        deadline: '2027-09-30',
        manualStatus: 'ongoing',
        createdAt: '2026-12-20T10:05:00Z',
        updatedAt: '2026-12-20T10:05:00Z',
        isSample: true,
      },
      {
        id: 's_yg3',
        title: 'Run a calm, uninjured half-marathon',
        actionsRequired: 'Follow a gentle 16-week build plan with three runs a week and one mobility session.',
        desiredOutcome: 'Cross the finish line in October feeling strong, steady, and smiling.',
        potentialObstacles: 'Early burnout, knee tightness, or rainy weeks.',
        contingencyPlan: 'Swap runs for brisk walks or indoor cycling whenever soreness exceeds 3/10.',
        tagIds: ['s_tag_health'],
        quarters: [2, 3, 4],
        deadline: '2027-10-17',
        manualStatus: 'ongoing',
        createdAt: '2026-12-20T10:10:00Z',
        updatedAt: '2026-12-20T10:10:00Z',
        isSample: true,
      },
      {
        id: 's_yg4',
        title: 'Build a six-month calm emergency cushion',
        actionsRequired: 'Automate monthly transfers on payday and review subscriptions once per quarter.',
        desiredOutcome: 'Six full months of living expenses sitting untouched in a high-yield savings account.',
        potentialObstacles: 'Irregular expenses or travel temptation.',
        contingencyPlan: 'Trim discretionary spending for one month rather than dipping into the cushion.',
        tagIds: ['s_tag_foundations'],
        quarters: [1, 2, 3, 4],
        deadline: '2027-12-15',
        manualStatus: 'pending',
        createdAt: '2026-12-20T10:15:00Z',
        updatedAt: '2026-12-20T10:15:00Z',
        isSample: true,
      },
    ],
    quarterlySteps: [
      { id: 's_qs1', quarter: 1, yearlyGoalId: 's_yg1', title: 'Finish books 1–3 (fiction, essays, history)', done: true, dueDate: '2027-03-31', isSample: true },
      { id: 's_qs2', quarter: 2, yearlyGoalId: 's_yg1', title: 'Finish books 4–6 & share favorite passages', done: false, dueDate: '2027-06-30', isSample: true },
      { id: 's_qs3', quarter: 1, yearlyGoalId: 's_yg2', title: 'Launch Project #1 & publish retrospective', done: true, dueDate: '2027-03-20', isSample: true },
      { id: 's_qs4', quarter: 2, yearlyGoalId: 's_yg2', title: 'Build & publicly release Project #2', done: false, dueDate: '2027-06-15', isSample: true },
      { id: 's_qs5', quarter: 3, yearlyGoalId: 's_yg2', title: 'Scope and ship Project #3', done: false, dueDate: '2027-09-25', isSample: true },
      { id: 's_qs6', quarter: 2, yearlyGoalId: 's_yg3', title: 'Build consistent 10 km base mileage', done: false, dueDate: '2027-06-20', isSample: true },
      { id: 's_qs7', quarter: 3, yearlyGoalId: 's_yg3', title: 'Complete peak 18 km long run', done: false, dueDate: '2027-09-26', isSample: true },
      { id: 's_qs8', quarter: 4, yearlyGoalId: 's_yg3', title: 'Run autumn half-marathon race day', done: false, dueDate: '2027-10-17', isSample: true },
    ],
    monthlyGoals: [
      { id: 's_mg1', month: 1, priority: 1, title: 'Set up morning deep-work desk routine', yearlyGoalId: 's_yg2', quarterlyStepId: 's_qs3', done: true, isSample: true },
      { id: 's_mg2', month: 1, priority: 2, title: 'Read Book #1 and log short notes', yearlyGoalId: 's_yg1', quarterlyStepId: 's_qs1', done: true, isSample: true },
      { id: 's_mg3', month: 1, priority: 3, title: 'Run 3x weekly gently at easy pace', yearlyGoalId: 's_yg3', done: false, isSample: true },
      { id: 's_mg4', month: 2, priority: 1, title: 'Draft prototype for Project #1', yearlyGoalId: 's_yg2', quarterlyStepId: 's_qs3', done: true, isSample: true },
    ],
    weeklyGoals: [
      { id: 's_wg1', weekKey, title: 'Protect 4 focused 90-minute morning blocks', monthlyGoalId: 's_mg1', yearlyGoalId: 's_yg2', done: false, isSample: true },
      { id: 's_wg2', weekKey, title: 'Finish chapter 6 & write marginalia', monthlyGoalId: 's_mg2', yearlyGoalId: 's_yg1', done: false, isSample: true },
      { id: 's_wg3', weekKey, title: 'Complete three easy runs + Sunday stretch', monthlyGoalId: 's_mg3', yearlyGoalId: 's_yg3', done: false, isSample: true },
    ],
    dailyTasks: [
      { id: 's_dt1', dateKey, title: 'Read 20 pages of morning book', done: true, weeklyGoalId: 's_wg2', monthlyGoalId: 's_mg2', yearlyGoalId: 's_yg1', isSample: true },
      { id: 's_dt2', dateKey, title: 'Outline Project #2 key screens & milestones', done: false, weeklyGoalId: 's_wg1', monthlyGoalId: 's_mg1', yearlyGoalId: 's_yg2', isSample: true },
      { id: 's_dt3', dateKey, title: 'Easy 5 km run before sunset', done: false, weeklyGoalId: 's_wg3', monthlyGoalId: 's_mg3', yearlyGoalId: 's_yg3', isSample: true },
      { id: 's_dt4', dateKey, title: 'Pick up tea leaves & check mailbox (standalone)', done: false, isSample: true },
      { id: 's_dt5', dateKey, title: 'Water balcony ferns (standalone)', done: true, isSample: true },
    ],
    dailyNotes: {
      [dateKey]: 'Steady start. Protected the morning before opening messages — felt calmer all afternoon.',
    },
    dailyTimeBlocks: {
      [dateKey]: [
        { id: 's_tb1', time: '07:30', label: 'Tea + 20 min reading' },
        { id: 's_tb2', time: '09:00', label: 'Deep focus block' },
        { id: 's_tb3', time: '12:30', label: 'Walk outside + lunch' },
        { id: 's_tb4', time: '17:30', label: 'Easy 5 km run' },
        { id: 's_tb5', time: '21:00', label: 'Screens away & rest' },
      ],
    },
    futureItems: [
      {
        id: 's_fi1',
        kind: 'letter',
        title: 'Letter to December Me',
        recipient: 'Future Me',
        salutation: 'Dear Future Me,',
        body: 'If you are reading this by lamp-light at the end of December, I hope the year feels quieter and sturdier than the one before it. We called it The Year of the Great Lock-in — not because you hurried, but because you stopped scattering your attention across twelve half-starts.\n\nYou kept the slow mornings. You read books that surprised you, finished the projects that mattered, and crossed out the noise without guilt. Remember to tell the people you love how grateful you are for their steady encouragement.',
        signoff: 'Past You, Dec ’26',
        writtenDate: '2026-12-22',
        openDate: '2027-12-31',
        postcardScene: 'dawn',
        sealed: false,
        updatedAt: '2026-12-22T10:00:00Z',
        isSample: true,
      },
      {
        id: 's_fi2',
        kind: 'postcard',
        title: 'Postcard Home from Year-End',
        recipient: 'Mom, Dad & Future Me',
        salutation: 'Greetings from December 2027!',
        body: 'We made it! Twelve books read, the half-marathon medal hanging beside the desk, and all three creative projects out in the world. Sending love from a very calm December afternoon.',
        signoff: 'Future Me, ’27',
        writtenDate: '2026-12-22',
        openDate: '2027-12-31',
        postcardScene: 'dawn',
        sealed: false,
        updatedAt: '2026-12-22T10:10:00Z',
        isSample: true,
      },
    ],
  };
}

export function buildInitialState(): IchnaeaState {
  return {
    version: 1,
    activeYear: 2027,
    theme: 'light',
    years: {
      2027: buildSampleYear2027(),
    },
  };
}

export function hasAnySampleData(yearData: YearData): boolean {
  return (
    yearData.brainstormNotes.some((n) => n.isSample) ||
    yearData.tags.some((t) => t.isSample) ||
    yearData.yearlyGoals.some((g) => g.isSample) ||
    yearData.quarterlySteps.some((s) => s.isSample) ||
    yearData.monthlyGoals.some((m) => m.isSample) ||
    yearData.weeklyGoals.some((w) => w.isSample) ||
    yearData.dailyTasks.some((t) => t.isSample) ||
    yearData.futureItems.some((f) => f.isSample)
  );
}

export function stripSampleData(yearData: YearData): YearData {
  return {
    ...yearData,
    brainstormNotes: yearData.brainstormNotes.filter((n) => !n.isSample),
    tags: yearData.tags.filter((t) => !t.isSample),
    yearlyGoals: yearData.yearlyGoals.filter((g) => !g.isSample),
    quarterlySteps: yearData.quarterlySteps.filter((s) => !s.isSample),
    monthlyGoals: yearData.monthlyGoals.filter((m) => !m.isSample),
    weeklyGoals: yearData.weeklyGoals.filter((w) => !w.isSample),
    dailyTasks: yearData.dailyTasks.filter((t) => !t.isSample),
    futureItems: yearData.futureItems.filter((f) => !f.isSample),
  };
}
