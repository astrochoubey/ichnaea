import { useState } from 'react';
import { ArrowRight, Check, Pencil, Plus, Sparkles } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import {
  goalCode,
  goalProgress,
  monthProgress,
  overallYearProgress,
  quarterProgress,
  resolveDailyTaskYearlyGoalId,
} from '../lib/progress';
import { MONTH_SHORT, formatShortDate, todayDateKey } from '../lib/dates';
import type { Quarter } from '../types/ichnaea';

export function DashboardView() {
  const {
    yearData,
    updateYear,
    setActiveNav,
    setSelectedQuarter,
    setSelectedMonth,
    setSelectedDateKey,
    notify,
  } = useIchnaea();

  const [editingTheme, setEditingTheme] = useState(false);
  const [themeTitleDraft, setThemeTitleDraft] = useState(yearData.themeTitle);
  const [themeSubDraft, setThemeSubDraft] = useState(yearData.themeSubtitle);

  const overall = overallYearProgress(yearData);
  const progressList = yearData.yearlyGoals.map((g) => ({
    goal: g,
    progress: goalProgress(g.id, yearData),
  }));

  const completedCount = progressList.filter((p) => p.progress.status === 'completed').length;
  const ongoingCount = progressList.filter((p) => p.progress.status === 'ongoing').length;
  const pendingCount = progressList.filter((p) => p.progress.status === 'pending').length;

  // Next actions: prefer incomplete daily tasks, then incomplete weekly goals, then quarterly steps
  const nextDaily = yearData.dailyTasks.filter((t) => !t.done).slice(0, 4);
  const nextSteps = yearData.quarterlySteps.filter((s) => !s.done).slice(0, 3);

  // Upcoming milestones & deadlines sorted chronologically
  const today = todayDateKey();
  const milestones: { id: string; title: string; subtitle: string; date: string; urgent: boolean; nav: 'goals' | 'quarterly' }[] = [
    ...yearData.yearlyGoals
      .filter((g) => g.deadline)
      .map((g) => ({
        id: `m_g_${g.id}`,
        title: g.title,
        subtitle: `${goalCode(g.id, yearData)} · Yearly deadline`,
        date: g.deadline!,
        urgent: g.deadline! <= today,
        nav: 'goals' as const,
      })),
    ...yearData.quarterlySteps
      .filter((s) => s.dueDate && !s.done)
      .map((s) => ({
        id: `m_s_${s.id}`,
        title: s.title,
        subtitle: `${goalCode(s.yearlyGoalId, yearData)} · Q${s.quarter} step`,
        date: s.dueDate!,
        urgent: s.dueDate! <= today,
        nav: 'quarterly' as const,
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const openThemeEditor = () => {
    setThemeTitleDraft(yearData.themeTitle);
    setThemeSubDraft(yearData.themeSubtitle);
    setEditingTheme(true);
  };

  const saveTheme = () => {
    updateYear((prev) => ({
      ...prev,
      themeTitle: themeTitleDraft.trim(),
      themeSubtitle: themeSubDraft.trim(),
    }));
    setEditingTheme(false);
    notify('Theme of the Year saved.');
  };

  const toggleDailyTask = (taskId: string) => {
    updateYear((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const toggleQuarterStep = (stepId: string) => {
    updateYear((prev) => ({
      ...prev,
      quarterlySteps: prev.quarterlySteps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
    }));
  };

  const activeMonth = new Date().getFullYear() === yearData.year ? new Date().getMonth() + 1 : 1;

  return (
    <div>
      {/* Denim Slate Header Band with Theme of the Year & Overall Progress */}
      <div className="denim-header">
        <div style={{ flex: '1 1 380px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="denim-year-badge">{yearData.year}</span>
            <span
              className="mono"
              style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.9 }}
            >
              Theme of the Year · Dominante
            </span>
            <button type="button" className="denim-btn" onClick={openThemeEditor} style={{ padding: '3px 9px' }}>
              <Pencil size={12} /> {yearData.themeTitle ? 'Edit theme' : 'Set theme'}
            </button>
          </div>
          <h1 className="denim-header-title">
            {yearData.themeTitle ? (
              <em>{yearData.themeTitle}</em>
            ) : (
              <span style={{ opacity: 0.88 }}>Give {yearData.year} a personal theme</span>
            )}
          </h1>
          <p className="denim-header-sub">
            {yearData.themeSubtitle ||
              'A single overarching intention that guides your goals, quarters, and everyday decisions.'}
          </p>
        </div>

        <div className="ruler-box">
          <div className="ruler-top">
            <span style={{ fontWeight: 600 }}>Overall Yearly Progress</span>
            <span className="ruler-pct">{overall}%</span>
          </div>
          <div
            className="ruler-track"
            role="progressbar"
            aria-valuenow={overall}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall yearly goal progress"
          >
            <div className="ruler-fill" style={{ width: `${overall}%` }} />
          </div>
          <div
            className="mono"
            style={{ display: 'flex', justifyContent: 'space-between', marginTop: 7, fontSize: 11, opacity: 0.9 }}
          >
            {([1, 2, 3, 4] as Quarter[]).map((q) => {
              const qp = quarterProgress(q, yearData);
              return (
                <span key={q}>
                  Q{q}: {qp.percent === null ? '—' : `${qp.percent}%`}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inline Theme Edit Modal */}
      {editingTheme && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="theme-edit-title">
          <div className="modal-card">
            <div className="eyebrow" style={{ marginBottom: 4 }}>
              {yearData.year} · Dominante
            </div>
            <h2 id="theme-edit-title" className="serif" style={{ margin: '0 0 14px', fontSize: '1.35rem' }}>
              Theme of the Year
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className="field">
                <span className="field-label">Theme title</span>
                <input
                  className="input"
                  value={themeTitleDraft}
                  onChange={(e) => setThemeTitleDraft(e.target.value)}
                  placeholder="e.g. The Year of the Great Lock-in"
                  autoFocus
                />
              </label>
              <label className="field">
                <span className="field-label">Intention / subtitle</span>
                <textarea
                  className="textarea"
                  value={themeSubDraft}
                  onChange={(e) => setThemeSubDraft(e.target.value)}
                  placeholder="What does this theme ask of you when days get busy?"
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="btn-ghost" onClick={() => setEditingTheme(false)}>
                  Cancel
                </button>
                <button type="button" className="btn-primary" onClick={saveTheme}>
                  <Check size={15} /> Save Theme
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Open Two-Page Spread + Vertical Month Rail */}
      <div className="spread-grid-rail">
        <div className="page-left">
          {/* Status Ledger Counts */}
          <div className="ledger-grid" style={{ marginBottom: 22 }}>
            <div className="ledger-cell">
              <div className="ledger-num">{completedCount}</div>
              <div className="ledger-label">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-sage)' }} />
                Completed
              </div>
            </div>
            <div className="ledger-cell">
              <div className="ledger-num">{ongoingCount}</div>
              <div className="ledger-label">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-denim)' }} />
                Ongoing
              </div>
            </div>
            <div className="ledger-cell">
              <div className="ledger-num">{pendingCount}</div>
              <div className="ledger-label">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-ochre)' }} />
                Pending
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="eyebrow">Yearly Goals Progress</span>
            <button type="button" className="btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setActiveNav('goals')}>
              <Plus size={13} /> Manage Goals
            </button>
          </div>

          {progressList.length === 0 ? (
            <div className="empty-state">
              <Sparkles size={22} color="var(--accent-denim)" />
              <h3 className="empty-title">No goals mapped for {yearData.year} yet</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14, maxWidth: 380 }}>
                Start in the Brainstorming pad to capture ideas, or jump straight to Yearly Goals to define your five-part goals.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
                <button type="button" className="btn-primary" onClick={() => setActiveNav('goals')}>
                  Create First Goal
                </button>
                <button type="button" className="btn-ghost" onClick={() => setActiveNav('brainstorm')}>
                  Open Brainstorming
                </button>
              </div>
            </div>
          ) : (
            <div>
              {progressList.map(({ goal, progress }, idx) => {
                const barClass =
                  progress.status === 'completed'
                    ? 'bar-sage'
                    : progress.status === 'ongoing'
                      ? 'bar-denim'
                      : 'bar-ochre';
                return (
                  <article key={goal.id} className="goal-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-denim)' }}>
                            Y{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveNav('goals')}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              fontWeight: 600,
                              fontSize: 15,
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            {goal.title}
                          </button>
                          {goal.isSample && <span className="sample-pill">Sample</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, alignItems: 'center' }}>
                          {goal.tagIds.map((tid) => {
                            const tag = yearData.tags.find((t) => t.id === tid);
                            if (!tag) return null;
                            return (
                              <span key={tid} className={`chip chip-${tag.color}`}>
                                {tag.label}
                              </span>
                            );
                          })}
                          {goal.quarters.length > 0 && (
                            <span className="chip chip-sky">
                              {goal.quarters.map((q) => `Q${q}`).join(' · ')}
                            </span>
                          )}
                          <span className="mono muted" style={{ fontSize: 11 }}>
                            {progress.hasTrackedItems
                              ? `${progress.completedCount} / ${progress.totalCount} linked units`
                              : `Manual status (${progress.status})`}
                          </span>
                        </div>
                      </div>
                      <span className="mono" style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {progress.percent}%
                      </span>
                    </div>
                    <div className="bar-track" style={{ marginTop: 8 }}>
                      <div className={`bar-fill ${barClass}`} style={{ width: `${progress.percent}%` }} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Monthly Overview Matrix */}
          <div style={{ marginTop: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="eyebrow">Monthly Overview</span>
              <span className="muted" style={{ fontSize: 12 }}>Click a month to plan</span>
            </div>
            <div className="month-matrix">
              {MONTH_SHORT.map((label, i) => {
                const m = i + 1;
                const mp = monthProgress(m, yearData);
                return (
                  <button
                    key={label}
                    type="button"
                    className={`period-cell ${m === activeMonth ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedMonth(m);
                      setActiveNav('monthly');
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span className="mono" style={{ fontSize: 11, fontWeight: 700 }}>{label}</span>
                      <span className="mono muted" style={{ fontSize: 11 }}>
                        {mp.percent === null ? '—' : `${mp.percent}%`}
                      </span>
                    </div>
                    <div className="bar-track" style={{ height: 5, marginTop: 6 }}>
                      <div
                        className="bar-fill bar-sage"
                        style={{ width: `${mp.percent ?? 0}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Page — Next Actions, Milestones & Quarterly Overview */}
        <div className="page-right" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Tipped-in Butter Focus Note: Next Actions */}
          <section className="butter-note taped" aria-label="Next actions">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h2 className="serif" style={{ margin: 0, fontSize: '1.1rem' }}>Next Actions</h2>
              <button
                type="button"
                className="icon-btn compact"
                style={{ fontSize: 11.5 }}
                onClick={() => setActiveNav('daily')}
              >
                Daily <ArrowRight size={12} />
              </button>
            </div>

            {nextDaily.length === 0 && nextSteps.length === 0 ? (
              <p className="muted" style={{ margin: '6px 0 0', fontSize: 13.5 }}>
                Nothing waiting right now. Add a daily task or break a quarterly goal into steps.
              </p>
            ) : (
              <div>
                {nextDaily.map((t) => {
                  const yid = resolveDailyTaskYearlyGoalId(t, yearData);
                  return (
                    <div key={t.id} className="ink-check-row">
                      <input
                        id={`dash_dt_${t.id}`}
                        type="checkbox"
                        className="ink-checkbox"
                        checked={t.done}
                        onChange={() => toggleDailyTask(t.id)}
                      />
                      <label htmlFor={`dash_dt_${t.id}`} style={{ cursor: 'pointer', fontSize: 13.5, flex: 1 }}>
                        <span className={t.done ? 'checked-text' : ''}>{t.title}</span>
                        <div style={{ display: 'flex', gap: 6, marginTop: 3, flexWrap: 'wrap' }}>
                          {yid ? (
                            <span className="lineage-pill">{goalCode(yid, yearData)} · Daily</span>
                          ) : (
                            <span className="muted" style={{ fontSize: 11 }}>Standalone</span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setSelectedDateKey(t.dateKey);
                              setActiveNav('daily');
                            }}
                            style={{ background: 'none', border: 'none', padding: 0, fontSize: 11, color: 'var(--ink-muted)', cursor: 'pointer' }}
                            className="mono"
                          >
                            {formatShortDate(t.dateKey)}
                          </button>
                        </div>
                      </label>
                    </div>
                  );
                })}

                {nextDaily.length === 0 &&
                  nextSteps.map((s) => (
                    <div key={s.id} className="ink-check-row">
                      <input
                        id={`dash_qs_${s.id}`}
                        type="checkbox"
                        className="ink-checkbox"
                        checked={s.done}
                        onChange={() => toggleQuarterStep(s.id)}
                      />
                      <label htmlFor={`dash_qs_${s.id}`} style={{ cursor: 'pointer', fontSize: 13.5, flex: 1 }}>
                        <span>{s.title}</span>
                        <div style={{ marginTop: 3 }}>
                          <span className="lineage-pill">{goalCode(s.yearlyGoalId, yearData)} › Q{s.quarter}</span>
                        </div>
                      </label>
                    </div>
                  ))}
              </div>
            )}
          </section>

          {/* Upcoming Milestones */}
          <section className="paper-card" aria-label="Upcoming milestones and deadlines">
            <div className="eyebrow">Horizon &amp; Deadlines</div>
            {milestones.length === 0 ? (
              <p className="muted" style={{ margin: '10px 0 0', fontSize: 13.5 }}>
                Add deadlines to your Yearly Goals or Quarterly Steps to keep key dates in view here.
              </p>
            ) : (
              <div>
                {milestones.map((m) => (
                  <div key={m.id} className={`milestone-row ${m.urgent ? 'urgent' : ''}`}>
                    <div style={{ minWidth: 0 }}>
                      <button
                        type="button"
                        onClick={() => setActiveNav(m.nav)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          fontWeight: 600,
                          fontSize: 13.5,
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        {m.title}
                      </button>
                      <div className="muted" style={{ fontSize: 12 }}>{m.subtitle}</div>
                    </div>
                    <span
                      className="mono"
                      style={{
                        fontSize: 11.5,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        color: m.urgent ? 'var(--accent-vermilion)' : 'var(--accent-ochre-text)',
                      }}
                    >
                      {formatShortDate(m.date)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Quarterly Rhythm */}
          <section aria-label="Quarterly progress overview">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Quarterly Overview</div>
            <div className="quarter-grid">
              {([1, 2, 3, 4] as Quarter[]).map((q) => {
                const qp = quarterProgress(q, yearData);
                return (
                  <button
                    key={q}
                    type="button"
                    className="period-cell"
                    onClick={() => {
                      setSelectedQuarter(q);
                      setActiveNav('quarterly');
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span className="mono" style={{ fontSize: 11.5, fontWeight: 700 }}>Q{q}</span>
                      <span className="mono muted" style={{ fontSize: 11 }}>
                        {qp.percent === null ? '—' : `${qp.percent}%`}
                      </span>
                    </div>
                    <div className="bar-track" style={{ height: 5, marginTop: 7 }}>
                      <div
                        className="bar-fill bar-denim"
                        style={{ width: `${qp.percent ?? 0}%` }}
                      />
                    </div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
                      {qp.count} {qp.count === 1 ? 'step' : 'steps'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Vertical Month Index Rail */}
        <aside className="index-rail" aria-label="Jump to month">
          {MONTH_SHORT.map((label, i) => {
            const m = i + 1;
            return (
              <button
                key={label}
                type="button"
                className={`rail-tab ${m === activeMonth ? 'active' : ''}`}
                onClick={() => {
                  setSelectedMonth(m);
                  setActiveNav('monthly');
                }}
              >
                {label}
              </button>
            );
          })}
        </aside>
      </div>
    </div>
  );
}
