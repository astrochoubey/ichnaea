import type {
  GoalManualStatus,
  GoalProgressResult,
  MonthlyGoal,
  Quarter,
  QuarterlyStep,
  WeeklyGoal,
  YearData,
} from '../types/ichnaea';

export function weeklyGoalFraction(goal: WeeklyGoal, data: YearData): number {
  const tasks = data.dailyTasks.filter((t) => t.weeklyGoalId === goal.id);
  if (tasks.length === 0) return goal.done ? 1 : 0;
  return tasks.reduce((sum, t) => sum + (t.done ? 1 : 0), 0) / tasks.length;
}

export function monthlyGoalFraction(goal: MonthlyGoal, data: YearData): number {
  const weeklies = data.weeklyGoals.filter((w) => w.monthlyGoalId === goal.id);
  if (weeklies.length > 0) {
    return weeklies.reduce((sum, w) => sum + weeklyGoalFraction(w, data), 0) / weeklies.length;
  }
  const directTasks = data.dailyTasks.filter((t) => !t.weeklyGoalId && t.monthlyGoalId === goal.id);
  if (directTasks.length > 0) {
    return directTasks.reduce((sum, t) => sum + (t.done ? 1 : 0), 0) / directTasks.length;
  }
  return goal.done ? 1 : 0;
}

export function quarterlyStepFraction(step: QuarterlyStep, data: YearData): number {
  const monthlies = data.monthlyGoals.filter((m) => m.quarterlyStepId === step.id);
  if (monthlies.length === 0) return step.done ? 1 : 0;
  return monthlies.reduce((sum, m) => sum + monthlyGoalFraction(m, data), 0) / monthlies.length;
}

/**
 * Resolves the effective yearlyGoalId for any daily task by walking up
 * weekly -> monthly -> quarterly step -> yearly goal if direct link is omitted.
 */
export function resolveDailyTaskYearlyGoalId(
  task: { yearlyGoalId?: string; monthlyGoalId?: string; weeklyGoalId?: string },
  data: YearData
): string | undefined {
  if (task.yearlyGoalId) return task.yearlyGoalId;
  if (task.weeklyGoalId) {
    const w = data.weeklyGoals.find((item) => item.id === task.weeklyGoalId);
    if (w?.yearlyGoalId) return w.yearlyGoalId;
    if (w?.monthlyGoalId) {
      const m = data.monthlyGoals.find((item) => item.id === w.monthlyGoalId);
      if (m?.yearlyGoalId) return m.yearlyGoalId;
      if (m?.quarterlyStepId) {
        return data.quarterlySteps.find((s) => s.id === m.quarterlyStepId)?.yearlyGoalId;
      }
    }
  }
  if (task.monthlyGoalId) {
    const m = data.monthlyGoals.find((item) => item.id === task.monthlyGoalId);
    if (m?.yearlyGoalId) return m.yearlyGoalId;
    if (m?.quarterlyStepId) {
      return data.quarterlySteps.find((s) => s.id === m.quarterlyStepId)?.yearlyGoalId;
    }
  }
  return undefined;
}

export function goalProgress(goalId: string, data: YearData): GoalProgressResult {
  const goal = data.yearlyGoals.find((g) => g.id === goalId);
  if (!goal) {
    return {
      goalId,
      percent: 0,
      status: 'pending',
      hasTrackedItems: false,
      completedCount: 0,
      totalCount: 0,
      isManual: true,
    };
  }

  // Root-level child units avoid double counting across linked levels
  const steps = data.quarterlySteps.filter((s) => s.yearlyGoalId === goalId);
  const directMonthlies = data.monthlyGoals.filter(
    (m) => !m.quarterlyStepId && m.yearlyGoalId === goalId
  );
  const directWeeklies = data.weeklyGoals.filter(
    (w) => !w.monthlyGoalId && w.yearlyGoalId === goalId
  );
  const directTasks = data.dailyTasks.filter(
    (t) => !t.weeklyGoalId && !t.monthlyGoalId && t.yearlyGoalId === goalId
  );

  const units: number[] = [
    ...steps.map((s) => quarterlyStepFraction(s, data)),
    ...directMonthlies.map((m) => monthlyGoalFraction(m, data)),
    ...directWeeklies.map((w) => weeklyGoalFraction(w, data)),
    ...directTasks.map((t) => (t.done ? 1 : 0)),
  ];

  if (units.length === 0) {
    const manualPercent =
      goal.manualStatus === 'completed' ? 100 : goal.manualStatus === 'ongoing' ? 50 : 0;
    return {
      goalId,
      percent: manualPercent,
      status: goal.manualStatus,
      hasTrackedItems: false,
      completedCount: goal.manualStatus === 'completed' ? 1 : 0,
      totalCount: 0,
      isManual: true,
    };
  }

  const avg = units.reduce((sum, u) => sum + u, 0) / units.length;
  const percent = Math.round(avg * 100);
  const completedCount = units.filter((u) => u >= 0.999).length;
  const status: GoalManualStatus =
    percent >= 100 ? 'completed' : percent > 0 ? 'ongoing' : 'pending';

  return {
    goalId,
    percent,
    status,
    hasTrackedItems: true,
    completedCount,
    totalCount: units.length,
    isManual: false,
  };
}

export function overallYearProgress(data: YearData): number {
  if (data.yearlyGoals.length === 0) return 0;
  const sum = data.yearlyGoals.reduce((acc, g) => acc + goalProgress(g.id, data).percent, 0);
  return Math.round(sum / data.yearlyGoals.length);
}

export function quarterProgress(quarter: Quarter, data: YearData): { percent: number | null; count: number } {
  const steps = data.quarterlySteps.filter((s) => s.quarter === quarter);
  if (steps.length === 0) return { percent: null, count: 0 };
  const avg = steps.reduce((sum, s) => sum + quarterlyStepFraction(s, data), 0) / steps.length;
  return { percent: Math.round(avg * 100), count: steps.length };
}

export function monthProgress(month: number, data: YearData): { percent: number | null; count: number } {
  const goals = data.monthlyGoals.filter((m) => m.month === month);
  if (goals.length === 0) return { percent: null, count: 0 };
  const avg = goals.reduce((sum, m) => sum + monthlyGoalFraction(m, data), 0) / goals.length;
  return { percent: Math.round(avg * 100), count: goals.length };
}

export function goalCode(goalId: string, data: YearData): string {
  const idx = data.yearlyGoals.findIndex((g) => g.id === goalId);
  return idx >= 0 ? `Y${idx + 1}` : 'Y?';
}
