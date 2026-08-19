import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, UserStats, LevelProgress, Achievement, UserProfile, ActiveGameState } from '../types';
import { INITIAL_ACHIEVEMENTS } from '../data/achievements';

const KEYS = {
  SETTINGS: '@crossquest_settings',
  STATS: '@crossquest_stats',
  PROGRESS: '@crossquest_progress',
  ACHIEVEMENTS: '@crossquest_achievements',
  AUTH: '@crossquest_auth',
  ACTIVE_GAME_PREFIX: '@crossquest_active_game_',
};

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  themeId: 'paper-classic',
  autoAdvance: true,
  skipFilledCells: true,
  highlightRelatedCells: true,
  hasSeenOnboarding: false,
};

export const DEFAULT_STATS: UserStats = {
  xp: 0,
  coins: 100, // Starting bonus
  starsCount: 0,
  levelsCompleted: 0,
  perfectLevels: 0,
  wordsSolved: 0,
  currentStreak: 1,
  highestStreak: 1,
  hintsUsedTotal: 0,
  fastestSolveSeconds: 9999,
  lastPlayedDate: new Date().toISOString().split('T')[0],
};

const getWebLocalStorage = (): Storage | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Web localStorage inaccessible
  }
  return null;
};

const webStorageGet = (key: string): string | null => {
  const storage = getWebLocalStorage();
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }
  return null;
};

const webStorageSet = (key: string, value: string): void => {
  const storage = getWebLocalStorage();
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      // Ignore write errors (e.g. quota exceeded)
    }
  }
};

const webStorageRemove = (key: string): void => {
  const storage = getWebLocalStorage();
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore
    }
  }
};

class StorageService {
  public async loadSettings(): Promise<AppSettings> {
    try {
      // Try Web localStorage first
      const webData = webStorageGet(KEYS.SETTINGS);
      if (webData) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(webData) };
      }

