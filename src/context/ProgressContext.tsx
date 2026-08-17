import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { UserStats, LevelProgress, Achievement, RankInfo } from '../types';
import { storageService, DEFAULT_STATS } from '../services/storageService';
import { getRankByXP, getRankProgress } from '../data/ranks';
import { INITIAL_ACHIEVEMENTS } from '../data/achievements';
import { STAGES } from '../data/stages';
import { LEVELS } from '../data/levels';
import { soundService } from '../services/soundService';
import { hapticsService } from '../services/hapticsService';

interface ProgressContextType {
  stats: UserStats;
  progress: Record<string, LevelProgress>;
  achievements: Achievement[];
  currentRank: RankInfo;
  rankProgress: ReturnType<typeof getRankProgress>;
  recordLevelCompletion: (
    levelId: string,
    stars: number,
    score: number,
    timeSeconds: number,
    hintsUsed: number
  ) => { xpGained: number; coinsGained: number; rankUp: boolean; newRank?: RankInfo };
  spendCoins: (amount: number) => boolean;
  addCoins: (amount: number) => void;
  isLevelUnlocked: (levelId: string) => boolean;
  isStageUnlocked: (stageId: number) => boolean;
  getEarnedStarsForStage: (stageId: number) => number;
  resetAllProgress: () => Promise<void>;
  isLoading: boolean;
}

