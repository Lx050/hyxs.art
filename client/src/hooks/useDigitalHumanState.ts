import { useState, useEffect, useCallback, useMemo } from 'react';

/**
 * Persistent state management for the Digital Human page.
 * Stores user interaction history in localStorage so the page
 * feels like a proper application with memory.
 */

const STORAGE_KEY = 'huayun_digital_human_state';

interface InteractionRecord {
  characterId: string;
  /** ISO timestamp of first view */
  firstViewedAt: string;
  /** ISO timestamp of most recent view */
  lastViewedAt: string;
  /** Number of times the detail panel was opened */
  viewCount: number;
  /** Whether user triggered the demo overlay */
  demoViewed: boolean;
  /** Whether user triggered AI video generation */
  videoGenerated: boolean;
  /** Which activity was last selected (if any) */
  lastActivity?: string;
  /** User marked as favorite */
  isFavorite: boolean;
}

interface PersistedState {
  /** Active filter tab */
  activeFilter: 'all' | 'wenren' | 'wujiang';
  /** Last selected character id */
  lastSelectedId: string | null;
  /** Per-character interaction records */
  interactions: Record<string, InteractionRecord>;
  /** Ordered list of recently viewed character ids (most recent first) */
  recentlyViewed: string[];
  /** Total session count */
  sessionCount: number;
}

const DEFAULT_STATE: PersistedState = {
  activeFilter: 'all',
  lastSelectedId: null,
  interactions: {},
  recentlyViewed: [],
  sessionCount: 0,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE, sessionCount: 1 };
    const parsed = JSON.parse(raw) as PersistedState;
    return { ...DEFAULT_STATE, ...parsed, sessionCount: (parsed.sessionCount || 0) + 1 };
  } catch {
    return { ...DEFAULT_STATE, sessionCount: 1 };
  }
}

function saveState(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

export function useDigitalHumanState() {
  const [state, setState] = useState<PersistedState>(loadState);

  // Persist on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  const setActiveFilter = useCallback((filter: 'all' | 'wenren' | 'wujiang') => {
    setState(prev => ({ ...prev, activeFilter: filter }));
  }, []);

  const recordCharacterView = useCallback((characterId: string) => {
    setState(prev => {
      const now = new Date().toISOString();
      const existing = prev.interactions[characterId];
      const updated: InteractionRecord = existing
        ? { ...existing, lastViewedAt: now, viewCount: existing.viewCount + 1 }
        : {
            characterId,
            firstViewedAt: now,
            lastViewedAt: now,
            viewCount: 1,
            demoViewed: false,
            videoGenerated: false,
            isFavorite: false,
          };

      // Update recently viewed (move to front, cap at 10)
      const recentlyViewed = [
        characterId,
        ...prev.recentlyViewed.filter(id => id !== characterId),
      ].slice(0, 10);

      return {
        ...prev,
        lastSelectedId: characterId,
        interactions: { ...prev.interactions, [characterId]: updated },
        recentlyViewed,
      };
    });
  }, []);

  const recordDemoView = useCallback((characterId: string) => {
    setState(prev => {
      const existing = prev.interactions[characterId];
      if (!existing) return prev;
      return {
        ...prev,
        interactions: {
          ...prev.interactions,
          [characterId]: { ...existing, demoViewed: true },
        },
      };
    });
  }, []);

  const recordVideoGeneration = useCallback((characterId: string) => {
    setState(prev => {
      const existing = prev.interactions[characterId];
      if (!existing) return prev;
      return {
        ...prev,
        interactions: {
          ...prev.interactions,
          [characterId]: { ...existing, videoGenerated: true },
        },
      };
    });
  }, []);

  const recordActivity = useCallback((characterId: string, activityName: string) => {
    setState(prev => {
      const existing = prev.interactions[characterId];
      if (!existing) return prev;
      return {
        ...prev,
        interactions: {
          ...prev.interactions,
          [characterId]: { ...existing, lastActivity: activityName },
        },
      };
    });
  }, []);

  const toggleFavorite = useCallback((characterId: string) => {
    setState(prev => {
      const existing = prev.interactions[characterId];
      if (!existing) return prev;
      return {
        ...prev,
        interactions: {
          ...prev.interactions,
          [characterId]: { ...existing, isFavorite: !existing.isFavorite },
        },
      };
    });
  }, []);

  const getInteraction = useCallback((characterId: string): InteractionRecord | null => {
    return state.interactions[characterId] || null;
  }, [state.interactions]);

  const stats = useMemo(() => {
    const records = Object.values(state.interactions);
    return {
      totalViewed: records.length,
      totalDemos: records.filter(r => r.demoViewed).length,
      totalVideos: records.filter(r => r.videoGenerated).length,
      totalFavorites: records.filter(r => r.isFavorite).length,
      totalInteractions: records.reduce((sum, r) => sum + r.viewCount, 0),
    };
  }, [state.interactions]);

  return {
    activeFilter: state.activeFilter,
    lastSelectedId: state.lastSelectedId,
    recentlyViewed: state.recentlyViewed,
    interactions: state.interactions,
    sessionCount: state.sessionCount,
    stats,
    setActiveFilter,
    recordCharacterView,
    recordDemoView,
    recordVideoGeneration,
    recordActivity,
    toggleFavorite,
    getInteraction,
  };
}
