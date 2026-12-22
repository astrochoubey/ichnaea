import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Tag as TagIcon, Trash2 } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import { goalProgress } from '../lib/progress';
import { uid } from '../lib/dates';
import type { GoalManualStatus, Quarter, TagColor, YearlyGoal } from '../types/ichnaea';
import { ConfirmDialog } from '../components/ConfirmDialog';

const TAG_COLORS: TagColor[] = ['yellow', 'coral', 'mint', 'lilac', 'sky'];

function emptyGoalForm() {
  return {
    title: '',
    actionsRequired: '',
    desiredOutcome: '',
    potentialObstacles: '',
    contingencyPlan: '',
    tagIds: [] as string[],
    quarters: [1] as Quarter[],
    deadline: '',
    manualStatus: 'pending' as GoalManualStatus,
  };
}

export function YearlyGoalsView() {
  const { yearData, updateYear, notify } = useIchnaea();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyGoalForm);
  const [expandedId, setExpandedId] = useState<string | null>(yearData.yearlyGoals[0]?.id ?? null);
  const [deleteTarget, setDeleteTarget] = useState<YearlyGoal | null>(null);

  // Custom tag creation
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagColor, setNewTagColor] = useState<TagColor>('yellow');

  const highlights = yearData.brainstormNotes.filter((n) => n.highlight !== 'none' && !n.strikethrough);

  const openNewForm = (prefillTitle = '') => {
    setEditingId(null);
    setForm({ ...emptyGoalForm(), title: prefillTitle });
    setFormOpen(true);
  };

  const openEditForm = (g: YearlyGoal) => {
    setEditingId(g.id);
    setForm({
      title: g.title,
      actionsRequired: g.actionsRequired,
      desiredOutcome: g.desiredOutcome,
      potentialObstacles: g.potentialObstacles,
      contingencyPlan: g.contingencyPlan,
      tagIds: [...g.tagIds],
      quarters: [...g.quarters],
      deadline: g.deadline ?? '',
      manualStatus: g.manualStatus,
    });
    setFormOpen(true);
  };

  const saveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify('Please give your goal a title.');
      return;
    }
    const now = new Date().toISOString();
    if (editingId) {
      updateYear((prev) => ({
        ...prev,
        yearlyGoals: prev.yearlyGoals.map((g) =>
          g.id === editingId
            ? {
                ...g,
                title: form.title.trim(),
                actionsRequired: form.actionsRequired.trim(),
                desiredOutcome: form.desiredOutcome.trim(),
                potentialObstacles: form.potentialObstacles.trim(),
                contingencyPlan: form.contingencyPlan.trim(),
                tagIds: form.tagIds,
                quarters: [...form.quarters].sort() as Quarter[],
                deadline: form.deadline || undefined,
                manualStatus: form.manualStatus,
                updatedAt: now,
              }
            : g
        ),
      }));
      notify('Goal updated.');
    } else {
      const created: YearlyGoal = {
        id: uid('yg'),
        title: form.title.trim(),
        actionsRequired: form.actionsRequired.trim(),
        desiredOutcome: form.desiredOutcome.trim(),
        potentialObstacles: form.potentialObstacles.trim(),
        contingencyPlan: form.contingencyPlan.trim(),
        tagIds: form.tagIds,
        quarters: [...form.quarters].sort() as Quarter[],
        deadline: form.deadline || undefined,
        manualStatus: form.manualStatus,
        createdAt: now,
        updatedAt: now,
      };
      updateYear((prev) => ({
        ...prev,
        yearlyGoals: [...prev.yearlyGoals, created],
      }));
      setExpandedId(created.id);
      notify('Yearly goal added.');
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const confirmDeleteGoal = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      yearlyGoals: prev.yearlyGoals.filter((g) => g.id !== deleteTarget.id),
      quarterlySteps: prev.quarterlySteps.filter((s) => s.yearlyGoalId !== deleteTarget.id),
      monthlyGoals: prev.monthlyGoals.map((m) =>
        m.yearlyGoalId === deleteTarget.id ? { ...m, yearlyGoalId: undefined } : m
      ),
      weeklyGoals: prev.weeklyGoals.map((w) =>
        w.yearlyGoalId === deleteTarget.id ? { ...w, yearlyGoalId: undefined } : w
      ),
      dailyTasks: prev.dailyTasks.map((t) =>
        t.yearlyGoalId === deleteTarget.id ? { ...t, yearlyGoalId: undefined } : t
      ),
    }));
    setDeleteTarget(null);
    notify('Goal deleted.');
  };

  const createTag = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newTagLabel.trim();
    if (!label) return;
    updateYear((prev) => ({
      ...prev,
      tags: [...prev.tags, { id: uid('tag'), label, color: newTagColor }],
    }));
    setNewTagLabel('');
    notify(`Tag "${label}" added.`);
  };

  const toggleQuarter = (q: Quarter) => {
    setForm((prev) => ({
      ...prev,
      quarters: prev.quarters.includes(q)
        ? prev.quarters.filter((item) => item !== q)
        : [...prev.quarters, q],
    }));
  };

  const toggleTagOnForm = (tagId: string) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">{yearData.year} · Define</span>
          <h1 className="denim-header-title">Goals of the Year</h1>
          <p className="denim-header-sub">
            Shape your highlights into five-part goals — covering direction, actions, finish line, obstacles, and contingency plans.
          </p>
        </div>
        <button type="button" className="denim-btn" onClick={() => openNewForm()}>
          <Plus size={15} /> New Yearly Goal
        </button>
      </div>

      <div className="spread-side">
        {/* Left Page: Goals list + inline Five-Part Form */}
        <div className="page-left" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {formOpen && (
            <form className="paper-card" onSubmit={saveGoal} style={{ borderColor: 'var(--accent-denim)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <div className="eyebrow">Five-Part Goal Framework</div>
                  <h2 className="serif" style={{ margin: 0, fontSize: '1.25rem' }}>
                    {editingId ? 'Edit Yearly Goal' : 'Define a New Yearly Goal'}
                  </h2>
                </div>
                <button type="button" className="btn-ghost" onClick={() => setFormOpen(false)}>
                  Cancel
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label className="field">
                  <span className="field-label">1. Goal — What do I want to achieve?</span>
                  <input
                    className="input"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Read more widely"
                    autoFocus
                  />
                </label>

                <label className="field">
                  <span className="field-label">2. Actions Required — What specific actions will help me achieve it?</span>
                  <textarea
                    className="textarea"
                    value={form.actionsRequired}
                    onChange={(e) => setForm({ ...form, actionsRequired: e.target.value })}
                    placeholder="e.g. Keep a reading list and read for 20 minutes each evening."
                  />
                </label>

                <label className="field">
                  <span className="field-label">3. Desired Outcome — How will I recognize success?</span>
                  <textarea
                    className="textarea"
                    value={form.desiredOutcome}
                    onChange={(e) => setForm({ ...form, desiredOutcome: e.target.value })}
                    placeholder="e.g. Twelve books finished by 31 December across four genres."
                  />
                </label>

                <label className="field">
                  <span className="field-label">4. Potential Obstacles — What could create an execution gap?</span>
                  <textarea
                    className="textarea"
                    value={form.potentialObstacles}
                    onChange={(e) => setForm({ ...form, potentialObstacles: e.target.value })}
                    placeholder="e.g. Busy weeks and late-night screen time."
                  />
                </label>

                <label className="field">
                  <span className="field-label">5. Contingency Plan — How will I overcome those obstacles?</span>
                  <textarea
                    className="textarea"
                    value={form.contingencyPlan}
                    onChange={(e) => setForm({ ...form, contingencyPlan: e.target.value })}
                    placeholder="e.g. Carry a book for short breaks, and read 5 pages on busy days."
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
                  <div className="field">
                    <span className="field-label">Quarters</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {([1, 2, 3, 4] as Quarter[]).map((q) => (
                        <button
                          key={q}
                          type="button"
                          className={form.quarters.includes(q) ? 'btn-primary' : 'btn-ghost'}
                          style={{ padding: '5px 10px', fontSize: 12 }}
                          onClick={() => toggleQuarter(q)}
                        >
                          Q{q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="field">
                    <span className="field-label">Target deadline (optional)</span>
                    <input
                      type="date"
                      className="input"
                      value={form.deadline}
                      onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    />
                  </label>

                  <label className="field">
                    <span className="field-label">Status (when no steps exist)</span>
                    <select
                      className="select"
                      value={form.manualStatus}
                      onChange={(e) => setForm({ ...form, manualStatus: e.target.value as GoalManualStatus })}
                    >
                      <option value="pending">Pending (0%)</option>
                      <option value="ongoing">Ongoing (50%)</option>
                      <option value="completed">Completed (100%)</option>
                    </select>
                  </label>
                </div>

                <div className="field">
                  <span className="field-label">Custom tags</span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {yearData.tags.map((tag) => {
                      const active = form.tagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          className={`chip chip-${tag.color}`}
                          style={{
                            cursor: 'pointer',
                            border: active ? '2px solid var(--accent-denim)' : '1px solid transparent',
                            opacity: active ? 1 : 0.65,
                          }}
                          onClick={() => toggleTagOnForm(tag.id)}
                        >
                          {active ? '✓ ' : ''}
                          {tag.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                  <button type="button" className="btn-ghost" onClick={() => setFormOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingId ? 'Save Changes' : 'Create Goal'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {yearData.yearlyGoals.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-title">Define what {yearData.year} should achieve</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14, maxWidth: 400 }}>
                Use the highlighted brainstorm notes on the right as a starting point, or create a goal from scratch.
              </p>
              <button type="button" className="btn-primary" onClick={() => openNewForm()}>
                <Plus size={15} /> Create First Goal
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {yearData.yearlyGoals.map((goal, idx) => {
                const progress = goalProgress(goal.id, yearData);
                const open = expandedId === goal.id;
                return (
                  <article key={goal.id} className="paper-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-denim)' }}>
                            Y{idx + 1}
                          </span>
                          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>{goal.title}</h3>
                          {goal.isSample && <span className="sample-pill">Sample</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, alignItems: 'center' }}>
                          {goal.tagIds.map((tid) => {
                            const tag = yearData.tags.find((t) => t.id === tid);
                            return tag ? (
                              <span key={tid} className={`chip chip-${tag.color}`}>
                                {tag.label}
                              </span>
                            ) : null;
                          })}
                          {goal.quarters.length > 0 && (
                            <span className="chip chip-sky">{goal.quarters.map((q) => `Q${q}`).join(' · ')}</span>
                          )}
                          {goal.deadline && (
                            <span className="mono muted" style={{ fontSize: 11 }}>Due {goal.deadline}</span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{progress.percent}%</span>
                        <button
                          type="button"
                          className="icon-btn compact"
                          aria-label={open ? 'Collapse goal details' : 'Expand goal details'}
                          onClick={() => setExpandedId(open ? null : goal.id)}
                        >
                          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="bar-track" style={{ marginTop: 10 }}>
                      <div
                        className={`bar-fill ${
                          progress.status === 'completed'
                            ? 'bar-sage'
                            : progress.status === 'ongoing'
                              ? 'bar-denim'
                              : 'bar-ochre'
                        }`}
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>

                    {open && (
                      <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--rule)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, fontSize: 13.5 }}>
                          <div>
                            <div className="eyebrow">Actions Required</div>
                            <p style={{ margin: '3px 0 0' }}>{goal.actionsRequired || <span className="muted">Not filled in yet.</span>}</p>
                          </div>
                          <div>
                            <div className="eyebrow">Desired Outcome</div>
                            <p style={{ margin: '3px 0 0' }}>{goal.desiredOutcome || <span className="muted">Not filled in yet.</span>}</p>
                          </div>
                          <div>
                            <div className="eyebrow">Potential Obstacles</div>
                            <p style={{ margin: '3px 0 0' }}>{goal.potentialObstacles || <span className="muted">Not filled in yet.</span>}</p>
                          </div>
                          <div>
                            <div className="eyebrow">Contingency Plan</div>
                            <p style={{ margin: '3px 0 0' }}>{goal.contingencyPlan || <span className="muted">Not filled in yet.</span>}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, flexWrap: 'wrap', gap: 8 }}>
                          <span className="mono muted" style={{ fontSize: 11.5 }}>
                            {progress.hasTrackedItems
                              ? `Auto-calculated from ${progress.completedCount}/${progress.totalCount} linked units`
                              : 'No linked steps yet — using manual status'}
                          </span>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" className="btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => openEditForm(goal)}>
                              Edit Goal
                            </button>
                            <button
                              type="button"
                              className="icon-btn compact danger"
                              aria-label={`Delete goal ${goal.title}`}
                              onClick={() => setDeleteTarget(goal)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Custom Tags Manager */}
          <div className="paper-card" style={{ marginTop: 8 }}>
            <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <TagIcon size={12} /> Custom Tags
            </div>
            <form onSubmit={createTag} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                className="input"
                style={{ flex: '1 1 160px', maxWidth: 240 }}
                value={newTagLabel}
                onChange={(e) => setNewTagLabel(e.target.value)}
                placeholder="New tag (e.g. Family, Finance)"
                aria-label="New custom tag name"
              />
              <div style={{ display: 'flex', gap: 5 }}>
                {TAG_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip chip-${c}`}
                    style={{
                      cursor: 'pointer',
                      border: newTagColor === c ? '2px solid var(--accent-denim)' : '1px solid transparent',
                    }}
                    onClick={() => setNewTagColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button type="submit" className="btn-ghost">
                <Plus size={14} /> Add Tag
              </button>
            </form>
          </div>
        </div>

        {/* Right Side Panel: Brainstorm Highlights & Notes */}
        <aside className="page-right surface-graph" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="butter-note taped">
            <div className="eyebrow">Brainstorm Side Panel</div>
            <h2 className="serif" style={{ margin: '2px 0 8px', fontSize: '1.15rem' }}>
              Highlights to shape into goals
            </h2>
            {highlights.length === 0 ? (
              <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
                Highlight ideas in your Brainstorming space and they’ll stay pinned right here while you define goals.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {highlights.map((note) => (
                  <div
                    key={note.id}
                    style={{
                      paddingBottom: 10,
                      borderBottom: '1px dashed color-mix(in srgb, var(--accent-ochre) 50%, transparent)',
                    }}
                  >
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.5 }}>
                      <span className={`hl-${note.highlight}`}>{note.text}</span>
                    </p>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ marginTop: 6, padding: '3px 9px', fontSize: 11.5 }}
                      onClick={() => openNewForm(note.text)}
                    >
                      <Plus size={12} /> Turn into Goal
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {yearData.brainstormScratch && (
            <div className="paper-card">
              <div className="eyebrow" style={{ marginBottom: 6 }}>Margin Scratchpad</div>
              <p style={{ margin: 0, fontSize: 13.5, whiteSpace: 'pre-wrap', lineHeight: 1.6 }} className="secondary">
                {yearData.brainstormScratch}
              </p>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete yearly goal?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.title}" and its linked quarterly steps? Monthly, weekly, and daily items will be kept but unlinked.`
            : ''
        }
        onConfirm={confirmDeleteGoal}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