const ProgressContext = createContext<ProgressContextType | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  const [progress, setProgress] = useState<Record<string, LevelProgress>>({});
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load from storage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [loadedStats, loadedProgress, loadedAchievements] = await Promise.all([
          storageService.loadStats(),
          storageService.loadProgress(),
          storageService.loadAchievements(),
        ]);

        // Check streak
        const today = new Date().toISOString().split('T')[0];
        const lastPlayed = loadedStats.lastPlayedDate;
        let streak = loadedStats.currentStreak;

        if (lastPlayed !== today) {
          const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
          if (lastPlayed === yesterday) {
            streak += 1;
          } else {
            streak = 1;
          }
        }

        const updatedStats = {
          ...loadedStats,
          currentStreak: streak,
          highestStreak: Math.max(loadedStats.highestStreak, streak),
          lastPlayedDate: today,
        };

        setStats(updatedStats);
        setProgress(loadedProgress);
        setAchievements(loadedAchievements);
      } catch {
        // Fallback to defaults
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const currentRank = useMemo(() => getRankByXP(stats.xp), [stats.xp]);
  const rankProgress = useMemo(() => getRankProgress(stats.xp), [stats.xp]);

  // Check achievements after stats change
  const evaluateAchievements = useCallback(
    (currentStats: UserStats, currentProg: Record<string, LevelProgress>) => {
      let updated = false;
      const nextAchievements = achievements.map((ach) => {
        if (ach.unlocked) return ach;

        let shouldUnlock = false;
        let progressVal = 0;

        switch (ach.id) {
          case 'first-spark':
            progressVal = currentStats.levelsCompleted;
            shouldUnlock = currentStats.levelsCompleted >= 1;
            break;
          case 'speed-demon':
            progressVal = currentStats.fastestSolveSeconds <= 60 ? 1 : 0;
            shouldUnlock = currentStats.fastestSolveSeconds <= 60;
            break;
          case 'flawless-solver':
            progressVal = currentStats.perfectLevels;
            shouldUnlock = currentStats.perfectLevels >= 3;
            break;
          case 'tech-guru': {
            const stage2Levels = ['lvl-2-1', 'lvl-2-2', 'lvl-2-3', 'lvl-2-4'];
            const completedCount = stage2Levels.filter((id) => currentProg[id]?.completed).length;
            progressVal = completedCount;
            shouldUnlock = completedCount >= 4;
            break;
          }
          case 'star-hoarder':
            progressVal = currentStats.starsCount;
            shouldUnlock = currentStats.starsCount >= 20;
            break;
          case 'streak-master':
            progressVal = currentStats.currentStreak;
            shouldUnlock = currentStats.currentStreak >= 3;
            break;
          case 'wordsmith-tier':
            progressVal = currentStats.xp;
            shouldUnlock = currentStats.xp >= 1200;
            break;
          case 'legendary-status':
            progressVal = currentStats.xp;
            shouldUnlock = currentStats.xp >= 15000;
            break;
        }

        if (shouldUnlock && !ach.unlocked) {
          updated = true;
          return {
            ...ach,
            unlocked: true,
            unlockedAt: new Date().toISOString(),
            progressValue: ach.targetCount,
          };
        }

        return { ...ach, progressValue: progressVal };
      });

      if (updated) {
        setAchievements(nextAchievements);
        storageService.saveAchievements(nextAchievements);
      }
    },
    [achievements]
  );

  const getEarnedStarsForStage = useCallback(
    (stageId: number): number => {
      const stage = STAGES.find((s) => s.id === stageId);
      if (!stage) return 0;
      return stage.levelIds.reduce((total, lvlId) => {
        return total + (progress[lvlId]?.stars || 0);
      }, 0);
    },
    [progress]
  );

  const isStageUnlocked = useCallback(
    (stageId: number): boolean => {
      const stage = STAGES.find((s) => s.id === stageId);
      if (!stage) return false;
      if (stage.requiredStars === 0) return true;
      return stats.starsCount >= stage.requiredStars;
    },
    [stats.starsCount]
  );

  const isLevelUnlocked = useCallback(
    (levelId: string): boolean => {
      const level = LEVELS.find((l) => l.id === levelId);
      if (!level) return false;

      // Check if stage is unlocked
      if (!isStageUnlocked(level.stageId)) return false;

      // First level of any stage is unlocked if stage is unlocked
      if (level.levelNumber === 1) return true;

      // Otherwise previous level in same stage must be completed
      const prevLevel = LEVELS.find(
        (l) => l.stageId === level.stageId && l.levelNumber === level.levelNumber - 1
      );
      return !!(prevLevel && progress[prevLevel.id]?.completed);
    },
    [isStageUnlocked, progress]
  );

  const recordLevelCompletion = useCallback(
    (
      levelId: string,
      stars: number,
      score: number,
      timeSeconds: number,
      hintsUsed: number
    ) => {
      const level = LEVELS.find((l) => l.id === levelId);
      const baseXP = level?.baseXP || 100;
      const baseCoins = level?.baseCoins || 30;

      const previousProgress = progress[levelId];
      const previousStars = previousProgress?.stars || 0;
      const isFirstClear = !previousProgress?.completed;
      const starsGained = Math.max(0, stars - previousStars);

      // Multipliers based on stars
      const starMultiplier = stars === 3 ? 1.5 : stars === 2 ? 1.2 : 1.0;
      const earnedXP = Math.floor(baseXP * starMultiplier) + (isFirstClear ? 50 : 20);
      const earnedCoins = Math.floor(baseCoins * starMultiplier) + (isFirstClear ? 25 : 10);

      const oldRank = getRankByXP(stats.xp);
      const newXP = stats.xp + earnedXP;
      const newRank = getRankByXP(newXP);
      const rankUp = newRank.level > oldRank.level;

      const updatedProgress: LevelProgress = {
        levelId,
        completed: true,
        stars: Math.max(previousStars, stars),
        bestScore: Math.max(previousProgress?.bestScore || 0, score),
        bestTimeSeconds: Math.min(previousProgress?.bestTimeSeconds || 9999, timeSeconds),
        hintsUsed: Math.min(previousProgress?.hintsUsed || 99, hintsUsed),
        completedAt: new Date().toISOString(),
      };

      const nextProgressMap = {
        ...progress,
        [levelId]: updatedProgress,
      };

      const isPerfect = stars === 3 && hintsUsed === 0;
      const nextStats: UserStats = {
        ...stats,
        xp: newXP,
        coins: stats.coins + earnedCoins,
        starsCount: stats.starsCount + starsGained,
        levelsCompleted: isFirstClear ? stats.levelsCompleted + 1 : stats.levelsCompleted,
        perfectLevels: isPerfect ? stats.perfectLevels + 1 : stats.perfectLevels,
        wordsSolved: stats.wordsSolved + (level?.clues.across.length || 0) + (level?.clues.down.length || 0),
        fastestSolveSeconds: Math.min(stats.fastestSolveSeconds, timeSeconds),
      };

      setProgress(nextProgressMap);
      setStats(nextStats);

      storageService.saveProgress(nextProgressMap);
      storageService.saveStats(nextStats);

      evaluateAchievements(nextStats, nextProgressMap);

      if (rankUp) {
        soundService.playLevelVictory();
        hapticsService.success();
      }

      return {
        xpGained: earnedXP,
        coinsGained: earnedCoins,
        rankUp,
        newRank: rankUp ? newRank : undefined,
      };
    },
    [progress, stats, evaluateAchievements]
  );

  const spendCoins = useCallback(
    (amount: number): boolean => {
      if (stats.coins < amount) {
        soundService.playError();
        hapticsService.warning();
        return false;
      }
      const nextStats = { ...stats, coins: stats.coins - amount };
      setStats(nextStats);
      storageService.saveStats(nextStats);
      soundService.playCoin();
      hapticsService.light();
      return true;
    },
    [stats]
  );

  const addCoins = useCallback(
    (amount: number) => {
      const nextStats = { ...stats, coins: stats.coins + amount };
      setStats(nextStats);
      storageService.saveStats(nextStats);
      soundService.playCoin();
    },
    [stats]
  );

  const resetAllProgress = useCallback(async () => {
    await storageService.clearAllData();
    setStats(DEFAULT_STATS);
    setProgress({});
    setAchievements(INITIAL_ACHIEVEMENTS);
  }, []);

  const value = useMemo(
    () => ({
      stats,
      progress,
      achievements,
      currentRank,
      rankProgress,
      recordLevelCompletion,
      spendCoins,
      addCoins,
      isLevelUnlocked,
      isStageUnlocked,
      getEarnedStarsForStage,
      resetAllProgress,
      isLoading,
    }),
    [
      stats,
      progress,
      achievements,
      currentRank,
      rankProgress,
      recordLevelCompletion,
      spendCoins,
      addCoins,
      isLevelUnlocked,
      isStageUnlocked,
      getEarnedStarsForStage,
      resetAllProgress,
      isLoading,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};
