import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { HeaderBar } from '../components/common/HeaderBar';
import { RankBadge } from '../components/common/RankBadge';
import { XPProgressBar } from '../components/common/XPProgressBar';
import { OnboardingModal } from '../components/common/OnboardingModal';
import { CustomButton } from '../components/common/CustomButton';
import { STAGES } from '../data/stages';
import { LEVELS } from '../data/levels';
import { FONTS } from '../theme/theme';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { stats, currentRank, progress, isStageUnlocked, isLevelUnlocked } = useProgress();
  const { theme, settings } = useSettings();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  useEffect(() => {
    if (settings.hasSeenOnboarding === false) {
      setIsOnboardingOpen(true);
    }
  }, [settings.hasSeenOnboarding]);

  // Find next uncompleted level to play
  const nextPlayableLevel = React.useMemo(() => {
    for (const lvl of LEVELS) {
      if (!progress[lvl.id]?.completed && isLevelUnlocked(lvl.id)) {
        return lvl;
      }
    }
    return LEVELS[0];
  }, [progress, isLevelUnlocked]);

  const handleStartGame = (levelId: string) => {
    navigation.navigate('Game', { levelId });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <HeaderBar />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Rank Card */}
        <LinearGradient
          colors={theme.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.heroCard,
            {
              borderColor: theme.border,
              shadowColor: currentRank.glowColor || theme.primaryGlow,
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <RankBadge rank={currentRank} size="large" showTitle={true} />
            <View style={[styles.badgePill, { borderColor: currentRank.color, backgroundColor: theme.isDark ? 'rgba(0, 0, 0, 0.4)' : theme.surfaceSubtle }]}>
              <Ionicons name="sparkles" size={12} color={currentRank.color} />
              <Text style={[styles.badgePillText, { color: currentRank.color }]}>
                Tier {currentRank.level}
              </Text>
            </View>
          </View>

          <Text style={[styles.perkText, { color: theme.textSecondary }]}>
            {currentRank.perkDescription}
          </Text>

          {/* XP Progress Bar */}
          <XPProgressBar showLabel={true} />
        </LinearGradient>

        {/* Quick Play Banner */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleStartGame(nextPlayableLevel.id)}
          style={styles.quickPlayWrapper}
        >
          <LinearGradient
            colors={theme.primaryGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.quickPlayCard}
          >
            <View style={styles.quickPlayContent}>
              <View style={[styles.quickPlayTag, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
                <Ionicons name="play" size={12} color="#FFFFFF" />
                <Text style={[styles.quickPlayTagText, { color: '#FFFFFF' }]}>CONTINUE QUEST</Text>
              </View>
              <Text style={[styles.quickPlayTitle, { color: '#FFFFFF' }]}>{nextPlayableLevel.title}</Text>
              <Text style={[styles.quickPlaySub, { color: 'rgba(255, 255, 255, 0.88)' }]}>
                Stage {nextPlayableLevel.stageId} • {nextPlayableLevel.theme} ({nextPlayableLevel.gridSize.rows}x{nextPlayableLevel.gridSize.cols})
              </Text>
            </View>

            <View style={styles.quickPlayAction}>
              <Ionicons name="arrow-forward-circle" size={44} color="#FFFFFF" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Daily Challenge Card */}
        <View style={[styles.dailyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.dailyLeft}>
            <View style={[styles.dailyIconBox, { backgroundColor: 'rgba(255, 0, 122, 0.15)', borderColor: theme.accent }]}>
              <Ionicons name="flame" size={24} color={theme.accent} />
            </View>
            <View>
              <Text style={[styles.dailyTitle, { color: theme.text }]}>Daily Word Pulse</Text>
              <Text style={[styles.dailySub, { color: theme.textSecondary }]}>
                {stats.currentStreak}-day streak active • +150 Bonus XP
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.dailyBtn, { borderColor: theme.accent, backgroundColor: 'rgba(255, 0, 122, 0.1)' }]}
            onPress={() => handleStartGame('lvl-1-1')}
          >
            <Text style={[styles.dailyBtnText, { color: theme.accent }]}>PLAY</Text>
          </TouchableOpacity>
        </View>

        {/* Stages Carousel / Preview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Stage Worlds</Text>
            <TouchableOpacity onPress={() => navigation.navigate('StagesTab')}>
              <Text style={[styles.seeAllText, { color: theme.primary }]}>View All ({STAGES.length})</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stageCardsList}>
            {STAGES.map((stage) => {
              const unlocked = isStageUnlocked(stage.id);
              const stageLevels = LEVELS.filter((l) => l.stageId === stage.id);
              const completedCount = stageLevels.filter((l) => progress[l.id]?.completed).length;

              return (
                <TouchableOpacity
                  key={stage.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    if (unlocked) {
                      navigation.navigate('StagesTab');
                    }
                  }}
                  style={[
                    styles.stageCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: unlocked ? theme.border : 'rgba(51, 65, 85, 0.4)',
                      opacity: unlocked ? 1 : 0.6,
                    },
                  ]}
                >
                  <LinearGradient
                    colors={unlocked ? stage.gradient : ['#334155', '#1E293B']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.stageIconHeader}
                  >
                    <Ionicons
                      name={unlocked ? (stage.iconName as any) : 'lock-closed'}
                      size={26}
                      color="#FFFFFF"
                    />
                    <Text style={styles.stageNumberText}>STAGE {stage.id}</Text>
                  </LinearGradient>

                  <View style={styles.stageCardBody}>
                    <Text style={[styles.stageCardName, { color: theme.text }]} numberOfLines={1}>
                      {stage.name}
                    </Text>
                    <Text style={[styles.stageCardSub, { color: theme.textSecondary }]}>
                      {unlocked
                        ? `${completedCount}/${stageLevels.length} Completed`
                        : `Requires ${stage.requiredStars} ⭐`}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Quick Stats Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 12 }]}>
            Mastery Statistics
          </Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="checkmark-done-circle" size={22} color={theme.success} />
              <Text style={[styles.statNumber, { color: theme.text }]}>
                {stats.levelsCompleted}
              </Text>
              <Text style={[styles.statTitle, { color: theme.textMuted }]}>Puzzles Solved</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="star" size={22} color="#FFD700" />
              <Text style={[styles.statNumber, { color: theme.text }]}>
                {stats.perfectLevels}
              </Text>
              <Text style={[styles.statTitle, { color: theme.textMuted }]}>3-Star Clears</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="document-text" size={22} color={theme.primary} />
              <Text style={[styles.statNumber, { color: theme.text }]}>
                {stats.wordsSolved}
              </Text>
              <Text style={[styles.statTitle, { color: theme.textMuted }]}>Words Unlocked</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="flame" size={22} color="#FF6B00" />
              <Text style={[styles.statNumber, { color: theme.text }]}>
                {stats.highestStreak}d
              </Text>
              <Text style={[styles.statTitle, { color: theme.textMuted }]}>Longest Streak</Text>
            </View>
          </View>
        </View>

        {/* How to Play Guide Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setIsOnboardingOpen(true)}
          style={[styles.guideCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <View style={styles.guideLeft}>
            <View style={[styles.guideIconBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <Ionicons name="help-circle-outline" size={22} color={theme.primary} />
            </View>
            <View style={styles.guideTextContainer}>
              <Text style={[styles.guideTitle, { color: theme.text }]}>How to Play Guide</Text>
              <Text style={[styles.guideSubtitle, { color: theme.textSecondary }]}>
                Review board controls, typing, clues & hints
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
        </TouchableOpacity>
      </ScrollView>

      {/* Onboarding / Tutorial Modal */}
      <OnboardingModal
        visible={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  heroCard: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    gap: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  badgePillText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  perkText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  quickPlayWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  quickPlayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 20,
  },
  quickPlayContent: {
    flex: 1,
    gap: 4,
  },
  quickPlayTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11, 15, 25, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    gap: 4,
    marginBottom: 4,
  },
  quickPlayTagText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: '#0B0F19',
    letterSpacing: 0.5,
  },
  quickPlayTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: '#0B0F19',
  },
  quickPlaySub: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: 'rgba(11, 15, 25, 0.8)',
  },
  quickPlayAction: {
    marginLeft: 12,
  },
  dailyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  dailyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dailyIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
  },
  dailySub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    marginTop: 2,
  },
  dailyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  dailyBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
  },
  seeAllText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
  },
  stageCardsList: {
    gap: 12,
    paddingVertical: 4,
  },
  stageCard: {
    width: 140,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  stageIconHeader: {
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  stageNumberText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  stageCardBody: {
    padding: 10,
    gap: 2,
  },
  stageCardName: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  stageCardSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statBox: {
    flex: 1,
    minWidth: '46%',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontFamily: FONTS.bold,
    fontSize: 18,
  },
  statTitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
  guideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
  },
  guideLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  guideIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideTextContainer: {
    flex: 1,
    gap: 2,
  },
  guideTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  guideSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: 15,
  },
});
