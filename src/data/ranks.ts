import { RankInfo, RankTier } from '../types';

export const RANKS: RankInfo[] = [
  {
    tier: 'Rookie I',
    level: 1,
    minXP: 0,
    maxXP: 250,
    badgeIcon: 'footsteps',
    color: '#94A3B8',
    glowColor: '#64748B',
    title: 'Puzzle Novice',
    perkDescription: 'Starting your crossword journey! Basic hint recharge.',
  },
  {
    tier: 'Rookie II',
    level: 2,
    minXP: 250,
    maxXP: 600,
    badgeIcon: 'sparkles-outline',
    color: '#38BDF8',
    glowColor: '#0284C7',
    title: 'Word Explorer',
    perkDescription: '+5% bonus score on 3-star level completions.',
  },
  {
    tier: 'Amateur',
    level: 3,
    minXP: 600,
    maxXP: 1200,
    badgeIcon: 'compass-outline',
    color: '#34D399',
    glowColor: '#059669',
    title: 'Grid Enthusiast',
    perkDescription: 'Start every stage with 1 free letter reveal hint.',
  },
  {
    tier: 'Wordsmith',
    level: 4,
    minXP: 1200,
    maxXP: 2200,
    badgeIcon: 'pencil',
    color: '#FBBF24',
    glowColor: '#D97706',
    title: 'Vocabulary Artisan',
    perkDescription: '+10% bonus coins from level clears and daily streaks.',
  },
  {
    tier: 'Scholar',
    level: 5,
    minXP: 2200,
    maxXP: 3800,
    badgeIcon: 'book',
    color: '#A78BFA',
    glowColor: '#7C3AED',
    title: 'Lexicon Scholar',
    perkDescription: 'Speed combo multipliers increase 1.5x faster.',
  },
  {
    tier: 'Expert',
    level: 6,
    minXP: 3800,
    maxXP: 6000,
    badgeIcon: 'bulb',
    color: '#F472B6',
    glowColor: '#DB2777',
    title: 'Crossword Virtuoso',
    perkDescription: 'Unlocks expert hint modes & special cyberpunk avatar borders.',
  },
  {
    tier: 'Master',
    level: 7,
    minXP: 6000,
    maxXP: 9500,
    badgeIcon: 'ribbon',
    color: '#FB923C',
    glowColor: '#EA580C',
    title: 'Grid Master',
    perkDescription: '+25% bonus XP per completed stage.',
  },
  {
    tier: 'Grandmaster',
    level: 8,
    minXP: 9500,
    maxXP: 15000,
    badgeIcon: 'shield-checkmark',
    color: '#EC4899',
    glowColor: '#BE185D',
    title: 'Supreme Wordsmith',
    perkDescription: 'Instant error checking capability & prestige badge.',
  },
  {
    tier: 'Legendary',
    level: 9,
    minXP: 15000,
    maxXP: 999999,
    badgeIcon: 'trophy',
    color: '#FFD700',
    glowColor: '#F59E0B',
    title: 'Legend of the Grid',
    perkDescription: 'The pinnacle of crossword mastery! Legendary glowing title & badge.',
  },
];

export function getRankByXP(xp: number): RankInfo {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXP) {
      return RANKS[i];
    }
  }
  return RANKS[0];
}

export function getNextRank(currentRank: RankInfo): RankInfo | null {
  const currentIndex = RANKS.findIndex(r => r.tier === currentRank.tier);
  if (currentIndex >= 0 && currentIndex < RANKS.length - 1) {
    return RANKS[currentIndex + 1];
  }
  return null;
}

export function getRankProgress(xp: number): {
  currentRank: RankInfo;
  nextRank: RankInfo | null;
  progressPercent: number;
  xpInCurrentTier: number;
  xpRequiredForNext: number;
} {
  const currentRank = getRankByXP(xp);
  const nextRank = getNextRank(currentRank);

  if (!nextRank) {
    return {
      currentRank,
      nextRank: null,
      progressPercent: 100,
      xpInCurrentTier: xp - currentRank.minXP,
      xpRequiredForNext: 0,
    };
  }

  const range = nextRank.minXP - currentRank.minXP;
  const earned = Math.max(0, xp - currentRank.minXP);
  const progressPercent = Math.min(100, Math.floor((earned / range) * 100));

  return {
    currentRank,
    nextRank,
    progressPercent,
    xpInCurrentTier: earned,
    xpRequiredForNext: range,
  };
}
