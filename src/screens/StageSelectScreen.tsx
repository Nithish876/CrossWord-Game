import React, { useState } from 'react';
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
import { STAGES } from '../data/stages';
import { LEVELS } from '../data/levels';
import { FONTS } from '../theme/theme';

export const StageSelectScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { stats, progress, isStageUnlocked, isLevelUnlocked, getEarnedStarsForStage } = useProgress();
  const { theme } = useSettings();
  const [selectedStageId, setSelectedStageId] = useState<number>(1);

  const currentStage = STAGES.find((s) => s.id === selectedStageId) || STAGES[0];
  const stageLevels = LEVELS.filter((l) => l.stageId === currentStage.id);

  const handleLevelSelect = (levelId: string) => {
    if (isLevelUnlocked(levelId)) {
      navigation.navigate('Game', { levelId });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <HeaderBar />

      {/* Stage Selector Tabs */}
      <View style={[styles.stageTabsContainer, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stageTabsList}>
          {STAGES.map((stage) => {
            const isSelected = stage.id === selectedStageId;
            const isUnlocked = isStageUnlocked(stage.id);

            return (
              <TouchableOpacity
                key={stage.id}
                activeOpacity={0.8}
                onPress={() => setSelectedStageId(stage.id)}
                style={[
                  styles.stageTab,
                  {
                    borderColor: isSelected ? theme.primary : 'transparent',
                    backgroundColor: isSelected ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
                    opacity: isUnlocked ? 1 : 0.6,
                  },
                ]}
              >
                <Ionicons
                  name={isUnlocked ? (stage.iconName as any) : 'lock-closed'}
                  size={16}
                  color={isSelected ? theme.primary : isUnlocked ? theme.textSecondary : theme.textMuted}
                />
                <Text
                  style={[
                    styles.stageTabText,
                    {
                      color: isSelected ? theme.primary : isUnlocked ? theme.text : theme.textMuted,
                      fontFamily: isSelected ? FONTS.bold : FONTS.medium,
                    },
                  ]}
                >
                  Stage {stage.id}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stage Hero Banner */}
        <LinearGradient
          colors={isStageUnlocked(currentStage.id) ? currentStage.gradient : ['#334155', '#1E293B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.stageBanner}
        >
          <View style={styles.stageBannerHeader}>
            <View style={styles.stageIconCircle}>
              <Ionicons
                name={isStageUnlocked(currentStage.id) ? (currentStage.iconName as any) : 'lock-closed'}
                size={32}
                color="#FFFFFF"
              />
            </View>
            <View style={styles.stageBannerText}>
              <Text style={styles.stageBannerTag}>STAGE {currentStage.id}</Text>
              <Text style={styles.stageBannerTitle}>{currentStage.name}</Text>
              <Text style={styles.stageBannerSub}>{currentStage.subtitle}</Text>
            </View>
          </View>

          <Text style={styles.stageDescription}>{currentStage.description}</Text>

          <View style={styles.stageBannerFooter}>
            <View style={styles.starCounter}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.starCounterText}>
                {getEarnedStarsForStage(currentStage.id)} / {stageLevels.length * 3} Stars
              </Text>
            </View>

            {!isStageUnlocked(currentStage.id) && (
              <View style={styles.lockNotice}>
                <Ionicons name="lock-closed" size={14} color="#F8FAFC" />
                <Text style={styles.lockNoticeText}>
                  Unlock at {currentStage.requiredStars} Total Stars ({stats.starsCount}/{currentStage.requiredStars})
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Levels Grid */}
        <View style={styles.levelsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Stage Levels ({stageLevels.length})
          </Text>

          <View style={styles.levelsGrid}>
            {stageLevels.map((lvl) => {
              const unlocked = isLevelUnlocked(lvl.id);
              const lvlProgress = progress[lvl.id];
              const stars = lvlProgress?.stars || 0;
              const isCompleted = lvlProgress?.completed;

              return (
                <TouchableOpacity
                  key={lvl.id}
                  activeOpacity={0.8}
                  onPress={() => handleLevelSelect(lvl.id)}
                  disabled={!unlocked}
                  style={[
                    styles.levelCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: isCompleted
                        ? theme.success
                        : unlocked
                        ? theme.border
                        : 'rgba(51, 65, 85, 0.4)',
                      opacity: unlocked ? 1 : 0.5,
                      shadowColor: isCompleted ? theme.success : theme.primaryGlow,
                    },
                  ]}
                >
                  <View style={styles.levelCardTop}>
                    <View
                      style={[
                        styles.levelNumberBadge,
                        {
                          backgroundColor: isCompleted
                            ? 'rgba(0, 245, 155, 0.15)'
                            : unlocked
                            ? 'rgba(0, 229, 255, 0.15)'
                            : 'rgba(51, 65, 85, 0.3)',
                          borderColor: isCompleted
                            ? theme.success
                            : unlocked
                            ? theme.primary
                            : theme.textMuted,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.levelNumberText,
                          {
                            color: isCompleted
                              ? theme.success
                              : unlocked
                              ? theme.primary
                              : theme.textMuted,
                          },
                        ]}
                      >
                        {lvl.levelNumber}
                      </Text>
                    </View>

                    <View style={styles.difficultyPill}>
                      <Text style={[styles.difficultyText, { color: theme.textSecondary }]}>
                        {lvl.gridSize.rows}x{lvl.gridSize.cols}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.levelCardBody}>
                    <Text style={[styles.levelTitle, { color: theme.text }]} numberOfLines={1}>
                      {lvl.title}
                    </Text>
                    <Text style={[styles.levelTheme, { color: theme.textSecondary }]} numberOfLines={1}>
                      {lvl.theme}
                    </Text>
                  </View>

                  <View style={styles.levelCardFooter}>
                    {unlocked ? (
                      <View style={styles.levelStarsRow}>
                        {[1, 2, 3].map((star) => (
                          <Ionicons
                            key={star}
                            name={star <= stars ? 'star' : 'star-outline'}
                            size={16}
                            color={star <= stars ? '#FFD700' : '#475569'}
                          />
                        ))}
                      </View>
                    ) : (
                      <View style={styles.lockedRow}>
                        <Ionicons name="lock-closed" size={14} color={theme.textMuted} />
                        <Text style={[styles.lockedText, { color: theme.textMuted }]}>Locked</Text>
                      </View>
                    )}

                    {lvlProgress?.bestScore ? (
                      <Text style={[styles.bestScoreText, { color: theme.success }]}>
                        {lvlProgress.bestScore} pts
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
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
  stageTabsContainer: {
    borderBottomWidth: 1,
  },
  stageTabsList: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  stageTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  stageTabText: {
    fontSize: 13,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  stageBanner: {
    padding: 20,
    borderRadius: 24,
    gap: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  stageBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stageIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageBannerText: {
    flex: 1,
  },
  stageBannerTag: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    letterSpacing: 1,
  },
  stageBannerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    color: '#FFFFFF',
  },
  stageBannerSub: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  stageDescription: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
  },
  stageBannerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  starCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starCounterText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  lockNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  lockNoticeText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: '#FFFFFF',
  },
  levelsSection: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
  },
  levelsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  levelCard: {
    width: '48%',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    gap: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  levelCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumberText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  difficultyPill: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  difficultyText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
  },
  levelCardBody: {
    gap: 2,
  },
  levelTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  levelTheme: {
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
  levelCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(51, 65, 85, 0.4)',
  },
  levelStarsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lockedText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  bestScoreText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
});
