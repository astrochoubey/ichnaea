import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import { QUARTER_META, formatShortDate, uid } from '../lib/dates';
import { goalCode, quarterProgress, quarterlyStepFraction } from '../lib/progress';
import type { Quarter, QuarterlyStep } from '../types/ichnaea';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function QuarterlyView() {
  const { yearData, updateYear, selectedQuarter, setSelectedQuarter, notify } = useIchnaea();
  const [stepTitle, setStepTitle] = useState('');
  const [stepGoalId, setStepGoalId] = useState<string>('');
  const [stepDue, setStepDue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<QuarterlyStep | null>(null);

  const meta = QUARTER_META[selectedQuarter];
  const qp = quarterProgress(selectedQuarter, yearData);
  const assignedGoals = yearData.yearlyGoals.filter((g) => g.quarters.includes(selectedQuarter));
  const unassignedGoals = yearData.yearlyGoals.filter((g) => !g.quarters.includes(selectedQuarter));

  const effectiveGoalId =
    stepGoalId && yearData.yearlyGoals.some((g) => g.id === stepGoalId)
      ? stepGoalId
      : assignedGoals[0]?.id || yearData.yearlyGoals[0]?.id || '';

  const assignGoalToQuarter = (goalId: string) => {
    updateYear((prev) => ({
      ...prev,
      yearlyGoals: prev.yearlyGoals.map((g) =>
        g.id === goalId && !g.quarters.includes(selectedQuarter)
          ? { ...g, quarters: [...g.quarters, selectedQuarter].sort() as Quarter[] }
          : g
      ),
    }));
    notify(`Assigned goal to Q${selectedQuarter}.`);
  };

  const unassignGoalFromQuarter = (goalId: string) => {
    updateYear((prev) => ({
      ...prev,
      yearlyGoals: prev.yearlyGoals.map((g) =>
        g.id === goalId ? { ...g, quarters: g.quarters.filter((q) => q !== selectedQuarter) } : g
      ),
    }));
  };

  const addStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepTitle.trim() || !effectiveGoalId) return;
    const step: QuarterlyStep = {
      id: uid('qs'),
      quarter: selectedQuarter,
      yearlyGoalId: effectiveGoalId,
      title: stepTitle.trim(),
      done: false,
      dueDate: stepDue || undefined,
    };
    updateYear((prev) => ({
      ...prev,
      quarterlySteps: [...prev.quarterlySteps, step],
      yearlyGoals: prev.yearlyGoals.map((g) =>
        g.id === effectiveGoalId && !g.quarters.includes(selectedQuarter)
          ? { ...g, quarters: [...g.quarters, selectedQuarter].sort() as Quarter[] }
          : g
      ),
    }));
    setStepTitle('');
    setStepDue('');
  };

  const toggleStep = (id: string) => {
    updateYear((prev) => ({
      ...prev,
      quarterlySteps: prev.quarterlySteps.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    }));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      quarterlySteps: prev.quarterlySteps.filter((s) => s.id !== deleteTarget.id),
      monthlyGoals: prev.monthlyGoals.map((m) =>
        m.quarterlyStepId === deleteTarget.id ? { ...m, quarterlyStepId: undefined } : m
      ),
    }));
    setDeleteTarget(null);
    notify('Quarterly step deleted.');
  };

  const quarterSteps = yearData.quarterlySteps.filter((s) => s.quarter === selectedQuarter);

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">{yearData.year} · Quarterly Plan</span>
          <h1 className="denim-header-title">
            {meta.label} · {meta.range}
          </h1>
          <p className="denim-header-sub">
            Assign yearly goals to a quarter and break each one into trackable steps.
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label="Select quarter">
          {([1, 2, 3, 4] as Quarter[]).map((q) => (
            <button
              key={q}
              type="button"
              role="tab"
              aria-selected={selectedQuarter === q}
              onClick={() => setSelectedQuarter(q)}
            >
              Q{q} ({QUARTER_META[q].range.split(' ')[0]})
            </button>
          ))}
        </div>
      </div>

      <div className="spread-side">
        <div className="page-left" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <div className="eyebrow">Q{selectedQuarter} Progress</div>
              <div className="serif" style={{ fontSize: '1.35rem' }}>
                {qp.percent === null ? 'No steps yet' : `${qp.percent}% complete`}
              </div>
            </div>
            <div style={{ width: 160 }}>
              <div className="bar-track" style={{ height: 8 }}>
                <div className="bar-fill bar-sage" style={{ width: `${qp.percent ?? 0}%` }} />
              </div>
            </div>
          </div>

          {yearData.yearlyGoals.length > 0 && (
            <form className="paper-card" onSubmit={addStep} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="eyebrow">Add Trackable Step for {meta.label}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, flexWrap: 'wrap' }}>
                <input
                  className="input"
                  value={stepTitle}
                  onChange={(e) => setStepTitle(e.target.value)}
                  placeholder="Concrete milestone or step…"
                  aria-label="New quarterly step"
                />
                <input
                  type="date"
                  className="input"
                  style={{ width: 155 }}
                  value={stepDue}
                  onChange={(e) => setStepDue(e.target.value)}
                  aria-label="Optional due date"
                />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                  className="select"
                  style={{ flex: '1 1 200px' }}
                  value={effectiveGoalId}
                  onChange={(e) => setStepGoalId(e.target.value)}
                  aria-label="Link to yearly goal"
                >
                  {yearData.yearlyGoals.map((g, idx) => (
                    <option key={g.id} value={g.id}>
                      Y{idx + 1} · {g.title}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn-primary">
                  <Plus size={14} /> Add Step
                </button>
              </div>
            </form>
          )}

          {assignedGoals.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-title">No goals assigned to Q{selectedQuarter} yet</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                {yearData.yearlyGoals.length === 0
                  ? 'Create a Yearly Goal first, then bring it into this quarter.'
                  : 'Use the right-hand panel to assign one or more yearly goals to this quarter.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {assignedGoals.map((goal) => {
                const steps = quarterSteps.filter((s) => s.yearlyGoalId === goal.id);
                const doneRatio =
                  steps.length === 0
                    ? null
                    : Math.round(
                        (steps.reduce((acc, s) => acc + quarterlyStepFraction(s, yearData), 0) / steps.length) * 100
                      );
                return (
                  <article key={goal.id} className="paper-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="lineage-pill">{goalCode(goal.id, yearData)}</span>
                          <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{goal.title}</h3>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="mono" style={{ fontSize: 12.5, fontWeight: 600 }}>
                          {doneRatio === null ? '0 steps' : `${doneRatio}%`}
                        </span>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '3px 8px', fontSize: 11.5 }}
                          onClick={() => unassignGoalFromQuarter(goal.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {steps.length === 0 ? (
                      <p className="muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
                        No steps broken down yet for {meta.label}. Use the form above to add one.
                      </p>
                    ) : (
                      <div style={{ marginTop: 10 }}>
                        {steps.map((s) => {
                          const linkedMonthlies = yearData.monthlyGoals.filter((m) => m.quarterlyStepId === s.id).length;
                          return (
                            <div
                              key={s.id}
                              className="ink-check-row"
                              style={{ borderTop: '1px solid var(--rule)', alignItems: 'center' }}
                            >
                              <input
                                id={`qs_${s.id}`}
                                type="checkbox"
                                className="ink-checkbox"
                                checked={s.done}
                                onChange={() => toggleStep(s.id)}
                              />
                              <label htmlFor={`qs_${s.id}`} style={{ flex: 1, cursor: 'pointer', fontSize: 14 }}>
                                <span className={s.done ? 'checked-text' : ''}>{s.title}</span>
                                {s.isSample && (
                                  <span className="sample-pill" style={{ marginLeft: 8 }}>Sample</span>
                                )}
                                {linkedMonthlies > 0 && (
                                  <span className="muted mono" style={{ display: 'block', fontSize: 11 }}>
                                    Driven by {linkedMonthlies} monthly {linkedMonthlies === 1 ? 'goal' : 'goals'}
                                  </span>
                                )}
                              </label>
                              {s.dueDate && (
                                <span className="mono muted" style={{ fontSize: 11.5 }}>
                                  {formatShortDate(s.dueDate)}
                                </span>
                              )}
                              <button
                                type="button"
                                className="icon-btn compact danger"
                                aria-label={`Delete step ${s.title}`}
                                onClick={() => setDeleteTarget(s)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className="page-right surface-graph" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="eyebrow">Assign Yearly Goals to Q{selectedQuarter}</div>
          {unassignedGoals.length === 0 ? (
            <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
              {yearData.yearlyGoals.length === 0
                ? 'No yearly goals exist yet.'
                : `All yearly goals are already assigned to Q${selectedQuarter}.`}
            </p>
          ) : (
            unassignedGoals.map((g) => (
              <div key={g.id} className="paper-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 500 }}>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--accent-denim)', marginRight: 6 }}>
                    {goalCode(g.id, yearData)}
                  </span>
                  {g.title}
                </span>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => assignGoalToQuarter(g.id)}
                >
                  <Plus size={12} /> Assign
                </button>
              </div>
            ))
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete quarterly step?"
        description={deleteTarget ? `Delete "${deleteTarget.title}" from Q${deleteTarget.quarter}?` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
