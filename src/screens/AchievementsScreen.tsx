import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { HeaderBar } from '../components/common/HeaderBar';
import { RankBadge } from '../components/common/RankBadge';
import { RANKS } from '../data/ranks';
import { FONTS } from '../theme/theme';

export const AchievementsScreen: React.FC = () => {
  const { stats, currentRank, achievements } = useProgress();
  const { theme } = useSettings();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <HeaderBar />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Hall of Fame</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Ascend from Rookie I to Legendary & unlock exclusive achievements
          </Text>
        </View>

        {/* Career Stats Summary */}
        <LinearGradient
          colors={theme.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.statsCard, { borderColor: theme.border }]}
        >
          <View style={styles.statsCardHeader}>
            <Ionicons name="stats-chart" size={20} color={theme.primary} />
            <Text style={[styles.statsCardTitle, { color: theme.text }]}>Career Overview</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.primary }]}>{stats.xp} XP</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Total Experience</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.gold }]}>{stats.starsCount} ⭐</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Stars Earned</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.success }]}>{stats.perfectLevels}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Flawless Solves</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.accent }]}>
                {stats.fastestSolveSeconds < 9999 ? `${stats.fastestSolveSeconds}s` : '--'}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Fastest Solve</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Rank Hierarchy Showcase */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Rank Hierarchy</Text>
          <View style={styles.ranksList}>
            {RANKS.map((rank) => {
              const isUnlocked = stats.xp >= rank.minXP;
              const isCurrent = currentRank.tier === rank.tier;

              return (
                <View
                  key={rank.tier}
                  style={[
                    styles.rankItem,
                    {
                      backgroundColor: isCurrent
                        ? 'rgba(0, 229, 255, 0.12)'
                        : theme.surface,
                      borderColor: isCurrent
                        ? theme.primary
                        : isUnlocked
                        ? theme.border
                        : 'rgba(51, 65, 85, 0.4)',
                      opacity: isUnlocked ? 1 : 0.6,
                      shadowColor: isCurrent ? theme.primaryGlow : 'transparent',
                    },
                  ]}
                >
                  <RankBadge rank={rank} size="medium" showTitle={false} />

                  <View style={styles.rankInfo}>
                    <View style={styles.rankTitleRow}>
                      <Text style={[styles.rankTierName, { color: rank.color }]}>
                        {rank.tier}
                      </Text>
                      {isCurrent && (
                        <View style={[styles.currentPill, { backgroundColor: theme.primary }]}>
                          <Text style={styles.currentPillText}>CURRENT</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.rankTitle, { color: theme.textSecondary }]}>
                      {rank.title} • {rank.minXP} XP required
                    </Text>
                    <Text style={[styles.rankPerk, { color: theme.textMuted }]}>
                      {rank.perkDescription}
                    </Text>
                  </View>

                  <View style={styles.rankStatusIcon}>
                    {isUnlocked ? (
                      <Ionicons name="shield-checkmark" size={22} color={theme.success} />
                    ) : (
                      <Ionicons name="lock-closed" size={18} color={theme.textMuted} />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Achievements List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Achievement Trophies ({achievements.filter((a) => a.unlocked).length}/{achievements.length})
          </Text>

          <View style={styles.achievementsList}>
            {achievements.map((ach) => {
              const progressPercent = Math.min(
                100,
                Math.floor((ach.progressValue / ach.targetCount) * 100)
              );

              return (
                <View
                  key={ach.id}
                  style={[
                    styles.achievementCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: ach.unlocked ? theme.gold : theme.border,
                      shadowColor: ach.unlocked ? theme.gold : 'transparent',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.achIconBox,
                      {
                        backgroundColor: ach.unlocked
                          ? 'rgba(255, 215, 0, 0.15)'
                          : 'rgba(51, 65, 85, 0.3)',
                        borderColor: ach.unlocked ? theme.gold : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={ach.icon as any}
                      size={24}
                      color={ach.unlocked ? theme.gold : theme.textMuted}
                    />
                  </View>

                  <View style={styles.achContent}>
                    <View style={styles.achTitleRow}>
                      <Text style={[styles.achTitle, { color: theme.text }]}>
                        {ach.title}
                      </Text>
                      {ach.unlocked && (
                        <View style={styles.unlockedBadge}>
                          <Ionicons name="checkmark" size={12} color={theme.success} />
                          <Text style={[styles.unlockedBadgeText, { color: theme.success }]}>
                            UNLOCKED
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text style={[styles.achDesc, { color: theme.textSecondary }]}>
                      {ach.description}
                    </Text>

                    {/* Progress Track */}
                    {!ach.unlocked && (
                      <View style={styles.achProgressTrack}>
                        <View
                          style={[
                            styles.achProgressFill,
                            {
                              width: `${progressPercent}%`,
                              backgroundColor: theme.primary,
                            },
                          ]}
                        />
                      </View>
                    )}

                    {/* Rewards */}
                    <View style={styles.rewardsRow}>
                      <View style={styles.rewardPill}>
                        <Ionicons name="flash" size={12} color={theme.primary} />
                        <Text style={[styles.rewardText, { color: theme.primary }]}>
                          +{ach.xpReward} XP
                        </Text>
                      </View>
                      <View style={styles.rewardPill}>
                        <Ionicons name="diamond" size={12} color={theme.gold} />
                        <Text style={[styles.rewardText, { color: theme.gold }]}>
                          +{ach.coinsReward} Coins
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  header: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  statsCard: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    gap: 14,
  },
  statsCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsCardTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    gap: 2,
  },
  statValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
  },
  statLabel: {
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
  },
  ranksList: {
    gap: 10,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 14,
  },
  rankInfo: {
    flex: 1,
    gap: 2,
  },
  rankTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rankTierName: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  currentPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  currentPillText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: '#0B0F19',
    letterSpacing: 0.5,
  },
  rankTitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  rankPerk: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    marginTop: 2,
  },
  rankStatusIcon: {
    paddingLeft: 4,
  },
  achievementsList: {
    gap: 12,
  },
  achievementCard: {
    flexDirection: 'row',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 12,
  },
  achIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achContent: {
    flex: 1,
    gap: 6,
  },
  achTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  achTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  unlockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 245, 155, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 2,
  },
  unlockedBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  achDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  achProgressTrack: {
    height: 6,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  achProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  rewardsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  rewardText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
});
