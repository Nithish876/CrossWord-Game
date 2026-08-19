import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { HeaderBar } from '../components/common/HeaderBar';
import { RankBadge } from '../components/common/RankBadge';
import { RANKS } from '../data/ranks';
import { FONTS } from '../theme/theme';

export const AchievementsScreen: React.FC = () => {
  const { stats, currentRank, achievements } = useProgress();
  const { theme } = useSettings();
  const { user } = useAuth();
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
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

        {/* Global Solvers Leaderboard */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Global Solvers Leaderboard</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              style={[styles.editProfileBtn, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
            >
              <Ionicons name="create-outline" size={14} color={theme.primary} />
              <Text style={[styles.editProfileBtnText, { color: theme.primary }]}>Customize Avatar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.leaderboardList}>
            {[
              {
                id: 'rival_1',
                rankNum: 1,
                name: 'Elena Rostova',
                avatarIcon: 'telescope-outline',
                avatarColor: '#7C3AED',
                tier: 'Legendary',
                tierColor: '#A855F7',
                xp: 2850,
                stars: 48,
                status: '⚡ Speed-solving every morning with coffee',
                isCurrentUser: false,
              },
              {
                id: 'rival_2',
                rankNum: 2,
                name: 'Marcus Vance',
                avatarIcon: 'trophy-outline',
                avatarColor: '#D97706',
                tier: 'Grandmaster',
                tierColor: '#EAB308',
                xp: 2120,
                stars: 42,
                status: '🏆 30-day streak unbroken!',
                isCurrentUser: false,
              },
              {
                id: 'user_player',
                rankNum: stats.xp >= 2850 ? 1 : stats.xp >= 2120 ? 2 : 3,
                name: user?.username || 'Word Solver',
                avatarIcon: user?.avatarIcon || 'person-outline',
                avatarColor: user?.avatarColor || '#0284C7',
                tier: currentRank.tier,
                tierColor: currentRank.color,
                xp: stats.xp,
                stars: stats.starsCount,
                status: user?.dailyStatus || 'Solving daily crossword puzzles ☕',
                isCurrentUser: true,
              },
              {
                id: 'rival_3',
                rankNum: 4,
                name: 'Aria Chen',
                avatarIcon: 'school-outline',
                avatarColor: '#059669',
                tier: 'Master II',
                tierColor: '#10B981',
                xp: 1450,
                stars: 36,
                status: '📖 Exploring all vocab stages',
                isCurrentUser: false,
              },
              {
                id: 'rival_4',
                rankNum: 5,
                name: 'David Miller',
                avatarIcon: 'book-outline',
                avatarColor: '#DB2777',
                tier: 'Scholar I',
                tierColor: '#3B82F6',
                xp: 980,
                stars: 28,
                status: '🧩 Crossword enthusiast from NYC',
                isCurrentUser: false,
              },
            ].map((player) => {
              const isDark = theme.isDark;
              return (
                <View
                  key={player.id}
                  style={[
                    styles.leaderboardCard,
                    {
                      backgroundColor: player.isCurrentUser
                        ? (isDark ? 'rgba(2, 132, 199, 0.12)' : '#F0F9FF')
                        : theme.surface,
                      borderColor: player.isCurrentUser ? theme.primary : theme.border,
                      borderWidth: player.isCurrentUser ? 1.5 : 1,
                    },
                  ]}
                >
                  {/* Rank Position */}
                  <View
                    style={[
                      styles.rankNumBox,
                      {
                        backgroundColor:
                          player.rankNum === 1
                            ? '#CA8A04'
                            : player.rankNum === 2
                            ? '#64748B'
                            : player.rankNum === 3
                            ? '#B45309'
                            : theme.surfaceSubtle,
                      },
                    ]}
                  >
                    <Text style={styles.rankNumText}>#{player.rankNum}</Text>
                  </View>

                  {/* Player Avatar */}
                  <View
                    style={[
                      styles.leaderboardAvatar,
                      {
                        backgroundColor: player.avatarColor,
                        borderColor: player.tierColor,
                      },
                    ]}
                  >
                    <Ionicons name={player.avatarIcon as any} size={18} color="#FFFFFF" />
                  </View>

                  {/* Name, Tier & Thought Cloud */}
                  <View style={styles.leaderboardMiddle}>
                    <View style={styles.leaderboardNameRow}>
                      <Text style={[styles.leaderboardName, { color: theme.text }]} numberOfLines={1}>
                        {player.name}
                      </Text>
                      {player.isCurrentUser && (
                        <View style={[styles.youPill, { backgroundColor: theme.primary }]}>
                          <Text style={styles.youPillText}>YOU</Text>
                        </View>
                      )}
                      <View style={[styles.tierTag, { borderColor: player.tierColor }]}>
                        <Text style={[styles.tierTagText, { color: player.tierColor }]}>
                          {player.tier}
                        </Text>
                      </View>
                    </View>

                    {/* Daily Status Cloud */}
                    {player.status ? (
                      <View style={[styles.leaderboardCloudBubble, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F5F4', borderColor: theme.border }]}>
                        <Ionicons name="chatbubble-ellipses-outline" size={10} color={theme.primary} />
                        <Text style={[styles.leaderboardCloudText, { color: theme.textSecondary }]} numberOfLines={1}>
                          "{player.status}"
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {/* XP / Stars */}
                  <View style={styles.leaderboardStats}>
                    <Text style={[styles.leaderboardXP, { color: theme.primary }]}>{player.xp} XP</Text>
                    <Text style={[styles.leaderboardStars, { color: theme.gold }]}>{player.stars} ⭐</Text>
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
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  editProfileBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  leaderboardList: {
    gap: 8,
  },
  leaderboardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    gap: 10,
  },
  rankNumBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  leaderboardAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaderboardMiddle: {
    flex: 1,
    gap: 3,
  },
  leaderboardNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  leaderboardName: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  youPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  youPillText: {
    fontFamily: FONTS.bold,
    fontSize: 8,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tierTag: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
  },
  tierTagText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
  },
  leaderboardCloudBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
    maxWidth: '96%',
  },
  leaderboardCloudText: {
    fontFamily: FONTS.regular,
    fontSize: 10,
    fontStyle: 'italic',
  },
  leaderboardStats: {
    alignItems: 'flex-end',
    gap: 2,
  },
  leaderboardXP: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  leaderboardStars: {
    fontFamily: FONTS.medium,
    fontSize: 11,
  },
});
