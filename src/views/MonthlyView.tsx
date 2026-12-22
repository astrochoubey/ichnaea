import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import { MONTH_NAMES, MONTH_SHORT, quarterFromMonth, uid } from '../lib/dates';
import { goalCode, monthProgress, monthlyGoalFraction } from '../lib/progress';
import type { MonthlyGoal } from '../types/ichnaea';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function MonthlyView() {
  const { yearData, updateYear, selectedMonth, setSelectedMonth, notify } = useIchnaea();
  const [title, setTitle] = useState('');
  const [yearlyGoalId, setYearlyGoalId] = useState('');
  const [stepId, setStepId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MonthlyGoal | null>(null);

  const monthName = MONTH_NAMES[selectedMonth - 1];
  const quarter = quarterFromMonth(selectedMonth);
  const mp = monthProgress(selectedMonth, yearData);

  const items = yearData.monthlyGoals
    .filter((m) => m.month === selectedMonth)
    .sort((a, b) => a.priority - b.priority);

  const matchingSteps = yearData.quarterlySteps.filter(
    (s) => s.quarter === quarter && (!yearlyGoalId || s.yearlyGoalId === yearlyGoalId)
  );

  const addMonthlyGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const chosenStep = stepId ? yearData.quarterlySteps.find((s) => s.id === stepId) : undefined;
    const resolvedYearlyId = yearlyGoalId || chosenStep?.yearlyGoalId || undefined;
    const created: MonthlyGoal = {
      id: uid('mg'),
      month: selectedMonth,
      priority: items.length + 1,
      title: title.trim(),
      yearlyGoalId: resolvedYearlyId,
      quarterlyStepId: stepId || undefined,
      done: false,
    };
    updateYear((prev) => ({
      ...prev,
      monthlyGoals: [...prev.monthlyGoals, created],
    }));
    setTitle('');
    setStepId('');
  };

  const toggleDone = (id: string) => {
    updateYear((prev) => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map((m) => (m.id === id ? { ...m, done: !m.done } : m)),
    }));
  };

  const movePriority = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const updatedMap = new Map(reordered.map((item, i) => [item.id, i + 1]));
    updateYear((prev) => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map((m) =>
        updatedMap.has(m.id) ? { ...m, priority: updatedMap.get(m.id)! } : m
      ),
    }));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.filter((m) => m.id !== deleteTarget.id),
      weeklyGoals: prev.weeklyGoals.map((w) =>
        w.monthlyGoalId === deleteTarget.id ? { ...w, monthlyGoalId: undefined } : w
      ),
      dailyTasks: prev.dailyTasks.map((t) =>
        t.monthlyGoalId === deleteTarget.id ? { ...t, monthlyGoalId: undefined } : t
      ),
    }));
    setDeleteTarget(null);
    notify('Monthly goal deleted.');
  };

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">
            {yearData.year} · Q{quarter} · Monthly Priorities
          </span>
          <h1 className="denim-header-title">{monthName}</h1>
          <p className="denim-header-sub">
            {yearData.themeTitle
              ? `Dominante: ${yearData.themeTitle}`
              : 'Order your priorities and link them directly to yearly goals and quarterly steps.'}
          </p>
        </div>
        <div className="ruler-box" style={{ minWidth: 200 }}>
          <div className="ruler-top">
            <span>{monthName} Progress</span>
            <span className="ruler-pct">{mp.percent === null ? '—' : `${mp.percent}%`}</span>
          </div>
          <div className="ruler-track">
            <div className="ruler-fill" style={{ width: `${mp.percent ?? 0}%` }} />
          </div>
        </div>
      </div>

      <div className="spread-grid-rail" style={{ gridTemplateColumns: '1fr 38px' }}>
        <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Add Priority Form */}
          <form className="paper-card" onSubmit={addMonthlyGoal} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="eyebrow">Add Priority for {monthName}</div>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Top focus or goal for ${monthName}…`}
              aria-label="New monthly goal"
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                className="select"
                style={{ flex: '1 1 200px' }}
                value={yearlyGoalId}
                onChange={(e) => {
                  setYearlyGoalId(e.target.value);
                  setStepId('');
                }}
                aria-label="Link to yearly goal"
              >
                <option value="">Optional: link to Yearly Goal</option>
                {yearData.yearlyGoals.map((g, idx) => (
                  <option key={g.id} value={g.id}>
                    Y{idx + 1} · {g.title}
                  </option>
                ))}
              </select>

              <select
                className="select"
                style={{ flex: '1 1 200px' }}
                value={stepId}
                onChange={(e) => setStepId(e.target.value)}
                aria-label="Link to quarterly step"
              >
                <option value="">Optional: link to Q{quarter} step</option>
                {matchingSteps.map((s) => (
                  <option key={s.id} value={s.id}>
                    Q{s.quarter} · {s.title}
                  </option>
                ))}
              </select>

              <button type="submit" className="btn-primary">
                <Plus size={14} /> Add Priority
              </button>
            </div>
          </form>

          {items.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-title">No priorities set for {monthName} yet</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                Start with your top 3–5 focus areas so every week has a clear compass.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((item, idx) => {
                const frac = Math.round(monthlyGoalFraction(item, yearData) * 100);
                const linkedWeeklies = yearData.weeklyGoals.filter((w) => w.monthlyGoalId === item.id).length;
                return (
                  <article key={item.id} className="paper-card" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span
                      className="mono"
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: idx === 0 ? 'var(--bg-butter-soft)' : 'var(--bg-grid)',
                        border: idx === 0 ? '1px solid var(--accent-ochre)' : '1px solid var(--rule)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {idx + 1}
                    </span>

                    <input
                      id={`mg_${item.id}`}
                      type="checkbox"
                      className="ink-checkbox"
                      checked={item.done || frac >= 100}
                      onChange={() => toggleDone(item.id)}
                      disabled={linkedWeeklies > 0}
                      title={linkedWeeklies > 0 ? 'Progress auto-calculated from linked weekly goals' : 'Mark complete'}
                    />

                    <div style={{ flex: '1 1 220px' }}>
                      <label
                        htmlFor={`mg_${item.id}`}
                        style={{ fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
                        className={item.done || frac >= 100 ? 'checked-text' : ''}
                      >
                        {item.title}
                      </label>
                      {item.isSample && (
                        <span className="sample-pill" style={{ marginLeft: 8 }}>Sample</span>
                      )}
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4, alignItems: 'center' }}>
                        {item.yearlyGoalId && (
                          <span className="lineage-pill">{goalCode(item.yearlyGoalId, yearData)}</span>
                        )}
                        {item.quarterlyStepId && (
                          <span className="chip chip-sky">Linked to Q{quarter} step</span>
                        )}
                        {linkedWeeklies > 0 && (
                          <span className="mono muted" style={{ fontSize: 11 }}>
                            {frac}% from {linkedWeeklies} weekly {linkedWeeklies === 1 ? 'goal' : 'goals'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button
                        type="button"
                        className="icon-btn compact"
                        aria-label="Move priority up"
                        disabled={idx === 0}
                        onClick={() => movePriority(idx, -1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn compact"
                        aria-label="Move priority down"
                        disabled={idx === items.length - 1}
                        onClick={() => movePriority(idx, 1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn compact danger"
                        aria-label={`Delete monthly goal ${item.title}`}
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className="index-rail" aria-label="Select month">
          {MONTH_SHORT.map((label, i) => {
            const m = i + 1;
            return (
              <button
                key={label}
                type="button"
                className={`rail-tab ${selectedMonth === m ? 'active' : ''}`}
                onClick={() => setSelectedMonth(m)}
              >
                {label}
              </button>
            );
          })}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete monthly goal?"
        description={deleteTarget ? `Delete "${deleteTarget.title}" from ${monthName}?` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
