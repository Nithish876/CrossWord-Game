import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, UserStats, LevelProgress, Achievement, UserProfile } from '../types';
import { INITIAL_ACHIEVEMENTS } from '../data/achievements';

const KEYS = {
  SETTINGS: '@crossquest_settings',
  STATS: '@crossquest_stats',
  PROGRESS: '@crossquest_progress',
  ACHIEVEMENTS: '@crossquest_achievements',
  AUTH: '@crossquest_auth',
};

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  themeId: 'emerald-glass',
  autoAdvance: true,
  skipFilledCells: true,
  highlightRelatedCells: true,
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

class StorageService {
  public async loadSettings(): Promise<AppSettings> {
    try {
      const data = await AsyncStorage.getItem(KEYS.SETTINGS);
      if (data) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_SETTINGS;
  }

  public async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }

  public async loadStats(): Promise<UserStats> {
    try {
      const data = await AsyncStorage.getItem(KEYS.STATS);
      if (data) {
        return { ...DEFAULT_STATS, ...JSON.parse(data) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_STATS;
  }

  public async saveStats(stats: UserStats): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(stats));
    } catch {
      // Ignore
    }
  }

  public async loadProgress(): Promise<Record<string, LevelProgress>> {
    try {
      const data = await AsyncStorage.getItem(KEYS.PROGRESS);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    return {};
  }

  public async saveProgress(progress: Record<string, LevelProgress>): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
    } catch {
      // Ignore
    }
  }

  public async loadAchievements(): Promise<Achievement[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ACHIEVEMENTS);
      if (data) {
        const saved: Achievement[] = JSON.parse(data);
        // Merge with initial in case new achievements were added
        return INITIAL_ACHIEVEMENTS.map((init) => {
          const match = saved.find((s) => s.id === init.id);
          return match ? { ...init, ...match } : init;
        });
      }
    } catch {
      // Fallback
    }
    return INITIAL_ACHIEVEMENTS;
  }

  public async saveAchievements(achievements: Achievement[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
    } catch {
      // Ignore
    }
  }

  public async loadAuth(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.AUTH);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    return null;
  }

  public async saveAuth(auth: UserProfile | null): Promise<void> {
    try {
      if (auth) {
        await AsyncStorage.setItem(KEYS.AUTH, JSON.stringify(auth));
      } else {
        await AsyncStorage.removeItem(KEYS.AUTH);
      }
    } catch {
      // Ignore
    }
  }

  public async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        KEYS.SETTINGS,
        KEYS.STATS,
        KEYS.PROGRESS,
        KEYS.ACHIEVEMENTS,
        KEYS.AUTH,
      ]);
    } catch {
      // Ignore
    }
  }
}

export const storageService = new StorageService();
