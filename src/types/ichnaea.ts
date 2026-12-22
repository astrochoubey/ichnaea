export type ThemeMode = 'light' | 'dark';

export type NavSection =
  | 'dashboard'
  | 'envision'
  | 'brainstorm'
  | 'goals'
  | 'quarterly'
  | 'monthly'
  | 'weekly'
  | 'daily';

export type HighlightColor = 'none' | 'yellow' | 'coral' | 'mint' | 'lilac';
export type TagColor = 'yellow' | 'coral' | 'mint' | 'lilac' | 'sky';
export type GoalManualStatus = 'pending' | 'ongoing' | 'completed';
export type Quarter = 1 | 2 | 3 | 4;
export type PostcardScene = 'dawn' | 'dusk' | 'meadow';

export interface Tag {
  id: string;
  label: string;
  color: TagColor;
  isSample?: boolean;
}

export interface BrainstormNote {
  id: string;
  text: string;
  highlight: HighlightColor;
  strikethrough: boolean;
  promotedGoalId?: string;
  createdAt: string;
  isSample?: boolean;
}

export interface YearlyGoal {
  id: string;
  title: string; // Part 1: Goal
  actionsRequired: string; // Part 2: Actions Required
  desiredOutcome: string; // Part 3: Desired Outcome
  potentialObstacles: string; // Part 4: Potential Obstacles
  contingencyPlan: string; // Part 5: Contingency Plan
  tagIds: string[];
  quarters: Quarter[];
  deadline?: string; // YYYY-MM-DD
  manualStatus: GoalManualStatus; // Used when goal has no linked steps
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface QuarterlyStep {
  id: string;
  quarter: Quarter;
  yearlyGoalId: string;
  title: string;
  done: boolean;
  dueDate?: string; // YYYY-MM-DD
  isSample?: boolean;
}

export interface MonthlyGoal {
  id: string;
  month: number; // 1..12
  priority: number; // 1-based ordering
  title: string;
  yearlyGoalId?: string;
  quarterlyStepId?: string;
  done: boolean;
  isSample?: boolean;
}

export interface WeeklyGoal {
  id: string;
  weekKey: string; // e.g. "2027-W01"
  title: string;
  monthlyGoalId?: string;
  yearlyGoalId?: string;
  done: boolean;
  isSample?: boolean;
}

export interface DailyTask {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  done: boolean;
  weeklyGoalId?: string;
  monthlyGoalId?: string;
  yearlyGoalId?: string;
  isSample?: boolean;
}

export interface TimeBlock {
  id: string;
  time: string; // e.g. "09:00"
  label: string;
}

export interface FutureItem {
  id: string;
  kind: 'letter' | 'postcard';
  title: string;
  recipient: string;
  salutation: string;
  body: string;
  signoff: string;
  writtenDate: string; // YYYY-MM-DD
  openDate: string; // YYYY-MM-DD
  postcardScene: PostcardScene;
  sealed: boolean;
  updatedAt: string;
  isSample?: boolean;
}

export interface YearData {
  year: number;
  themeTitle: string;
  themeSubtitle: string;
  visionBoardCaption: string;
  visionBoardMediaId?: string;
  brainstormScratch: string;
  brainstormNotes: BrainstormNote[];
  tags: Tag[];
  yearlyGoals: YearlyGoal[];
  quarterlySteps: QuarterlyStep[];
  monthlyGoals: MonthlyGoal[];
  weeklyGoals: WeeklyGoal[];
  dailyTasks: DailyTask[];
  dailyNotes: Record<string, string>; // dateKey -> reflection
  dailyTimeBlocks: Record<string, TimeBlock[]>; // dateKey -> time blocks
  futureItems: FutureItem[];
}

export interface IchnaeaState {
  version: number;
  activeYear: number;
  theme: ThemeMode;
  years: Record<number, YearData>;
}

export interface ExportBackupPayload {
  app: 'ichnaea';
  schemaVersion: number;
  exportedAt: string;
  state: IchnaeaState;
  media: Record<string, string>; // mediaId -> dataURL
}

export interface GoalProgressResult {
  goalId: string;
  percent: number; // 0..100 integer
  status: GoalManualStatus;
  hasTrackedItems: boolean;
  completedCount: number;
  totalCount: number;
  isManual: boolean;
}