      // Fallback to AsyncStorage
      const asyncData = await AsyncStorage.getItem(KEYS.SETTINGS);
      if (asyncData) {
        webStorageSet(KEYS.SETTINGS, asyncData);
        return { ...DEFAULT_SETTINGS, ...JSON.parse(asyncData) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_SETTINGS;
  }

  public async saveSettings(settings: AppSettings): Promise<void> {
    const serialized = JSON.stringify(settings);
    webStorageSet(KEYS.SETTINGS, serialized);
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, serialized);
    } catch {
      // Ignore
    }
  }

  public async loadStats(): Promise<UserStats> {
    try {
      const webData = webStorageGet(KEYS.STATS);
      if (webData) {
        return { ...DEFAULT_STATS, ...JSON.parse(webData) };
      }

      const asyncData = await AsyncStorage.getItem(KEYS.STATS);
      if (asyncData) {
        webStorageSet(KEYS.STATS, asyncData);
        return { ...DEFAULT_STATS, ...JSON.parse(asyncData) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_STATS;
  }

  public async saveStats(stats: UserStats): Promise<void> {
    const serialized = JSON.stringify(stats);
    webStorageSet(KEYS.STATS, serialized);
    try {
      await AsyncStorage.setItem(KEYS.STATS, serialized);
    } catch {
      // Ignore
    }
  }

  public async loadProgress(): Promise<Record<string, LevelProgress>> {
    try {
      const webData = webStorageGet(KEYS.PROGRESS);
      if (webData) {
        return JSON.parse(webData);
      }

      const asyncData = await AsyncStorage.getItem(KEYS.PROGRESS);
      if (asyncData) {
        webStorageSet(KEYS.PROGRESS, asyncData);
        return JSON.parse(asyncData);
      }
    } catch {
      // Fallback
    }
    return {};
  }

  public async saveProgress(progress: Record<string, LevelProgress>): Promise<void> {
    const serialized = JSON.stringify(progress);
    webStorageSet(KEYS.PROGRESS, serialized);
    try {
      await AsyncStorage.setItem(KEYS.PROGRESS, serialized);
    } catch {
      // Ignore
    }
  }

  public async loadAchievements(): Promise<Achievement[]> {
    try {
      const webData = webStorageGet(KEYS.ACHIEVEMENTS);
      let saved: Achievement[] | null = null;

      if (webData) {
        saved = JSON.parse(webData);
      } else {
        const asyncData = await AsyncStorage.getItem(KEYS.ACHIEVEMENTS);
        if (asyncData) {
          saved = JSON.parse(asyncData);
          webStorageSet(KEYS.ACHIEVEMENTS, asyncData);
        }
      }

      if (saved) {
        // Merge with initial in case new achievements were added
        return INITIAL_ACHIEVEMENTS.map((init) => {
          const match = saved!.find((s) => s.id === init.id);
          return match ? { ...init, ...match } : init;
        });
      }
    } catch {
      // Fallback
    }
    return INITIAL_ACHIEVEMENTS;
  }

  public async saveAchievements(achievements: Achievement[]): Promise<void> {
    const serialized = JSON.stringify(achievements);
    webStorageSet(KEYS.ACHIEVEMENTS, serialized);
    try {
      await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, serialized);
    } catch {
      // Ignore
    }
  }

  public async loadAuth(): Promise<UserProfile | null> {
    try {
      const webData = webStorageGet(KEYS.AUTH);
      if (webData) {
        return JSON.parse(webData);
      }

      const asyncData = await AsyncStorage.getItem(KEYS.AUTH);
      if (asyncData) {
        webStorageSet(KEYS.AUTH, asyncData);
        return JSON.parse(asyncData);
      }
    } catch {
      // Fallback
    }
    return null;
  }

  public async saveAuth(auth: UserProfile | null): Promise<void> {
    try {
      if (auth) {
        const serialized = JSON.stringify(auth);
        webStorageSet(KEYS.AUTH, serialized);
        await AsyncStorage.setItem(KEYS.AUTH, serialized);
      } else {
        webStorageRemove(KEYS.AUTH);
        await AsyncStorage.removeItem(KEYS.AUTH);
      }
    } catch {
      // Ignore
    }
  }

  // Active in-progress puzzle state per level
  public async loadActiveGame(levelId: string): Promise<ActiveGameState | null> {
    const key = `${KEYS.ACTIVE_GAME_PREFIX}${levelId}`;
    try {
      const webData = webStorageGet(key);
      if (webData) {
        return JSON.parse(webData);
      }

      const asyncData = await AsyncStorage.getItem(key);
      if (asyncData) {
        webStorageSet(key, asyncData);
        return JSON.parse(asyncData);
      }
    } catch {
      // Fallback
    }
    return null;
  }

  public async saveActiveGame(levelId: string, state: ActiveGameState): Promise<void> {
    const key = `${KEYS.ACTIVE_GAME_PREFIX}${levelId}`;
    const serialized = JSON.stringify(state);
    webStorageSet(key, serialized);
    try {
      await AsyncStorage.setItem(key, serialized);
    } catch {
      // Ignore
    }
  }

  public async clearActiveGame(levelId: string): Promise<void> {
    const key = `${KEYS.ACTIVE_GAME_PREFIX}${levelId}`;
    webStorageRemove(key);
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }

  public async clearAllData(): Promise<void> {
    const keysToRemove = [
      KEYS.SETTINGS,
      KEYS.STATS,
      KEYS.PROGRESS,
      KEYS.ACHIEVEMENTS,
      KEYS.AUTH,
    ];

    keysToRemove.forEach((k) => webStorageRemove(k));

    // Clear any active game keys in web localStorage
    const storage = getWebLocalStorage();
    if (storage) {
      try {
        const toDelete: string[] = [];
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k && k.startsWith(KEYS.ACTIVE_GAME_PREFIX)) {
            toDelete.push(k);
          }
        }
        toDelete.forEach((k) => storage.removeItem(k));
      } catch {
        // Ignore
      }
    }

    try {
      await AsyncStorage.multiRemove(keysToRemove);
    } catch {
      // Ignore
    }
  }
}

export const storageService = new StorageService();

