import { useRef, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckSquare,
  Download,
  LayoutDashboard,
  Lightbulb,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Target,
  Trash2,
  Upload,
} from 'lucide-react';
import { useIchnaea } from './state/IchnaeaContext';
import { hasAnySampleData } from './lib/sampleData';
import { CompassMark } from './components/Motifs';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardView } from './views/DashboardView';
import { EnvisionView } from './views/EnvisionView';
import { BrainstormView } from './views/BrainstormView';
import { YearlyGoalsView } from './views/YearlyGoalsView';
import { QuarterlyView } from './views/QuarterlyView';
import { MonthlyView } from './views/MonthlyView';
import { WeeklyView } from './views/WeeklyView';
import { DailyView } from './views/DailyView';
import type { NavSection } from './types/ichnaea';

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'envision', label: 'Vision & Letters', icon: Sparkles },
  { id: 'brainstorm', label: 'Brainstorm', icon: Lightbulb },
  { id: 'goals', label: 'Yearly Goals', icon: Target },
  { id: 'quarterly', label: 'Quarterly', icon: Calendar },
  { id: 'monthly', label: 'Monthly', icon: CalendarDays },
  { id: 'weekly', label: 'Weekly', icon: CalendarDays },
  { id: 'daily', label: 'Daily', icon: CheckSquare },
];

export function App() {
  const {
    ready,
    state,
    yearData,
    activeNav,
    setActiveNav,
    saveStatus,
    toast,
    toggleTheme,
    switchYear,
    addYear,
    clearSampleForActiveYear,
    loadSampleIntoActiveYear,
    exportBackup,
    importBackup,
  } = useIchnaea();

  const [newYearOpen, setNewYearOpen] = useState(false);
  const [newYearInput, setNewYearInput] = useState(String(state.activeYear + 1));
  const [confirmClearSample, setConfirmClearSample] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  if (!ready) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--ink-muted)' }}>
        <span className="mono">Opening notebook…</span>
      </div>
    );
  }

  const years = Object.keys(state.years)
    .map(Number)
    .sort((a, b) => a - b);

  const showSampleBanner = hasAnySampleData(yearData);

  const handleAddYear = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(newYearInput);
    addYear(parsed);
    setNewYearOpen(false);
  };

  return (
    <div>
      {/* Sticky Stationery Topbar */}
      <header className="app-topbar">
        <div className="app-topbar-inner">
          <button type="button" className="brand-btn" onClick={() => setActiveNav('dashboard')}>
            <CompassMark size={26} />
            <span className="brand-word">Ichnaea</span>
          </button>

          <div className="topbar-controls">
            <span className="save-indicator" aria-live="polite">
              ● {saveStatus === 'saving' ? 'Saving…' : 'Saved'}
            </span>

            <div className="year-switcher" aria-label="Active year selector">
              <select
                className="year-select"
                value={state.activeYear}
                onChange={(e) => switchYear(Number(e.target.value))}
                aria-label="Switch planning year"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="icon-btn compact"
                title="Add another year"
                aria-label="Add another planning year"
                onClick={() => {
                  setNewYearInput(String(Math.max(...years) + 1));
                  setNewYearOpen(true);
                }}
              >
                <Plus size={14} />
              </button>
            </div>

            <button type="button" className="icon-btn" onClick={() => void exportBackup()} title="Export JSON backup">
              <Download size={14} /> Backup
            </button>

            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void importBackup(f);
                e.target.value = '';
              }}
            />
            <button type="button" className="icon-btn" onClick={() => importRef.current?.click()} title="Import JSON backup">
              <Upload size={14} /> Restore
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${state.theme === 'light' ? 'Candlelit Study dark' : 'Sunlit Desk light'} theme`}
            >
              {state.theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              {state.theme === 'light' ? 'Study' : 'Sunlit'}
            </button>
          </div>
        </div>
      </header>

      <main className="workspace">
        {/* Sample Data Notice (clearly labelled and removable) */}
        {showSampleBanner && (
          <div className="sample-banner" role="status">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="sample-pill">Sample Data</span>
              <span>
                Showing illustrative {yearData.year} entries marked <strong>Sample</strong> so you can explore the full hierarchy.
              </span>
            </div>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => setConfirmClearSample(true)}
            >
              <Trash2 size={12} /> Remove Sample Data
            </button>
          </div>
        )}

        {/* Top Notebook Divider Tabs */}
        <nav className="notebook-tabs" role="tablist" aria-label="Planning sections">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeNav === id}
              className="notebook-tab"
              onClick={() => setActiveNav(id)}
            >
              <Icon size={14} strokeWidth={1.7} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Active Notebook Spread */}
        <div className="notebook-frame" role="tabpanel">
          {activeNav === 'dashboard' && <DashboardView />}
          {activeNav === 'envision' && <EnvisionView />}
          {activeNav === 'brainstorm' && <BrainstormView />}
          {activeNav === 'goals' && <YearlyGoalsView />}
          {activeNav === 'quarterly' && <QuarterlyView />}
          {activeNav === 'monthly' && <MonthlyView />}
          {activeNav === 'weekly' && <WeeklyView />}
          {activeNav === 'daily' && <DailyView />}
        </div>

        <footer className="app-footer">
          Ichnaea · Stored privately on this device (IndexedDB) ·{' '}
          {!showSampleBanner && yearData.yearlyGoals.length === 0 && (
            <button
              type="button"
              onClick={loadSampleIntoActiveYear}
              style={{ background: 'none', border: 'none', color: 'var(--accent-denim)', cursor: 'pointer', textDecoration: 'underline', fontFamily: 'inherit', fontSize: 'inherit' }}
            >
              Load sample data
            </button>
          )}
        </footer>
      </main>

      {/* Add Year Modal */}
      {newYearOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-year-title">
          <form className="modal-card" onSubmit={handleAddYear}>
            <div className="eyebrow">New Notebook</div>
            <h2 id="add-year-title" className="serif" style={{ margin: '4px 0 12px', fontSize: '1.3rem' }}>
              Create a planning year
            </h2>
            <label className="field">
              <span className="field-label">Year</span>
              <input
                type="number"
                className="input mono"
                min={2000}
                max={2100}
                value={newYearInput}
                onChange={(e) => setNewYearInput(e.target.value)}
                autoFocus
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn-ghost" onClick={() => setNewYearOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Open Year
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Remove Sample Data */}
      <ConfirmDialog
        open={confirmClearSample}
        title="Remove sample data?"
        description="This removes all entries marked Sample from the active year while keeping anything you wrote."
        confirmLabel="Remove Samples"
        onConfirm={() => {
          clearSampleForActiveYear();
          setConfirmClearSample(false);
        }}
        onCancel={() => setConfirmClearSample(false)}
      />

      {toast && (
        <div className="toast-msg" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
