import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import {
  MONTH_SHORT,
  WEEKDAY_SHORT,
  formatWeekRange,
  parseDateKey,
  shiftWeekKey,
  uid,
  weekDateKeys,
} from '../lib/dates';
import { goalCode, weeklyGoalFraction } from '../lib/progress';
import type { WeeklyGoal } from '../types/ichnaea';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function WeeklyView() {
  const {
    yearData,
    updateYear,
    selectedWeekKey,
    setSelectedWeekKey,
    setSelectedDateKey,
    setActiveNav,
    notify,
  } = useIchnaea();

  const [title, setTitle] = useState('');
  const [monthlyGoalId, setMonthlyGoalId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<WeeklyGoal | null>(null);

  const weekGoals = yearData.weeklyGoals.filter((w) => w.weekKey === selectedWeekKey);
  const days = weekDateKeys(selectedWeekKey);
  const weekMonth = parseDateKey(days[3]).getMonth() + 1;
  const candidateMonthlies = yearData.monthlyGoals
    .filter((m) => m.month === weekMonth)
    .sort((a, b) => a.priority - b.priority);
  const allMonthlies = candidateMonthlies.length > 0 ? candidateMonthlies : yearData.monthlyGoals;

  const addWeeklyGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const m = allMonthlies.find((item) => item.id === monthlyGoalId);
    const created: WeeklyGoal = {
      id: uid('wg'),
      weekKey: selectedWeekKey,
      title: title.trim(),
      monthlyGoalId: monthlyGoalId || undefined,
      yearlyGoalId: m?.yearlyGoalId,
      done: false,
    };
    updateYear((prev) => ({
      ...prev,
      weeklyGoals: [...prev.weeklyGoals, created],
    }));
    setTitle('');
  };

  const toggleDone = (id: string) => {
    updateYear((prev) => ({
      ...prev,
      weeklyGoals: prev.weeklyGoals.map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
    }));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      weeklyGoals: prev.weeklyGoals.filter((w) => w.id !== deleteTarget.id),
      dailyTasks: prev.dailyTasks.map((t) =>
        t.weeklyGoalId === deleteTarget.id ? { ...t, weeklyGoalId: undefined } : t
      ),
    }));
    setDeleteTarget(null);
    notify('Weekly goal deleted.');
  };

  const doneAvg =
    weekGoals.length === 0
      ? 0
      : Math.round((weekGoals.reduce((sum, w) => sum + weeklyGoalFraction(w, yearData), 0) / weekGoals.length) * 100);

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">{selectedWeekKey} · Weekly Plan</span>
          <h1 className="denim-header-title">Week of {formatWeekRange(selectedWeekKey)}</h1>
          <p className="denim-header-sub">
            Pick what must move forward this week and tie it to your monthly priorities.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="denim-btn"
            aria-label="Previous week"
            onClick={() => setSelectedWeekKey(shiftWeekKey(selectedWeekKey, -1))}
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <button
            type="button"
            className="denim-btn"
            aria-label="Next week"
            onClick={() => setSelectedWeekKey(shiftWeekKey(selectedWeekKey, 1))}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="spread-side">
        <div className="page-left" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form className="paper-card" onSubmit={addWeeklyGoal} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="eyebrow">Add Weekly Goal</div>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What must happen this week?"
              aria-label="New weekly goal"
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                className="select"
                style={{ flex: '1 1 220px' }}
                value={monthlyGoalId}
                onChange={(e) => setMonthlyGoalId(e.target.value)}
                aria-label="Link to monthly priority"
              >
                <option value="">Optional: link to Monthly Priority</option>
                {allMonthlies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {MONTH_SHORT[m.month - 1]} P{m.priority} · {m.title}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-primary">
                <Plus size={14} /> Add Goal
              </button>
            </div>
          </form>

          {weekGoals.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-title">Open week ahead</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                Add 2–4 weekly goals linked to your monthly priorities to guide your daily tasks.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="eyebrow">This Week’s Commitments</span>
                <span className="mono" style={{ fontSize: 12.5, fontWeight: 600 }}>{doneAvg}% complete</span>
              </div>
              {weekGoals.map((wg) => {
                const frac = Math.round(weeklyGoalFraction(wg, yearData) * 100);
                const linkedTasks = yearData.dailyTasks.filter((t) => t.weeklyGoalId === wg.id).length;
                const monthly = yearData.monthlyGoals.find((m) => m.id === wg.monthlyGoalId);
                return (
                  <article key={wg.id} className="paper-card">
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <input
                        id={`wg_${wg.id}`}
                        type="checkbox"
                        className="ink-checkbox"
                        checked={wg.done || frac >= 100}
                        disabled={linkedTasks > 0}
                        onChange={() => toggleDone(wg.id)}
                      />
                      <div style={{ flex: 1 }}>
                        <label
                          htmlFor={`wg_${wg.id}`}
                          style={{ fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
                          className={wg.done || frac >= 100 ? 'checked-text' : ''}
                        >
                          {wg.title}
                        </label>
                        {wg.isSample && (
                          <span className="sample-pill" style={{ marginLeft: 8 }}>Sample</span>
                        )}
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4, alignItems: 'center' }}>
                          {wg.yearlyGoalId && (
                            <span className="lineage-pill">{goalCode(wg.yearlyGoalId, yearData)}</span>
                          )}
                          {monthly && <span className="chip chip-yellow">{MONTH_SHORT[monthly.month - 1]} P{monthly.priority}</span>}
                          {linkedTasks > 0 && (
                            <span className="mono muted" style={{ fontSize: 11 }}>
                              {frac}% from {linkedTasks} daily {linkedTasks === 1 ? 'task' : 'tasks'}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn compact danger"
                        aria-label={`Delete weekly goal ${wg.title}`}
                        onClick={() => setDeleteTarget(wg)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: 7-day jump strip */}
        <aside className="page-right surface-graph" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">Days of This Week</div>
          {days.map((dk, i) => {
            const dayTasks = yearData.dailyTasks.filter((t) => t.dateKey === dk);
            const doneCount = dayTasks.filter((t) => t.done).length;
            const d = parseDateKey(dk);
            return (
              <button
                key={dk}
                type="button"
                className="paper-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  padding: '10px 14px',
                  textAlign: 'left',
                }}
                onClick={() => {
                  setSelectedDateKey(dk);
                  setActiveNav('daily');
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {WEEKDAY_SHORT[i]}, {MONTH_SHORT[d.getMonth()]} {d.getDate()}
                  </div>
                </div>
                <span className="mono muted" style={{ fontSize: 11.5 }}>
                  {dayTasks.length === 0 ? 'Open' : `${doneCount}/${dayTasks.length}`}
                </span>
              </button>
            );
          })}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete weekly goal?"
        description={deleteTarget ? `Delete "${deleteTarget.title}" from ${selectedWeekKey}?` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
