import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import {
  WEEKDAY_SHORT,
  formatReadableDate,
  parseDateKey,
  shiftDateKey,
  uid,
  weekDateKeys,
  weekKeyFromDateKey,
} from '../lib/dates';
import { goalCode, resolveDailyTaskYearlyGoalId } from '../lib/progress';
import type { DailyTask, TimeBlock } from '../types/ichnaea';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function DailyView() {
  const { yearData, updateYear, selectedDateKey, setSelectedDateKey, notify } = useIchnaea();
  const [taskTitle, setTaskTitle] = useState('');
  const [linkValue, setLinkValue] = useState('standalone');
  const [blockTime, setBlockTime] = useState('09:00');
  const [blockLabel, setBlockLabel] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DailyTask | null>(null);

  const weekKey = weekKeyFromDateKey(selectedDateKey);
  const days = weekDateKeys(weekKey);
  const tasks = yearData.dailyTasks.filter((t) => t.dateKey === selectedDateKey);
  const linkedTasks = tasks.filter((t) => t.weeklyGoalId || t.monthlyGoalId || t.yearlyGoalId);
  const standaloneTasks = tasks.filter((t) => !t.weeklyGoalId && !t.monthlyGoalId && !t.yearlyGoalId);
  const blocks = yearData.dailyTimeBlocks[selectedDateKey] ?? [];
  const noteText = yearData.dailyNotes[selectedDateKey] ?? '';

  const weekGoals = yearData.weeklyGoals.filter((w) => w.weekKey === weekKey);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    let weeklyGoalId: string | undefined;
    let monthlyGoalId: string | undefined;
    let yearlyGoalId: string | undefined;

    if (linkValue.startsWith('w:')) {
      weeklyGoalId = linkValue.slice(2);
      const wg = yearData.weeklyGoals.find((w) => w.id === weeklyGoalId);
      monthlyGoalId = wg?.monthlyGoalId;
      yearlyGoalId = wg?.yearlyGoalId;
    } else if (linkValue.startsWith('y:')) {
      yearlyGoalId = linkValue.slice(2);
    }

    const created: DailyTask = {
      id: uid('dt'),
      dateKey: selectedDateKey,
      title: taskTitle.trim(),
      done: false,
      weeklyGoalId,
      monthlyGoalId,
      yearlyGoalId,
    };
    updateYear((prev) => ({
      ...prev,
      dailyTasks: [...prev.dailyTasks, created],
    }));
    setTaskTitle('');
  };

  const toggleTask = (id: string) => {
    updateYear((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter((t) => t.id !== deleteTarget.id),
    }));
    setDeleteTarget(null);
    notify('Task deleted.');
  };

  const addTimeBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockLabel.trim()) return;
    const tb: TimeBlock = { id: uid('tb'), time: blockTime, label: blockLabel.trim() };
    updateYear((prev) => {
      const existing = prev.dailyTimeBlocks[selectedDateKey] ?? [];
      return {
        ...prev,
        dailyTimeBlocks: {
          ...prev.dailyTimeBlocks,
          [selectedDateKey]: [...existing, tb].sort((a, b) => a.time.localeCompare(b.time)),
        },
      };
    });
    setBlockLabel('');
  };

  const removeTimeBlock = (id: string) => {
    updateYear((prev) => ({
      ...prev,
      dailyTimeBlocks: {
        ...prev.dailyTimeBlocks,
        [selectedDateKey]: (prev.dailyTimeBlocks[selectedDateKey] ?? []).filter((b) => b.id !== id),
      },
    }));
  };

  const completedCount = tasks.filter((t) => t.done).length;

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">{weekKey} · Daily Sheet</span>
          <h1 className="denim-header-title">{formatReadableDate(selectedDateKey)}</h1>
          <p className="denim-header-sub">
            {tasks.length === 0
              ? 'No actions listed yet — pick a few goal-linked steps or everyday errands.'
              : `${completedCount} of ${tasks.length} completed · ${linkedTasks.length} goal-linked · ${standaloneTasks.length} standalone`}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="denim-btn"
            aria-label="Previous day"
            onClick={() => setSelectedDateKey(shiftDateKey(selectedDateKey, -1))}
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <button
            type="button"
            className="denim-btn"
            aria-label="Next day"
            onClick={() => setSelectedDateKey(shiftDateKey(selectedDateKey, 1))}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Week Day Strip */}
      <div style={{ padding: '14px 28px', borderBottom: '1px solid var(--rule)', background: 'var(--bg-grid)' }}>
        <div className="week-strip">
          {days.map((dk, i) => {
            const d = parseDateKey(dk);
            const active = dk === selectedDateKey;
            const count = yearData.dailyTasks.filter((t) => t.dateKey === dk).length;
            return (
              <button
                key={dk}
                type="button"
                className={`day-pill ${active ? 'active' : ''}`}
                onClick={() => setSelectedDateKey(dk)}
              >
                <div className="mono" style={{ fontSize: 10.5, opacity: active ? 0.9 : 0.7 }}>
                  {WEEKDAY_SHORT[i]}
                </div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{d.getDate()}</div>
                <div className="mono" style={{ fontSize: 10, opacity: active ? 0.9 : 0.65 }}>
                  {count > 0 ? `${count} task${count === 1 ? '' : 's'}` : '·'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="spread-side">
        {/* Left: Ruled Daily Actions Pad */}
        <div className="page-left" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form className="paper-card" onSubmit={addTask} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="eyebrow">Add Daily Action</div>
            <input
              className="input"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="What will you do today?"
              aria-label="New daily task"
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                className="select"
                style={{ flex: '1 1 220px' }}
                value={linkValue}
                onChange={(e) => setLinkValue(e.target.value)}
                aria-label="Link task to a goal or keep standalone"
              >
                <option value="standalone">Standalone task (no goal required)</option>
                {weekGoals.length > 0 && (
                  <optgroup label={`This week’s goals (${weekKey})`}>
                    {weekGoals.map((w) => (
                      <option key={w.id} value={`w:${w.id}`}>
                        {w.title}
                      </option>
                    ))}
                  </optgroup>
                )}
                {yearData.yearlyGoals.length > 0 && (
                  <optgroup label="Yearly goals">
                    {yearData.yearlyGoals.map((g, i) => (
                      <option key={g.id} value={`y:${g.id}`}>
                        Y{i + 1} · {g.title}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <button type="submit" className="btn-primary">
                <Plus size={14} /> Add Task
              </button>
            </div>
          </form>

          <div className="paper-card surface-ruled" style={{ padding: '20px 22px' }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Goal-Linked Actions</div>
            {linkedTasks.length === 0 ? (
              <p className="muted" style={{ fontSize: 13.5, margin: '4px 0 14px' }}>
                No goal-linked tasks for today yet. Link a task above to update progress automatically.
              </p>
            ) : (
              <div style={{ marginBottom: 14 }}>
                {linkedTasks.map((t) => {
                  const yid = resolveDailyTaskYearlyGoalId(t, yearData);
                  return (
                    <div key={t.id} className="ink-check-row" style={{ alignItems: 'center' }}>
                      <input
                        id={`dt_${t.id}`}
                        type="checkbox"
                        className="ink-checkbox"
                        checked={t.done}
                        onChange={() => toggleTask(t.id)}
                      />
                      <label htmlFor={`dt_${t.id}`} style={{ flex: 1, cursor: 'pointer', fontSize: 14.5 }}>
                        <span className={t.done ? 'checked-text' : ''}>{t.title}</span>
                        {t.isSample && <span className="sample-pill" style={{ marginLeft: 8 }}>Sample</span>}
                        {yid && (
                          <div style={{ marginTop: 2 }}>
                            <span className="lineage-pill">{goalCode(yid, yearData)}</span>
                          </div>
                        )}
                      </label>
                      <button
                        type="button"
                        className="icon-btn compact danger"
                        aria-label={`Delete task ${t.title}`}
                        onClick={() => setDeleteTarget(t)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="eyebrow" style={{ paddingTop: 12, borderTop: '1px dashed var(--rule-strong)', marginBottom: 8 }}>
              Standalone Life Tasks
            </div>
            {standaloneTasks.length === 0 ? (
              <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
                Errands and everyday tasks that belong to no goal live right here.
              </p>
            ) : (
              standaloneTasks.map((t) => (
                <div key={t.id} className="ink-check-row" style={{ alignItems: 'center' }}>
                  <input
                    id={`dt_${t.id}`}
                    type="checkbox"
                    className="ink-checkbox"
                    checked={t.done}
                    onChange={() => toggleTask(t.id)}
                  />
                  <label htmlFor={`dt_${t.id}`} style={{ flex: 1, cursor: 'pointer', fontSize: 14.5 }}>
                    <span className={t.done ? 'checked-text' : ''}>{t.title}</span>
                    {t.isSample && <span className="sample-pill" style={{ marginLeft: 8 }}>Sample</span>}
                  </label>
                  <button
                    type="button"
                    className="icon-btn compact danger"
                    aria-label={`Delete task ${t.title}`}
                    onClick={() => setDeleteTarget(t)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Soft Sage-Mint Time-Block Insert & End-of-day Reflection */}
        <aside className="page-right" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="mint-sheet">
            <div className="eyebrow" style={{ color: 'var(--accent-sage-text)', marginBottom: 10 }}>
              Time-Block Insert
            </div>
            {blocks.length === 0 ? (
              <p className="muted" style={{ fontSize: 13, margin: '0 0 10px' }}>
                Sketch a gentle rhythm for the day.
              </p>
            ) : (
              <div style={{ marginBottom: 12 }}>
                {blocks.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '48px 1fr auto',
                      gap: 8,
                      padding: '6px 0',
                      borderBottom: '1px dashed color-mix(in srgb, var(--accent-sage) 30%, transparent)',
                      alignItems: 'center',
                      fontSize: 13.5,
                    }}
                  >
                    <span className="mono" style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--accent-sage-text)' }}>
                      {b.time}
                    </span>
                    <span>{b.label}</span>
                    <button
                      type="button"
                      className="icon-btn compact danger"
                      aria-label={`Remove block ${b.label}`}
                      onClick={() => removeTimeBlock(b.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={addTimeBlock} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <input
                type="time"
                className="input"
                style={{ width: 104, padding: '5px 7px', fontSize: 12.5 }}
                value={blockTime}
                onChange={(e) => setBlockTime(e.target.value)}
                aria-label="Time slot"
              />
              <input
                className="input"
                style={{ flex: '1 1 120px', padding: '5px 9px', fontSize: 12.5 }}
                value={blockLabel}
                onChange={(e) => setBlockLabel(e.target.value)}
                placeholder="Focus block…"
                aria-label="Time block label"
              />
              <button type="submit" className="btn-ghost" style={{ padding: '5px 9px', fontSize: 12 }}>
                <Plus size={13} />
              </button>
            </form>
          </div>

          <div className="paper-card">
            <div className="eyebrow" style={{ marginBottom: 6 }}>End-of-Day Reflection</div>
            <textarea
              className="textarea"
              style={{ minHeight: 130 }}
              value={noteText}
              onChange={(e) =>
                updateYear((prev) => ({
                  ...prev,
                  dailyNotes: { ...prev.dailyNotes, [selectedDateKey]: e.target.value },
                }))
              }
              placeholder="What went well today? What deserves rest?"
              aria-label="End of day reflection"
            />
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete daily task?"
        description={deleteTarget ? `Delete "${deleteTarget.title}" from ${formatReadableDate(selectedDateKey)}?` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
