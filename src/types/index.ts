export type Direction = 'across' | 'down';

export interface Clue {
  number: number;
  direction: Direction;
  clue: string;
  answer: string;
  row: number;
  col: number;
  length: number;
}

export interface CellData {
  row: number;
  col: number;
  solution: string; // The correct letter, or '#' if blocked
  userValue: string; // User entered letter, or ''
  isBlocked: boolean;
  cellNumber?: number; // Clue start number if applicable
  acrossClueNumber?: number;
  downClueNumber?: number;
  isRevealed?: boolean;
  isError?: boolean;
}

export interface LevelData {
  id: string;
  stageId: number;
  levelNumber: number;
  title: string;
  theme: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert' | 'Legendary';
  gridSize: {
    rows: number;
    cols: number;
  };
  grid: string[][]; // 2D array of solution letters or '#'
  clues: {
    across: Clue[];
    down: Clue[];
  };
  timeTargetSeconds: number; // For 3-star rating
  baseXP: number;
  baseCoins: number;
}

export interface StageData {
  id: number;
  name: string;
  subtitle: string;
  iconName: string;
  requiredStars: number;
  description: string;
  gradient: [string, string];
  levelIds: string[];
}

export type RankTier =
  | 'Rookie I'
  | 'Rookie II'
  | 'Amateur'
  | 'Wordsmith'
  | 'Scholar'
  | 'Expert'
  | 'Master'
  | 'Grandmaster'
  | 'Legendary';

export interface RankInfo {
  tier: RankTier;
  level: number;
  minXP: number;
  maxXP: number;
  badgeIcon: string;
  color: string;
  glowColor: string;
  title: string;
  perkDescription: string;
}

export interface LevelProgress {
  levelId: string;
  completed: boolean;
  stars: number; // 0-3
  bestScore: number;
  bestTimeSeconds: number;
  hintsUsed: number;
  completedAt?: string;
}

export interface UserStats {
  xp: number;
  coins: number;
  starsCount: number;
  levelsCompleted: number;
  perfectLevels: number;
  wordsSolved: number;
  currentStreak: number;
  highestStreak: number;
  hintsUsedTotal: number;
  fastestSolveSeconds: number;
  lastPlayedDate: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  targetCount: number;
  xpReward: number;
  coinsReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  progressValue: number;
}

export type ThemeId =
  | 'paper-classic'
  | 'midnight-black'
  | 'dark-cyber'
  | 'cosmic-purple'
  | 'sunset-amber'
  | 'emerald-glass';

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  themeId: ThemeId;
  autoAdvance: boolean;
  skipFilledCells: boolean;
  highlightRelatedCells: boolean;
  hasSeenOnboarding?: boolean;
}

export interface ActiveGameState {
  levelId: string;
  gridCells: { row: number; col: number; userValue: string; isRevealed?: boolean; isError?: boolean }[];
  selectedCell: { row: number; col: number } | null;
  direction: Direction;
  timeElapsed: number;
  hintsUsedCount: number;
  score: number;
  comboStreak: number;
  lastUpdated: string;
}

export interface DiamondPack {
  id: string;
  title: string;
  subtitle: string;
  diamonds: number;
  bonusDiamonds: number;
  price: string;
  badge?: string;
  icon: string;
  gradient: [string, string];
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatarIcon?: string;
  avatarColor?: string;
  dailyStatus?: string;
  dailyStatusDate?: string;
  avatarUrl?: string;
  isLoggedIn: boolean;
  authProvider?: 'email' | 'google' | 'facebook';
  joinedDate: string;
}

export type RootTabParamList = {
  HomeTab: undefined;
  StagesTab: undefined;
  StoreTab: undefined;
  AchievementsTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Game: { levelId: string };
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  StoreModal: undefined;
  Profile: undefined;
};
