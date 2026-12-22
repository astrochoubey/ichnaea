import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { IchnaeaState, NavSection, ThemeMode, YearData } from '../types/ichnaea';
import { buildInitialState, buildSampleYear2027, stripSampleData } from '../lib/sampleData';
import { collectAllMedia, createEmptyYear, loadState, saveMedia, saveState } from '../lib/storage';
import { defaultDateForYear, defaultMonthForYear, weekKeyFromDateKey } from '../lib/dates';

interface IchnaeaContextValue {
  ready: boolean;
  state: IchnaeaState;
  yearData: YearData;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  selectedQuarter: 1 | 2 | 3 | 4;
  setSelectedQuarter: (q: 1 | 2 | 3 | 4) => void;
  selectedMonth: number;
  setSelectedMonth: (m: number) => void;
  selectedWeekKey: string;
  setSelectedWeekKey: (wk: string) => void;
  selectedDateKey: string;
  setSelectedDateKey: (dk: string) => void;
  saveStatus: 'saved' | 'saving';
  toast: string | null;
  notify: (msg: string) => void;
  toggleTheme: () => void;
  switchYear: (year: number) => void;
  addYear: (year: number) => void;
  updateYear: (updater: (prev: YearData) => YearData) => void;
  clearSampleForActiveYear: () => void;
  loadSampleIntoActiveYear: () => void;
  exportBackup: () => Promise<void>;
  importBackup: (file: File) => Promise<void>;
}

const IchnaeaContext = createContext<IchnaeaContextValue | null>(null);

export function IchnaeaProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<IchnaeaState>(() => buildInitialState());
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [selectedQuarter, setSelectedQuarter] = useState<1 | 2 | 3 | 4>(1);
  const [selectedMonth, setSelectedMonth] = useState<number>(() => defaultMonthForYear(2027));
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => defaultDateForYear(2027));
  const [selectedWeekKey, setSelectedWeekKey] = useState<string>(() =>
    weekKeyFromDateKey(defaultDateForYear(2027))
  );
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const saveTimer = useRef<number | null>(null);
  const hydratedRef = useRef(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Hydrate persisted state from IndexedDB / localStorage on first load
  useEffect(() => {
    let active = true;
    loadState().then((loaded) => {
      if (!active) return;
      const initial = loaded && loaded.years && Object.keys(loaded.years).length > 0 ? loaded : buildInitialState();
      setState(initial);
      const yr = initial.activeYear;
      const dk = defaultDateForYear(yr);
      setSelectedDateKey(dk);
      setSelectedWeekKey(weekKeyFromDateKey(dk));
      setSelectedMonth(defaultMonthForYear(yr));
      document.documentElement.setAttribute('data-theme', initial.theme || 'light');
      hydratedRef.current = true;
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Apply theme attribute whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Debounced autosave to IndexedDB + localStorage
  useEffect(() => {
    if (!hydratedRef.current) return;
    setSaveStatus('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void saveState(state).then(() => setSaveStatus('saved'));
    }, 220);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [state]);

  const yearData = state.years[state.activeYear] ?? createEmptyYear(state.activeYear);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next: ThemeMode = prev.theme === 'light' ? 'dark' : 'light';
      return { ...prev, theme: next };
    });
  }, []);

  const syncDatesToYear = useCallback((year: number) => {
    const dk = defaultDateForYear(year);
    setSelectedDateKey(dk);
    setSelectedWeekKey(weekKeyFromDateKey(dk));
    setSelectedMonth(defaultMonthForYear(year));
  }, []);

  const switchYear = useCallback(
    (year: number) => {
      setState((prev) => ({
        ...prev,
        activeYear: year,
        years: prev.years[year] ? prev.years : { ...prev.years, [year]: createEmptyYear(year) },
      }));
      syncDatesToYear(year);
    },
    [syncDatesToYear]
  );

  const addYear = useCallback(
    (year: number) => {
      if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        notify('Choose a valid year between 2000 and 2100.');
        return;
      }
      setState((prev) => ({
        ...prev,
        activeYear: year,
        years: prev.years[year] ? prev.years : { ...prev.years, [year]: createEmptyYear(year) },
      }));
      syncDatesToYear(year);
      notify(`Opened notebook for ${year}`);
    },
    [notify, syncDatesToYear]
  );

  const updateYear = useCallback((updater: (prev: YearData) => YearData) => {
    setState((prev) => {
      const current = prev.years[prev.activeYear] ?? createEmptyYear(prev.activeYear);
      const next = updater(current);
      return {
        ...prev,
        years: {
          ...prev.years,
          [prev.activeYear]: next,
        },
      };
    });
  }, []);

  const clearSampleForActiveYear = useCallback(() => {
    updateYear((prev) => stripSampleData(prev));
    notify('Sample data removed — your notebook is clean.');
  }, [notify, updateYear]);

  const loadSampleIntoActiveYear = useCallback(() => {
    setState((prev) => {
      const sample = buildSampleYear2027();
      sample.year = prev.activeYear;
      return {
        ...prev,
        years: {
          ...prev.years,
          [prev.activeYear]: sample,
        },
      };
    });
    notify('Loaded sample 2027 notebook.');
  }, [notify]);

  const exportBackup = useCallback(async () => {
    try {
      const media = await collectAllMedia(state);
      const payload = {
        app: 'ichnaea',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        state,
        media,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ichnaea-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Backup exported as JSON.');
    } catch {
      notify('Could not export backup.');
    }
  }, [notify, state]);

  const importBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || parsed.app !== 'ichnaea' || !parsed.state?.years) {
          notify('Invalid Ichnaea backup file.');
          return;
        }
        if (parsed.media && typeof parsed.media === 'object') {
          for (const [id, dataUrl] of Object.entries(parsed.media)) {
            if (typeof dataUrl === 'string') {
              await saveMedia(id, dataUrl);
            }
          }
        }
        const importedState = parsed.state as IchnaeaState;
        setState(importedState);
        await saveState(importedState);
        syncDatesToYear(importedState.activeYear);
        notify('Backup restored successfully.');
      } catch {
        notify('Could not read backup file.');
      }
    },
    [notify, syncDatesToYear]
  );

  return (
    <IchnaeaContext.Provider
      value={{
        ready,
        state,
        yearData,
        activeNav,
        setActiveNav,
        selectedQuarter,
        setSelectedQuarter,
        selectedMonth,
        setSelectedMonth,
        selectedWeekKey,
        setSelectedWeekKey,
        selectedDateKey,
        setSelectedDateKey,
        saveStatus,
        toast,
        notify,
        toggleTheme,
        switchYear,
        addYear,
        updateYear,
        clearSampleForActiveYear,
        loadSampleIntoActiveYear,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </IchnaeaContext.Provider>
  );
}

export function useIchnaea(): IchnaeaContextValue {
  const ctx = useContext(IchnaeaContext);
  if (!ctx) throw new Error('useIchnaea must be used inside IchnaeaProvider');
  return ctx;
}
